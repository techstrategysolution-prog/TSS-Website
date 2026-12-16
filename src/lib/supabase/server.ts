import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * Server-only admin client (service-role key). Bypasses RLS — the ONLY way
 * booking/inquiry rows are written (server actions) or read (admin, Phase 4).
 * The `server-only` import makes any client-bundle import a build error, so
 * the secret key can never reach the browser.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY (server env only)",
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
