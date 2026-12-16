import { expect, test } from "@playwright/test";

/**
 * Phase 3 E2E: contact and booking forms against the real Supabase project
 * (.env.local). Rows are created with an "[E2E TEST]" prefix and removed by
 * `scripts/cleanup-e2e.mjs` after the run.
 *
 * Both forms carry a 2-second min-fill-time trap, so valid submissions wait
 * it out first — exactly what a human reader would do.
 */

test.describe("contact page", () => {
  test("loads independently and never redirects to /book", async ({ page }) => {
    const response = await page.goto("/contact");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(/\/contact$/);
    await expect(
      page.getByRole("heading", { name: "Talk to Tech Strategy Solution" }),
    ).toBeVisible();
    // Real contact facts from siteConfig
    await expect(
      page
        .getByRole("link", { name: "techstrategysolution@gmail.com" })
        .first(),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "WhatsApp us" })).toBeVisible();
  });

  test("shows server-side field errors for an empty submit", async ({
    page,
  }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Send message" }).click();

    // Zod errors from the server action, announced accessibly
    await expect(page.locator("#fullName")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(page.locator("#fullName-error")).toContainText(
      /enter your name/i,
    );
    await expect(page.locator("#email-error")).toContainText(/valid email/i);
    // Still on the contact page — no redirect to /book
    await expect(page).toHaveURL(/\/contact$/);
  });

  test("submits a valid inquiry and shows confirmation", async ({ page }) => {
    await page.goto("/contact");
    // Wait out the min-fill-time trap (2 s); humans always exceed it.
    await page.waitForTimeout(2100);

    await page.fill("#fullName", "[E2E TEST] Contact Test");
    await page.fill("#email", "e2e-contact@example.com");
    await page.fill("#phone", "+254700000001");
    await page.selectOption("#service", { index: 1 });
    await page.fill(
      "#message",
      "Automated end-to-end test submission. Safe to delete.",
    );
    await page.getByRole("button", { name: "Send message" }).click();

    // Generous timeout: the server action runs against the live project and
    // parallel workers can contend for the dev server.
    await expect(page.getByTestId("form-success")).toContainText(
      "Message sent",
      { timeout: 15_000 },
    );
    await expect(page.getByTestId("form-success")).toContainText("received");
  });
});

test.describe("booking page", () => {
  test("loads with published services and a future-date constraint", async ({
    page,
  }) => {
    const response = await page.goto("/book");
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: "Book a free discovery call" }),
    ).toBeVisible();

    const radios = page.getByRole("radio");
    expect(await radios.count()).toBeGreaterThan(0);

    // `min` is stamped client-side after hydration — auto-retrying assertion.
    await expect(page.locator("#preferredDate")).toHaveAttribute(
      "min",
      /^\d{4}-\d{2}-\d{2}$/,
    );
  });

  test("submits a booking request and shows confirmation", async ({ page }) => {
    await page.goto("/book");
    await page.waitForTimeout(2100);

    await page.getByRole("radio").first().check();
    await page.fill("#preferredDate", "2030-01-01");
    await page.fill("#preferredTime", "10:00");
    await page.fill("#fullName", "[E2E TEST] Booking Test");
    await page.fill("#email", "e2e-booking@example.com");
    await page.fill("#phone", "+254700000002");
    await page.fill(
      "#message",
      "Automated end-to-end booking test. Safe to delete.",
    );
    await page.getByRole("button", { name: "Submit booking request" }).click();

    await expect(page.getByTestId("form-success")).toContainText(
      "Request received",
      { timeout: 15_000 },
    );
    await expect(page.getByTestId("form-success")).toContainText("review");
  });

  test("rejects a submit with no service selected", async ({ page }) => {
    await page.goto("/book");
    await page.waitForTimeout(2100);

    await page.fill("#preferredDate", "2030-01-01");
    await page.fill("#preferredTime", "10:00");
    await page.fill("#fullName", "[E2E TEST] Booking Test");
    await page.fill("#email", "e2e-booking@example.com");
    await page.fill("#phone", "+254700000002");
    await page.getByRole("button", { name: "Submit booking request" }).click();

    // Scoped to the field-level error (auto-retrying) — avoids racing Next's
    // route announcer, which also carries role="alert".
    await expect(page.locator("#serviceId-error")).toContainText(
      /choose|available services/i,
    );
    await expect(page).toHaveURL(/\/book$/);
  });
});
