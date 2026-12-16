import "server-only";

import { createHash } from "node:crypto";

import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Pseudonymous per-client identifier for rate limiting. Salted with the
 * server-only secret key (never leaves the server), so raw IPs are never
 * stored or transmitted.
 */
export function hashIp(ip: string): string {
  const salt = process.env.SUPABASE_SECRET_KEY ?? "tss-local-dev-ip-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/** Best-effort client IP from proxy headers. */
export async function getRequestIp(headers: Headers): Promise<string> {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? "unknown";
}

const RATE_LIMIT_PER_HOUR = 5;

/**
 * True when this identifier already submitted >= RATE_LIMIT_PER_HOUR rows
 * in the last hour on the given table. Fails open on query errors so a
 * database hiccup never blocks legitimate submissions (but logs it).
 */
export async function isRateCapped(
  admin: SupabaseClient,
  table: "booking_requests" | "contact_inquiries",
  ipHash: string,
): Promise<boolean> {
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error } = await admin
    .from(table)
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);

  if (error) {
    console.error("[rate-cap] count query failed:", error.message);
    return false;
  }
  return (count ?? 0) >= RATE_LIMIT_PER_HOUR;
}
