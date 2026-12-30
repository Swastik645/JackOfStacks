import { NextResponse } from "next/server";
import { ensureDb, type OrderRow } from "@/lib/db";
import { checkSameOrigin, requireAdminApi } from "@/lib/auth";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/pricing";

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
    const body = (await req.json()) as { status?: unknown };
    const status = typeof body.status === "string" ? body.status : "";

    if (!ORDER_STATUSES.includes(status as OrderStatus)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const pool = await ensureDb();
    const { rows } = await pool.query<OrderRow>(
      "UPDATE orders SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );

    if (!rows[0]) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: rows[0] });
  } catch (err) {
    console.error("PATCH /api/orders/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update order." },
      { status: 500 }
    );
  }
}

export async function DELETE(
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
    const pool = await ensureDb();
    const result = await pool.query("DELETE FROM orders WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    console.error("DELETE /api/orders/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete order." },
      { status: 500 }
    );
  }
}
