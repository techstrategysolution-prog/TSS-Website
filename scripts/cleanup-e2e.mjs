/**
 * Removes "[E2E TEST]" rows the Playwright suite writes to the real project.
 * Run after `playwright test`:
 *   node --env-file=.env.local scripts/cleanup-e2e.mjs
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;

if (!url || !key) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in the environment.",
  );
  process.exit(1);
}

const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const TABLES = ["booking_requests", "contact_inquiries"];

let failed = false;
for (const table of TABLES) {
  const { data, error } = await admin
    .from(table)
    .delete()
    .like("full_name", "[E2E TEST]%")
    .select("id");

  if (error) {
    console.error(`${table}: delete failed — ${error.message}`);
    failed = true;
  } else {
    console.log(`${table}: deleted ${data.length} E2E test row(s)`);
  }
}

process.exit(failed ? 1 : 0);
