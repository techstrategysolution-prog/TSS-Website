import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Phase 5: signed-in admin workflow E2E (docs/phase5-plan.md §2).
 *
 * Runs only when the local `.env.local` provides E2E_ADMIN_EMAIL and
 * E2E_ADMIN_PASSWORD (plus the Supabase URL/secret used to seed and assert
 * rows). Nothing secret ever lives in git; without those vars the suite is
 * skipped and reported as an open manual item.
 *
 * Flow: sign in -> find seeded "[E2E TEST]" booking -> approve -> reschedule
 * -> reject -> change inquiry status -> create/edit/delete a temporary
 * service -> sign out. Test rows are removed afterwards, and
 * `node --env-file=.env.local scripts/cleanup-e2e.mjs` is the safety net.
 */

const envPath = `${process.cwd()}/.env.local`;
try {
  process.loadEnvFile(envPath);
} catch {
  // No .env.local: the suite below skips when credentials are absent.
}

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;
const hasAdminCreds = Boolean(
  ADMIN_EMAIL && ADMIN_PASSWORD && SUPABASE_URL && SUPABASE_SECRET_KEY,
);

const suffix = Date.now().toString(36);
const BOOKING_NAME = `[E2E TEST] Admin Booking ${suffix}`;
const INQUIRY_NAME = `[E2E TEST] Admin Inquiry ${suffix}`;
const EMAIL = `e2e-admin-${suffix}@example.com`;
const SERVICE_SLUG = `e2e-test-service-${suffix}`;
const SERVICE_NAME = `[E2E TEST] Admin Service ${suffix}`;

const ACTION_TIMEOUT = 120_000;

async function clickAction(
  page: Page,
  locator: Locator,
  method: "POST" | "PATCH" | "DELETE",
  pathname: string,
) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (res) =>
        res.request().method() === method &&
        new URL(res.url()).pathname === pathname,
      { timeout: ACTION_TIMEOUT },
    ),
    locator.click(),
  ]);
  expect(response.status(), `${method} ${pathname}`).toBe(200);
  return response;
}

