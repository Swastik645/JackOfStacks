import { NextResponse } from "next/server";
import {
  ensureDb,
  generateId,
  getPackageById,
  listOrders,
  type OrderRow,
} from "@/lib/db";
import { checkSameOrigin, requireAdminApi } from "@/lib/auth";
import { CHECKOUT_ADDONS } from "@/lib/pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req: Request) {
  const auth = await requireAdminApi(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const orders = await listOrders();
    return NextResponse.json(
      { orders },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to load orders." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(req: Request) {
  if (!checkSameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      packageId?: unknown;
      paymentPlan?: unknown;
      addonIds?: unknown;
      customerName?: unknown;
      customerEmail?: unknown;
      businessName?: unknown;
      projectNotes?: unknown;
      paymentMethod?: unknown;
    };

    const packageId =
      typeof body.packageId === "string" ? body.packageId.trim() : "";
    const pkg = await getPackageById(packageId);
    if (!pkg) {
      return NextResponse.json(
        { error: "Selected package does not exist." },
        { status: 400 }
      );
    }

    const customerName =
      typeof body.customerName === "string" ? body.customerName.trim() : "";
    const customerEmail =
      typeof body.customerEmail === "string" ? body.customerEmail.trim() : "";

    if (!customerName || customerName.length > 120) {
      return NextResponse.json(
        { error: "Please enter a valid full name." },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(customerEmail) || customerEmail.length > 180) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const requestedAddons = Array.isArray(body.addonIds)
      ? body.addonIds.filter((id): id is string => typeof id === "string")
      : [];
    const uniqueAddonIds = new Set(requestedAddons);
    const verifiedAddons = CHECKOUT_ADDONS.filter((addon) =>
      uniqueAddonIds.has(addon.id)
    ).map((addon) => ({
      id: addon.id,
      label: addon.label,
      priceCents: addon.priceCents,
    }));

    const addonsTotalCents = verifiedAddons.reduce(
      (sum, item) => sum + item.priceCents,
      0
    );
    const totalCents = pkg.price_cents + addonsTotalCents;

    const paymentPlan: "deposit" | "full" | "monthly" =
      pkg.billing_type === "monthly"
        ? "monthly"
        : body.paymentPlan === "full"
          ? "full"
          : "deposit";

    const amountDueNowCents =
      paymentPlan === "deposit"
        ? Math.round((totalCents * pkg.deposit_percent) / 100)
        : totalCents;

    const businessName =
      typeof body.businessName === "string" && body.businessName.trim()
        ? body.businessName.trim().slice(0, 140)
        : null;
    const projectNotes =
      typeof body.projectNotes === "string" && body.projectNotes.trim()
        ? body.projectNotes.trim().slice(0, 2000)
        : null;

    const paymentMethod: "invoice_booking" | "bank_transfer_request" =
      body.paymentMethod === "bank_transfer_request"
        ? "bank_transfer_request"
        : "invoice_booking";

    const id = generateId("JOS");
    const createdAt = new Date().toISOString();

    const pool = await ensureDb();
    const { rows } = await pool.query<OrderRow>(
      `INSERT INTO orders (
        id, package_id, package_name, billing_type, payment_plan,
        base_price_cents, addons_json, addons_total_cents, total_cents,
        amount_due_now_cents, customer_name, customer_email, business_name,
        project_notes, payment_method, status, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'pending_payment',$16)
      RETURNING *`,
      [
        id,
        pkg.id,
        pkg.name,
        pkg.billing_type,
        paymentPlan,
        pkg.price_cents,
        JSON.stringify(verifiedAddons),
        addonsTotalCents,
        totalCents,
        amountDueNowCents,
        customerName,
        customerEmail,
        businessName,
        projectNotes,
        paymentMethod,
        createdAt,
      ]
    );

    return NextResponse.json({ order: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to create booking order." },
      { status: 500 }
    );
  }
}
