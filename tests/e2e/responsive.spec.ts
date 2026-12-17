import { expect, test } from "@playwright/test";

/**
 * Phase 5: mobile responsiveness sweep (docs/phase5-plan.md §5).
 * Public pages + admin login at 375 px and 768 px: no horizontal overflow,
 * interactive controls >= 44 px, and the mobile navigation is usable.
 */

const PAGES = [
  "/",
  "/services",
  "/services/web-design-development",
  "/contact",
  "/book",
  "/admin/login",
];

const VIEWPORTS = [
  { label: "375 px", width: 375, height: 812 },
  { label: "768 px", width: 768, height: 1024 },
];

type SizeFinding = {
  control: string;
  width: number;
  height: number;
};

for (const viewport of VIEWPORTS) {
  test.describe(`responsive ${viewport.label}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const path of PAGES) {
      test(`${path} has no horizontal overflow and controls are >= 44 px`, async ({
        page,
      }) => {
        const response = await page.goto(path);
        expect(response?.status(), `${path} status`).toBe(200);

        const result = await page.evaluate(() => {
          const doc = document.documentElement;
          const overflowPx = Math.max(0, doc.scrollWidth - window.innerWidth);

          function rendered(el: Element): boolean {
            if (el.closest('[aria-hidden="true"]')) return false;
            const rect = el.getBoundingClientRect();
            if (rect.width < 1 || rect.height < 1) return false;
            const style = getComputedStyle(el);
            if (style.display === "none" || style.visibility === "hidden") {
              return false;
            }
            // Skip off-screen/clipped honeypot wrappers.
            let parent = el.parentElement;
            while (parent && parent !== document.body) {
              const parentStyle = getComputedStyle(parent);
              const parentRect = parent.getBoundingClientRect();
              const clipped =
                parentStyle.overflowX === "hidden" ||
                parentStyle.overflow === "hidden";
              if (
                clipped &&
                (parentRect.width <= 2 || parentRect.left < -100)
              ) {
                return false;
              }
              parent = parent.parentElement;
            }
            return true;
          }

          function labelRect(el: Element): DOMRect | null {
            if (!(el instanceof HTMLInputElement)) return null;
            if (el.type !== "radio" && el.type !== "checkbox") return null;
            if (el.closest("label"))
              return el.closest("label")!.getBoundingClientRect();
            if (el.id) {
              const label = document.querySelector(`label[for="${el.id}"]`);
              if (label) return label.getBoundingClientRect();
            }
            return null;
          }

          const selector = [
            "button",
            'input:not([type="hidden"])',
            "select",
            "textarea",
            "summary",
            'a[class*="h-11"]',
            '[data-testid="mobile-cta-bar"] a',
          ].join(", ");

          const small: Array<{
            control: string;
            width: number;
            height: number;
          }> = [];

          for (const el of document.querySelectorAll(selector)) {
            if (!rendered(el)) continue;
            const target = labelRect(el);
            const rect = target ?? el.getBoundingClientRect();
            if (rect.width < 44 || rect.height < 44) {
              const description =
                (el.textContent || el.getAttribute("aria-label") || "")
                  .trim()
                  .replace(/\s+/g, " ")
                  .slice(0, 40) ||
                el.getAttribute("placeholder") ||
                `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}`;
              small.push({
                control: description,
                width: Math.round(rect.width),
                height: Math.round(rect.height),
              });
            }
          }

          return { overflowPx, small };
        });

        expect(result.overflowPx, `${path} horizontal overflow`).toBe(0);
        expect(
          result.small as SizeFinding[],
          `${path} controls below 44x44`,
        ).toEqual([]);
      });
    }

    test("mobile navigation toggle and menu targets are usable", async ({
      page,
    }) => {
      await page.goto("/");

      const toggle = page.getByRole("button", { name: "Open menu" });
      const toggleBox = await toggle.boundingBox();
      expect(toggleBox?.width ?? 0).toBeGreaterThanOrEqual(44);
      expect(toggleBox?.height ?? 0).toBeGreaterThanOrEqual(44);

      await toggle.click();
      const panel = page.locator("#mobile-menu");
      await expect(panel).toBeVisible();

      const links = panel.getByRole("link");
      const linkCount = await links.count();
      expect(linkCount).toBeGreaterThanOrEqual(6);

      for (let index = 0; index < linkCount; index += 1) {
        const box = await links.nth(index).boundingBox();
        const label = await links.nth(index).innerText();
        expect(
          box?.height ?? 0,
          `menu link "${label}" height`,
        ).toBeGreaterThanOrEqual(44);
        expect(
          box?.width ?? 0,
          `menu link "${label}" width`,
        ).toBeGreaterThanOrEqual(44);
      }

      await panel.getByRole("link", { name: "Contact" }).click();
      await expect(page).toHaveURL(/\/contact$/);
    });
  });
}
