import { defineConfig } from "@playwright/test";

/**
 * E2E tests start in Phase 1 (nav and mobile-menu smoke test).
 * Browsers are installed with: pnpm exec playwright install --with-deps chromium
 */
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  expect: { timeout: 15_000 },
  retries: 0,
  reporter: "html",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
