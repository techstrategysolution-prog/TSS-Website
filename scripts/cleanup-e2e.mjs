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

// Temporary services created by the authenticated admin E2E: match both the
// "[E2E TEST]" display name and the reserved e2e-test-* slug prefix.
for (const [label, column, pattern] of [
  ["services (name)", "name", "[E2E TEST]%"],
  ["services (slug)", "slug", "e2e-test-%"],
]) {
  const { data, error } = await admin
    .from("services")
    .delete()
    .like(column, pattern)
    .select("id");

  if (error) {
    console.error(`${label}: delete failed — ${error.message}`);
    failed = true;
  } else {
    console.log(`${label}: deleted ${data.length} E2E test row(s)`);
  }
}

process.exit(failed ? 1 : 0);
