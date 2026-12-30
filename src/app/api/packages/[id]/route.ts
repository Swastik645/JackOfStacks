import { NextResponse } from "next/server";
import { ensureDb, getPackageById } from "@/lib/db";
import { checkSameOrigin, requireAdminApi } from "@/lib/auth";
import { formatPackagePriceLabel } from "@/lib/pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!checkSameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireAdminApi(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const existing = await getPackageById(id);
    if (!existing) {
      return NextResponse.json({ error: "Package not found." }, { status: 404 });
    }

    const body = (await req.json()) as {
      priceCents?: unknown;
      depositPercent?: unknown;
      deliveryEstimate?: unknown;
    };

    const nextPriceCents =
      typeof body.priceCents === "number" &&
      Number.isFinite(body.priceCents) &&
      body.priceCents >= 100 &&
      body.priceCents <= 100_000_000
        ? Math.round(body.priceCents)
        : existing.price_cents;

    const nextDepositPercent =
      typeof body.depositPercent === "number" &&
      Number.isFinite(body.depositPercent) &&
      body.depositPercent >= 10 &&
      body.depositPercent <= 100
        ? Math.round(body.depositPercent)
        : existing.deposit_percent;

    const nextEstimate =
      typeof body.deliveryEstimate === "string" && body.deliveryEstimate.trim()
        ? body.deliveryEstimate.trim().slice(0, 60)
        : existing.delivery_estimate;

    const nextLabel = formatPackagePriceLabel(
      nextPriceCents,
      existing.billing_type
    );

    const pool = await ensureDb();
    await pool.query(
      `UPDATE packages
       SET price_cents = $1, price_label = $2, deposit_percent = $3, delivery_estimate = $4
       WHERE id = $5`,
      [nextPriceCents, nextLabel, nextDepositPercent, nextEstimate, id]
    );

    return NextResponse.json({ package: await getPackageById(id) });
  } catch (err) {
    console.error("PATCH /api/packages/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update package." },
      { status: 500 }
    );
  }
}
