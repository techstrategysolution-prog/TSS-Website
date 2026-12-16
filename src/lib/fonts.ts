import localFont from "next/font/local";

/**
 * Self-hosted fonts (docs/PLAN.md §3.6): Fraunces 600 for headings, Inter
 * 400/600 for body. Files are latin-subset woff2 from Google Fonts (OFL
 * licence): fraunces-600.woff2 18 KB, inter-var.woff2 48 KB — 2 families,
 * 3 weights, inside the performance budget.
 */
export const fraunces = localFont({
  src: [
    { path: "../app/fonts/fraunces-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-fraunces",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const inter = localFont({
  src: [
    {
      path: "../app/fonts/inter-var.woff2",
      weight: "400 600",
      style: "normal",
    },
  ],
  variable: "--font-inter",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});
