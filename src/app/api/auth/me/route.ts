import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAdminApi(req);
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json(
    { authenticated: true, admin: auth.admin },
    { headers: { "Cache-Control": "no-store" } }
  );
}
