import { expect, test } from "@playwright/test";

import { allServices, servicePillars } from "@/data/services";

/**
 * Service catalogue E2E: homepage section, /services, all ten detail routes,
 * server-validated pickers, and ?service= preselection/retention.
 */

const EXPECTED_SLUGS = [
  "web-design-development",
  "tech-stack-optimization-automation",
  "cybersecurity-data-management",
  "ai-business-automation",
  "data-analysis",
  "market-competitor-research",
  "proposal-grant-writing",
  "transcription-data-entry",
  "marketing-strategies",
  "business-growth-techniques",
];

test.describe("homepage services section", () => {
  test("shows the heading, three pillars and ten cards", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        name: "An End-to-End Growth Ecosystem",
        level: 2,
      }),
    ).toBeVisible();
    await expect(page.getByText("three strategic pillars")).toBeVisible();

    for (const pillar of servicePillars) {
      await expect(
        page.getByRole("heading", { name: pillar.title, level: 3 }),
      ).toBeVisible();
    }

    const links = page.getByRole("main").getByRole("link", {
      name: /Explore service/,
    });
    await expect(links).toHaveCount(10);

    const hrefs = await links.evaluateAll((els) =>
      els.map((el) => el.getAttribute("href")),
    );
    expect(hrefs.sort()).toEqual(
      EXPECTED_SLUGS.map((slug) => `/services/${slug}`).sort(),
    );
  });

  // First navigation to a detail route compiles it in dev — give it room.
  test.slow();
  test("card links open the right detail page", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("main")
      .getByRole("link", { name: /Explore service/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/services\/web-design-development$/, {
      // Dev server compiles the route on first visit; parallel workers can
      // contend for it, so allow longer than the default 5s here.
      timeout: 15_000,
    });
    await expect(
      page.getByRole("heading", {
        name: "Web Design & Development",
        level: 1,
      }),
    ).toBeVisible();
  });
});

test.describe("/services page", () => {
  test("lists all pillars and services, indexable", async ({ page }) => {
    const response = await page.goto("/services");
    expect(response?.status()).toBe(200);

    await expect(page).toHaveTitle(/Services \| TSS/);
    // Real content now — the old stub was noindex
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

    await expect(
      page.getByRole("heading", {
        name: "Technology, research and growth strategy",
        level: 1,
      }),
    ).toBeVisible();

    for (const pillar of servicePillars) {
      await expect(
        page.getByRole("heading", { name: pillar.title, level: 2 }),
      ).toBeVisible();
    }

    const links = page.getByRole("main").getByRole("link", {
      name: /Learn more/,
    });
    await expect(links).toHaveCount(10);

    const hrefs = await links.evaluateAll((els) =>
      els.map((el) => el.getAttribute("href")),
    );
    expect(hrefs.sort()).toEqual(
      EXPECTED_SLUGS.map((slug) => `/services/${slug}`).sort(),
    );

    // Booking and contact CTAs are present
    await expect(
      page.getByRole("link", { name: "Book a free discovery call" }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Ask a question" }).first(),
    ).toBeVisible();
  });

  test("has no horizontal overflow at 375px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/services");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("service detail pages", () => {
  for (const service of allServices) {
    test(`${service.slug} resolves with its own title`, async ({ page }) => {
      const response = await page.goto(`/services/${service.slug}`);
      expect(response?.status()).toBe(200);

      await expect(
        page.getByRole("heading", { name: service.title, level: 1 }),
      ).toBeVisible();
      await expect(page.locator("main")).toContainText(service.description);

      const title = await page.title();
      expect(title).toContain(service.title);

      // Unique meta description = the approved original description
      const description = await page
        .locator('meta[name="description"]')
        .getAttribute("content");
      expect(description).toBe(service.description);

      // Breadcrumb: Home / Services / current
      const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
      await expect(breadcrumb).toContainText("Home");
      await expect(breadcrumb).toContainText("Services");
      await expect(breadcrumb).toContainText(service.title);

      // Accurate structured data only
      const jsonLd = page.locator('script[type="application/ld+json"]');
      await expect(jsonLd).toHaveCount(1);
      expect(await jsonLd.textContent()).toContain('"@type":"Service"');
      expect(await jsonLd.textContent()).toContain(service.title);
    });
  }

  test("AI service shows its approved offerings", async ({ page }) => {
    await page.goto("/services/ai-business-automation");
    await expect(
      page.getByRole("heading", { name: "What this includes", level: 2 }),
    ).toBeVisible();
    await expect(page.getByText("WhatsApp Business automation.")).toBeVisible();
    await expect(
      page.getByText("Custom AI solutions and integrations."),
    ).toBeVisible();
  });

  test("unknown slug returns 404", async ({ page }) => {
    const response = await page.goto("/services/not-a-real-service");
    expect(response?.status()).toBe(404);
  });
});

test.describe("booking and contact integration", () => {
  test("booking picker offers all ten catalogue services", async ({ page }) => {
    await page.goto("/book");
    const radios = page.locator('input[name="serviceId"]');
    await expect(radios).toHaveCount(10);
    for (const service of allServices) {
      await expect(
        page.locator(`input[name="serviceId"][value="${service.id}"]`),
      ).toBeAttached();
    }
  });

  test("?service= preselects the booking radio", async ({ page }) => {
    const ai = allServices.find((s) => s.slug === "ai-business-automation")!;
    await page.goto(`/book?service=${ai.slug}`);
    await expect(
      page.locator(`input[name="serviceId"][value="${ai.id}"]`),
    ).toBeChecked();
  });

  test("?service= preselects the contact interest", async ({ page }) => {
    const data = allServices.find((s) => s.slug === "data-analysis")!;
    await page.goto(`/contact?service=${data.slug}`);
    await expect(page.locator("#service")).toHaveValue(data.id);
  });

  test("an unknown ?service= param selects nothing", async ({ page }) => {
    await page.goto("/book?service=not-a-service");
    await expect(page.locator('input[name="serviceId"]:checked')).toHaveCount(
      0,
    );
  });

  test("selection is retained from a detail page into booking", async ({
    page,
  }) => {
    await page.goto("/services/marketing-strategies");
    await page
      .getByRole("main")
      .getByRole("link", { name: "Book a free discovery call" })
      .click();

    await expect(page).toHaveURL(/\/book\?service=marketing-strategies$/);
    const service = allServices.find((s) => s.slug === "marketing-strategies")!;
    await expect(
      page.locator(`input[name="serviceId"][value="${service.id}"]`),
    ).toBeChecked();

    // …and across to the contact page from the booking success links area:
    // the ServiceLink in the contact aside keeps the param too.
    await page.goto("/contact?service=marketing-strategies");
    await expect(
      page.getByRole("link", { name: "Book a free discovery call" }).last(),
    ).toHaveAttribute("href", /service=marketing-strategies/);
  });
});
