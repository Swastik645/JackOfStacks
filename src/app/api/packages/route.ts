import { NextResponse } from "next/server";
import { listPackages } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const packages = await listPackages();
    return NextResponse.json({ packages });
  } catch (err) {
    console.error("GET /api/packages error:", err);
    return NextResponse.json(
      { error: "Failed to load packages." },
      { status: 500 }
    );
  }
}
