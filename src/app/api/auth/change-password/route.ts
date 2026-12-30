import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import {
  SESSION_COOKIE_NAME,
  buildSessionCookieOptions,
  checkSameOrigin,
  createSession,
  hashPassword,
  requireAdminApi,
  revokeAllSessionsForAdmin,
  verifyPassword,
} from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!checkSameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const auth = await requireAdminApi(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await req.json()) as {
      currentPassword?: unknown;
      newPassword?: unknown;
    };
    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";

    if (newPassword.length < 10 || newPassword.length > 128) {
      return NextResponse.json(
        { error: "New password must be between 10 and 128 characters." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const pool = await ensureDb();
    const { rows } = await pool.query<{ password_hash: string }>(
      "SELECT password_hash FROM admins WHERE id = $1",
      [auth.admin.id]
    );
    const row = rows[0];

    if (!row || !verifyPassword(currentPassword, row.password_hash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const nextHash = hashPassword(newPassword);
    await pool.query("UPDATE admins SET password_hash = $1 WHERE id = $2", [
      nextHash,
      auth.admin.id,
    ]);

    await revokeAllSessionsForAdmin(auth.admin.id);
    const { rawToken } = await createSession(auth.admin.id);

    const response = NextResponse.json(
      { updated: true },
      { headers: { "Cache-Control": "no-store" } }
    );
    response.cookies.set(
      SESSION_COOKIE_NAME,
      rawToken,
      buildSessionCookieOptions(req)
    );
    return response;
  } catch (err) {
    console.error("POST /api/auth/change-password error:", err);
    return NextResponse.json(
      { error: "Failed to change password." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
