import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return NextResponse.json(
      { status: "degraded", service: "nexora-web", database: "not_configured" },
      { status: 503 }
    );
  }

  try {
    const sql = neon(connectionString);
    await sql`select 1 as ok`;
    return NextResponse.json({
      status: "ok",
      service: "nexora-web",
      database: "connected",
      timestamp: new Date().toISOString()
    });
  } catch {
    return NextResponse.json(
      { status: "degraded", service: "nexora-web", database: "unavailable" },
      { status: 503 }
    );
  }
}
