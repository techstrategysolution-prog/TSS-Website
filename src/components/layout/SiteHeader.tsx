import Link from "next/link";
import { cn } from "cn";

import { Logo } from "@/components/Logo";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { bookCta, navLinks } from "@/components/layout/nav";
import { buttonVariants } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="border-stone bg-paper/95 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-ink hover:bg-stone rounded-md px-3 py-2 text-sm font-semibold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={bookCta.href}
            className={cn(
              buttonVariants({ size: "cta" }),
              "hidden px-4 text-sm lg:inline-flex xl:px-6 xl:text-base",
            )}
          >
            {bookCta.label}
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
