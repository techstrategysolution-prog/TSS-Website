import { NextResponse } from "next/server";

/**
 * Uptime/monitoring health check. Returns a static, cacheable OK so it can be
 * hit cheaply by Vercel, CI and the Phase 6 uptime check (plan section 3.9).
 */
export function GET(): NextResponse {
  return NextResponse.json({ status: "ok" });
}