test.describe("authenticated admin workflow", () => {
  test.skip(
    !hasAdminCreds,
    "Set E2E_ADMIN_EMAIL, E2E_ADMIN_PASSWORD and Supabase env in .env.local to run the signed-in admin E2E",
  );

  let admin: SupabaseClient;
  let bookingId: string | null = null;
  let inquiryId: string | null = null;

  test.beforeAll(async () => {
    if (!hasAdminCreds) return;
    admin = createClient(SUPABASE_URL!, SUPABASE_SECRET_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: service, error: serviceError } = await admin
      .from("services")
      .select("id")
      .eq("slug", "web-design-development")
      .single();
    expect(serviceError, "seeded catalogue service").toBeNull();

    const { data: booking, error: bookingError } = await admin
      .from("booking_requests")
      .insert({
        service_id: service!.id,
        full_name: BOOKING_NAME,
        email: EMAIL,
        phone: "+254712345678",
        preferred_date: "2030-01-05",
        preferred_time: "10:00",
        message: "Seeded by the authenticated admin E2E.",
        ip_hash: `e2e-admin-${suffix}`,
      })
      .select("id")
      .single();
    expect(bookingError, "seed booking").toBeNull();
    bookingId = booking!.id;

    const { data: inquiry, error: inquiryError } = await admin
      .from("contact_inquiries")
      .insert({
        full_name: INQUIRY_NAME,
        email: EMAIL,
        phone: "+254712345678",
        service: "General inquiry",
        message: "Seeded by the authenticated admin E2E.",
        ip_hash: `e2e-admin-${suffix}`,
      })
      .select("id")
      .single();
    expect(inquiryError, "seed inquiry").toBeNull();
    inquiryId = inquiry!.id;
  });

  test.afterAll(async () => {
    if (!hasAdminCreds) return;
    if (bookingId) {
      await admin.from("booking_requests").delete().eq("id", bookingId);
    }
    if (inquiryId) {
      await admin.from("contact_inquiries").delete().eq("id", inquiryId);
    }
    await admin.from("services").delete().eq("slug", SERVICE_SLUG);
  });

  test("signs in, manages a booking, inquiry and service, then signs out", async ({
    page,
  }) => {
    test.setTimeout(300_000);
    page.on("dialog", (dialog) => dialog.accept());

    // --- Sign in -----------------------------------------------------------
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(ADMIN_EMAIL!);
    await page.getByLabel("Password").fill(ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL(/\/admin\/bookings$/);
    await expect(
      page.getByRole("heading", { name: "Booking Requests" }),
    ).toBeVisible();

    // --- Find the seeded booking ------------------------------------------
    await page.getByPlaceholder("Search name, email, phone…").fill(EMAIL);
    const bookingRow = page.locator("tbody tr", { hasText: BOOKING_NAME });
    await expect(bookingRow).toBeVisible();

    // --- Approve -----------------------------------------------------------
    await bookingRow.getByRole("button", { name: "View" }).click();
    await expect(
      page.getByRole("heading", { name: "Booking Details" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Approved", exact: true }).click();
    await page.getByLabel(/Confirmed Date/).fill("2030-01-06");
    await page.getByLabel(/Confirmed Time/).fill("11:00");
    await page.locator("#admin-notes").fill("Approved during E2E");
    await clickAction(
      page,
      page.getByRole("button", { name: "Save Changes" }),
      "PATCH",
      `/api/admin/bookings/${bookingId}`,
    );
    await expect(
      page.getByRole("heading", { name: "Booking Details" }),
    ).toBeHidden();
    await expect(bookingRow).toContainText("Approved");

    let { data: booking, error: bookingError } = await admin
      .from("booking_requests")
      .select(
        "status, confirmed_date, confirmed_time, admin_notes, reviewed_at",
      )
      .eq("id", bookingId!)
      .single();
    expect(bookingError).toBeNull();
    expect(booking).toMatchObject({
      status: "approved",
      confirmed_date: "2030-01-06",
      admin_notes: "Approved during E2E",
    });
    expect(booking!.confirmed_time).toMatch(/^11:00/);
    expect(booking!.reviewed_at).toBeTruthy();

    // --- Reschedule --------------------------------------------------------
    await bookingRow.getByRole("button", { name: "View" }).click();
    await expect(
      page.getByRole("heading", { name: "Booking Details" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Rescheduled", exact: true })
      .click();
    await page.getByLabel(/Confirmed Date/).fill("2030-01-07");
    await page.getByLabel(/Confirmed Time/).fill("14:00");
    await page.locator("#admin-notes").fill("Rescheduled during E2E");
    await clickAction(
      page,
      page.getByRole("button", { name: "Save Changes" }),
      "PATCH",
      `/api/admin/bookings/${bookingId}`,
    );
    await expect(
      page.getByRole("heading", { name: "Booking Details" }),
    ).toBeHidden();
    await expect(bookingRow).toContainText("Rescheduled");

    ({ data: booking, error: bookingError } = await admin
      .from("booking_requests")
      .select("status, confirmed_date, confirmed_time, admin_notes")
      .eq("id", bookingId!)
      .single());
    expect(bookingError).toBeNull();
    expect(booking).toMatchObject({
      status: "rescheduled",
      confirmed_date: "2030-01-07",
      admin_notes: "Rescheduled during E2E",
    });
    expect(booking!.confirmed_time).toMatch(/^14:00/);

    // --- Reject ------------------------------------------------------------
    await bookingRow.getByRole("button", { name: "View" }).click();
    await expect(
      page.getByRole("heading", { name: "Booking Details" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Rejected", exact: true }).click();
    await page.locator("#admin-notes").fill("Rejected during E2E");
    await clickAction(
      page,
      page.getByRole("button", { name: "Save Changes" }),
      "PATCH",
      `/api/admin/bookings/${bookingId}`,
    );
    await expect(
      page.getByRole("heading", { name: "Booking Details" }),
    ).toBeHidden();
    await expect(bookingRow).toContainText("Rejected");

    ({ data: booking, error: bookingError } = await admin
      .from("booking_requests")
      .select("status, confirmed_date, confirmed_time, admin_notes")
      .eq("id", bookingId!)
      .single());
    expect(bookingError).toBeNull();
    expect(booking).toMatchObject({
      status: "rejected",
      confirmed_date: null,
      confirmed_time: null,
      admin_notes: "Rejected during E2E",
    });

    // --- Inquiry status ----------------------------------------------------
    await page
      .getByRole("navigation", { name: "Admin" })
      .getByRole("link", { name: "Inquiries" })
      .click();
    await page.waitForURL(/\/admin\/inquiries$/);
    await expect(
      page.getByRole("heading", { name: "Contact Inquiries" }),
    ).toBeVisible();

    await page
      .getByPlaceholder("Search name, email, phone, service…")
      .fill(EMAIL);
    const inquiryRow = page.locator("tbody tr", { hasText: INQUIRY_NAME });
    await expect(inquiryRow).toBeVisible();
    await inquiryRow.getByRole("button", { name: "View" }).click();
    await expect(
      page.getByRole("heading", { name: "Inquiry Details" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Read", exact: true }).click();
    await clickAction(
      page,
      page.getByRole("button", { name: "Save Changes" }),
      "PATCH",
      `/api/admin/inquiries/${inquiryId}`,
    );
    await expect(
      page.getByRole("heading", { name: "Inquiry Details" }),
    ).toBeHidden();
    await expect(inquiryRow).toContainText("Read");

    const { data: inquiry, error: inquiryError } = await admin
      .from("contact_inquiries")
      .select("status")
      .eq("id", inquiryId!)
      .single();
    expect(inquiryError).toBeNull();
    expect(inquiry).toMatchObject({ status: "read" });

    // --- Service create / edit / delete -----------------------------------
    await page
      .getByRole("navigation", { name: "Admin" })
      .getByRole("link", { name: "Services" })
      .click();
    await page.waitForURL(/\/admin\/services$/);
    await expect(
      page.getByRole("heading", { name: "Service Catalogue" }),
    ).toBeVisible();

    await page.locator("summary", { hasText: "Add New Service" }).click();
    await page.locator("#create-slug").fill(SERVICE_SLUG);
    await page.locator("#create-name").fill(SERVICE_NAME);
    await page
      .locator("#create-summary")
      .fill("Temporary E2E service — safe to delete.");
    await page.locator("#create-sort").fill("999");
    await clickAction(
      page,
      page.getByRole("button", { name: "Create Service" }),
      "POST",
      "/api/admin/services",
    );

    const serviceRow = page.locator("tbody tr", { hasText: SERVICE_NAME });
    await expect(serviceRow).toBeVisible();

    const { data: createdService, error: createError } = await admin
      .from("services")
      .select("id")
      .eq("slug", SERVICE_SLUG)
      .single();
    expect(createError).toBeNull();
    const serviceId = createdService!.id as string;

    await serviceRow.getByRole("button", { name: "Edit" }).click();
    const updatedServiceName = `${SERVICE_NAME} Updated`;
    await page.locator(`#edit-name-${serviceId}`).fill(updatedServiceName);
    await page.locator(`#edit-summary-${serviceId}`).fill("Edited during E2E.");
    await clickAction(
      page,
      page.getByRole("button", { name: "Save", exact: true }),
      "PATCH",
      `/api/admin/services/${serviceId}`,
    );

    const updatedServiceRow = page.locator("tbody tr", {
      hasText: updatedServiceName,
    });
    await expect(updatedServiceRow).toBeVisible();

    const { data: editedService, error: editError } = await admin
      .from("services")
      .select("name, summary")
      .eq("id", serviceId)
      .single();
    expect(editError).toBeNull();
    expect(editedService).toMatchObject({
      name: updatedServiceName,
      summary: "Edited during E2E.",
    });

    await clickAction(
      page,
      updatedServiceRow.getByRole("button", { name: "Unpublish" }),
      "DELETE",
      `/api/admin/services/${serviceId}`,
    );
    await expect(updatedServiceRow).toHaveCount(0);

    const { data: deletedService } = await admin
      .from("services")
      .select("id")
      .eq("id", serviceId)
      .maybeSingle();
    expect(deletedService).toBeNull();

    // --- Sign out ----------------------------------------------------------
    await page
      .locator("aside")
      .getByRole("button", { name: "Sign out" })
      .click();
    await page.waitForURL(/\/admin\/login$/);

    await page.goto("/admin/bookings");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
