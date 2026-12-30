import { NextResponse } from "next/server";
import { ensureDb, generateId, listEnquiries, type EnquiryRow } from "@/lib/db";
import { checkSameOrigin, requireAdminApi } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req: Request) {
  const auth = await requireAdminApi(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const enquiries = await listEnquiries();
    return NextResponse.json(
      { enquiries },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/enquiries error:", err);
    return NextResponse.json(
      { error: "Failed to load enquiries." },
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
      name?: unknown;
      email?: unknown;
      business?: unknown;
      service?: unknown;
      budget?: unknown;
      packageName?: unknown;
      summary?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const summary = typeof body.summary === "string" ? body.summary.trim() : "";
    const service =
      typeof body.service === "string" && body.service.trim()
        ? body.service.trim().slice(0, 120)
        : "Business Website";
    const budget =
      typeof body.budget === "string" && body.budget.trim()
        ? body.budget.trim().slice(0, 120)
        : "Not sure yet — let's scope it";
    const businessName =
      typeof body.business === "string" && body.business.trim()
        ? body.business.trim().slice(0, 140)
        : null;
    const packageName =
      typeof body.packageName === "string" && body.packageName.trim()
        ? body.packageName.trim().slice(0, 120)
        : null;

    if (!name || name.length > 120) {
      return NextResponse.json(
        { error: "Please enter your name." },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(email) || email.length > 180) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!summary || summary.length > 3000) {
      return NextResponse.json(
        { error: "Please add a short project summary." },
        { status: 400 }
      );
    }

    const id = generateId("ENQ");
    const createdAt = new Date().toISOString();

    const pool = await ensureDb();
    const { rows } = await pool.query<EnquiryRow>(
      `INSERT INTO enquiries (
        id, name, email, business_name, service_needed, budget_scope,
        package_name, summary, status, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'new',$9)
      RETURNING *`,
      [
        id,
        name,
        email,
        businessName,
        service,
        budget,
        packageName,
        summary,
        createdAt,
      ]
    );

    return NextResponse.json({ enquiry: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("POST /api/enquiries error:", err);
    return NextResponse.json(
      { error: "Failed to save enquiry." },
      { status: 500 }
    );
  }
}
