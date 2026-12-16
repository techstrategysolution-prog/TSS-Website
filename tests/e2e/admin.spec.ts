import { expect, test } from "@playwright/test";

/**
 * Phase 4 admin access control E2E: anonymous visitors can never reach the
 * admin pages or admin APIs, and the login page is reachable and accessible.
 * Authenticated admin CRUD is verified separately (needs real credentials).
 */

test.describe("admin access control (anonymous)", () => {
  for (const path of [
    "/admin",
    "/admin/bookings",
    "/admin/inquiries",
    "/admin/services",
  ]) {
    test(`${path} redirects to the login page`, async ({ page }) => {
      await page.goto(path);
      await page.waitForURL(/\/admin\/login/);
      await expect(page).toHaveURL(/\/admin\/login/);
      await expect(
        page.getByRole("heading", { name: "Sign in to Admin", level: 1 }),
      ).toBeVisible();
    });
  }

  test("login page renders usable form controls", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  });

  test("admin API rejects anonymous requests with 401", async ({ request }) => {
    const endpoints: Array<[string, string]> = [
      ["GET", "/api/admin/bookings"],
      ["GET", "/api/admin/inquiries"],
      ["GET", "/api/admin/services"],
      ["PATCH", "/api/admin/bookings/1a7c4e02-5b31-4d6a-8e9f-2c4b6d8a0f11"],
      ["PATCH", "/api/admin/inquiries/1a7c4e02-5b31-4d6a-8e9f-2c4b6d8a0f11"],
      ["POST", "/api/admin/services"],
      ["DELETE", "/api/admin/services/1a7c4e02-5b31-4d6a-8e9f-2c4b6d8a0f11"],
    ];

    for (const [method, url] of endpoints) {
      const response = await request.fetch(url, {
        method,
        data: method === "GET" || method === "DELETE" ? undefined : {},
      });
      expect(response.status(), `${method} ${url}`).toBe(401);
    }
  });

  test("login API validates input and rejects bad credentials", async ({
    request,
  }) => {
    const badBody = await request.post("/api/auth/login", {
      data: { email: "not-an-email", password: "" },
    });
    expect(badBody.status()).toBe(400);

    const badCreds = await request.post("/api/auth/login", {
      data: { email: "nobody@example.com", password: "wrong-password" },
    });
    expect(badCreds.status()).toBe(401);
    const body = await badCreds.json();
    expect(body.error).toBe("Invalid email or password");
  });
});
