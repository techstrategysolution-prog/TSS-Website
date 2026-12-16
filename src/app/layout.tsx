import type { Metadata } from "next";

import { MobileCTABar } from "@/components/layout/MobileCTABar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { siteConfig } from "@/config/site";
import { fraunces, inter } from "@/lib/fonts";

import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteConfig.fullName} — know your market, then build for it`,
    template: `%s | ${siteConfig.name}`,
  },
  description: `${siteConfig.fullName} is a consultancy and digital agency in ${siteConfig.contact.location}. Book a free discovery call.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col pb-24 lg:pb-0">
        <a
          href="#main"
          className="bg-ink text-paper sr-only rounded-md px-4 py-2 font-semibold focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <MobileCTABar />
      </body>
    </html>
  );
}
