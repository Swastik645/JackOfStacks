import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ensureDb } from "./db";

export const SESSION_COOKIE_NAME = "jos_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface AuthAdmin {
  id: string;
  username: string;
  email: string;
  role: "admin";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(hashHex, "hex");
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function createSession(adminId: string): Promise<{
  rawToken: string;
  expiresAtIso: string;
}> {
  const pool = await ensureDb();
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAtIso = new Date(now.getTime() + SESSION_TTL_MS).toISOString();

  await pool.query("DELETE FROM sessions WHERE expires_at <= $1", [
    now.toISOString(),
  ]);

  await pool.query(
    "INSERT INTO sessions (token_hash, admin_id, created_at, expires_at) VALUES ($1, $2, $3, $4)",
    [tokenHash, adminId, now.toISOString(), expiresAtIso]
  );

  return { rawToken, expiresAtIso };
}

export async function revokeSessionByToken(rawToken: string): Promise<void> {
  const pool = await ensureDb();
  await pool.query("DELETE FROM sessions WHERE token_hash = $1", [
    hashToken(rawToken),
  ]);
}

export async function revokeAllSessionsForAdmin(adminId: string): Promise<void> {
  const pool = await ensureDb();
  await pool.query("DELETE FROM sessions WHERE admin_id = $1", [adminId]);
}

export async function getAdminByToken(
  rawToken: string | undefined
): Promise<AuthAdmin | null> {
  if (!rawToken || rawToken.length < 20) return null;
  const pool = await ensureDb();
  const nowIso = new Date().toISOString();
  const { rows } = await pool.query<AuthAdmin>(
    `SELECT a.id, a.username, a.email, a.role
     FROM sessions s
     JOIN admins a ON a.id = s.admin_id
     WHERE s.token_hash = $1 AND s.expires_at > $2`,
    [hashToken(rawToken), nowIso]
  );

  const row = rows[0];
  if (!row || row.role !== "admin") return null;
  return { ...row };
}

export async function getServerAdmin(): Promise<AuthAdmin | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return getAdminByToken(token);
}

export async function requireAdminApi(req: Request): Promise<
  | { admin: AuthAdmin; errorResponse?: never }
  | { admin?: never; errorResponse: NextResponse }
> {
  const rawToken = readSessionTokenFromRequest(req);
  const admin = await getAdminByToken(rawToken);
  if (!admin) {
    return {
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Admin authentication required." },
        {
          status: 401,
          headers: { "Cache-Control": "no-store" },
        }
      ),
    };
  }
  return { admin };
}

export function readSessionTokenFromRequest(req: Request): string | undefined {
  const cookieHeader = req.headers.get("cookie") ?? "";
  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`));
  return match
    ? decodeURIComponent(match.slice(SESSION_COOKIE_NAME.length + 1))
    : undefined;
}

export function isHttpsRequest(req: Request): boolean {
  const forwarded = req.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function checkSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function buildSessionCookieOptions(req: Request) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
    secure: isHttpsRequest(req),
  };
}

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000;
const failedAttempts = new Map<string, number[]>();

export function getClientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded ? forwarded.split(",")[0].trim() : "local";
}

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const timestamps = (failedAttempts.get(key) ?? []).filter(
    (t) => now - t < WINDOW_MS
  );
  failedAttempts.set(key, timestamps);
  return timestamps.length >= MAX_FAILED_ATTEMPTS;
}

export function recordFailedAttempt(key: string): void {
  const now = Date.now();
  const timestamps = (failedAttempts.get(key) ?? []).filter(
    (t) => now - t < WINDOW_MS
  );
  timestamps.push(now);
  failedAttempts.set(key, timestamps);
}

export function clearFailedAttempts(key: string): void {
  failedAttempts.delete(key);
}
