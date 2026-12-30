import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ ok: true, app: "PassAll.ng", timestamp: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
