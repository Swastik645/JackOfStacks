import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import {
  SESSION_COOKIE_NAME,
  buildSessionCookieOptions,
  checkSameOrigin,
  clearFailedAttempts,
  createSession,
  getClientKey,
  isRateLimited,
  recordFailedAttempt,
  verifyPassword,
} from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface AdminRow {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  role: "admin";
}

export async function POST(req: Request) {
  if (!checkSameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const clientKey = getClientKey(req);
  if (isRateLimited(clientKey)) {
    return NextResponse.json(
      { error: "Too many failed sign-in attempts. Try again in 10 minutes." },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const body = (await req.json()) as {
      identifier?: unknown;
      password?: unknown;
    };

    const identifier =
      typeof body.identifier === "string"
        ? body.identifier.trim().toLowerCase()
        : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Username/email and password are required." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const pool = await ensureDb();
    const { rows } = await pool.query<AdminRow>(
      `SELECT id, username, email, password_hash, role
       FROM admins
       WHERE LOWER(username) = $1 OR LOWER(email) = $1`,
      [identifier]
    );
    const admin = rows[0];

    if (!admin || !verifyPassword(password, admin.password_hash)) {
      recordFailedAttempt(clientKey);
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    clearFailedAttempts(clientKey);
    const { rawToken } = await createSession(admin.id);

    const response = NextResponse.json(
      {
        authenticated: true,
        admin: {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          role: admin.role,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );

    response.cookies.set(
      SESSION_COOKIE_NAME,
      rawToken,
      buildSessionCookieOptions(req)
    );
    return response;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: "Sign-in failed." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
