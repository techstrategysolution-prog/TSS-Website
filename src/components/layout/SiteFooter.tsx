import Link from "next/link";

import { Logo } from "@/components/Logo";
import { siteConfig } from "@/config/site";

// Evaluated once at build time — a render-time `new Date()` is an unstable
// value under cacheComponents and fails prerendering.
const currentYear = new Date().getFullYear();

const legalLinks = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/cookies", label: "Cookies" },
] as const;

export function SiteFooter() {
  const { contact } = siteConfig;

  return (
    <footer className="on-dark bg-ink text-paper border-t border-white/10">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Logo href="/" />
          <p className="text-stone mt-4 max-w-xs text-sm">
            {siteConfig.fullName} — research and build, from Kitengela, Kenya.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-wide uppercase">
            Contact
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href={contact.whatsappUrl}
                className="underline-offset-4 hover:underline"
                rel="noopener noreferrer"
                target="_blank"
              >
                WhatsApp: {contact.whatsapp}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${contact.email}`}
                className="underline-offset-4 hover:underline"
              >
                {contact.email}
              </a>
            </li>
            <li className="text-stone">{contact.location}</li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-wide uppercase">
            Legal
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="underline-offset-4 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="text-stone mx-auto max-w-6xl px-4 py-4 text-xs sm:px-6">
          © {currentYear} {siteConfig.fullName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
