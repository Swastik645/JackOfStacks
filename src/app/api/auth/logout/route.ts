import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  checkSameOrigin,
  isHttpsRequest,
  readSessionTokenFromRequest,
  revokeSessionByToken,
} from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!checkSameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const rawToken = readSessionTokenFromRequest(req);
  if (rawToken) {
    await revokeSessionByToken(rawToken);
  }

  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isHttpsRequest(req),
  });
  return response;
}
