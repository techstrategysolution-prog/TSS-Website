import { expect, test } from "@playwright/test";

/**
 * Phase 2 smoke test: layout shell at desktop (1280) and mobile (375).
 * Runs against `pnpm dev` (see playwright.config.ts).
 */

test.describe("desktop shell (1280)", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("header, nav, CTA and footer render", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/Tech Strategy Solution/);

    // Logo links home (header banner; the footer has one too)
    const logo = page
      .getByRole("banner")
      .getByRole("link", { name: /Tech Strategy Solution — home/ });
    await expect(logo).toBeVisible();

    // All five nav destinations exist (stubs return 200, not 404)
    const nav = page.getByRole("navigation", { name: "Primary" });
    for (const label of [
      "Services",
      "How We Work",
      "Packages",
      "Case Studies",
      "Contact",
    ]) {
      await expect(nav.getByRole("link", { name: label })).toBeVisible();
    }

    // Desktop CTA is visible, mobile bar is hidden
    const cta = page
      .getByRole("link", { name: "Book a free discovery call" })
      .first();
    await expect(cta).toBeVisible();
    await expect(page.getByTestId("mobile-cta-bar")).toBeHidden();

    // Footer contact facts come from siteConfig
    await expect(page.getByRole("contentinfo")).toContainText(
      "techstrategysolution@gmail.com",
    );
    await expect(page.getByRole("contentinfo")).toContainText(
      "Kitengela, Kajiado, Kenya",
    );

    // Skip link is the first focusable element
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Skip to content" }),
    ).toBeFocused();
  });

  test("every nav destination responds 200", async ({ page }) => {
    for (const href of [
      "/services",
      "/how-we-work",
      "/packages",
      "/case-studies",
      "/contact",
      "/book",
    ]) {
      const response = await page.goto(href);
      expect(response?.status(), `${href} should not 404`).toBe(200);
    }
  });
});

test.describe("mobile shell (375)", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("hamburger menu opens, traps focus, Escape closes", async ({ page }) => {
    await page.goto("/");

    // Mobile CTA bar is always visible; desktop nav is hidden
    await expect(page.getByTestId("mobile-cta-bar")).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Primary" }),
    ).toBeHidden();

    const toggle = page.getByRole("button", { name: "Open menu" });
    await expect(toggle).toBeVisible();
    await toggle.click();

    // Panel opens with all links and the booking CTA
    const panel = page.locator("#mobile-menu");
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("link", { name: "Contact" })).toBeVisible();
    await expect(
      panel.getByRole("link", { name: "Book a free discovery call" }),
    ).toBeVisible();

    // Focus moved into the panel
    await expect(panel.getByRole("link").first()).toBeFocused();

    // Tab wraps inside the trap: shift+tab from first lands on last
    await page.keyboard.press("Shift+Tab");
    await expect(
      panel.getByRole("link", { name: "Book a free discovery call" }),
    ).toBeFocused();

    // Escape closes and focus returns to the toggle
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();

    // Tap targets: mobile CTA bar button is at least 44px tall
    const bar = page.getByTestId("mobile-cta-bar").getByRole("link");
    const box = await bar.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  });
});
