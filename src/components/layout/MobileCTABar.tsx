import Link from "next/link";
import { cn } from "cn";

import { bookCta } from "@/components/layout/nav";
import { buttonVariants } from "@/components/ui/button";

/**
 * Always-visible booking bar on small screens (docs/PLAN.md §3.5 step 6).
 * Hidden at lg and up, where the header CTA is visible instead.
 */
export function MobileCTABar() {
  return (
    <div
      className="border-stone bg-paper/95 fixed inset-x-0 bottom-0 z-40 border-t p-3 backdrop-blur lg:hidden"
      data-testid="mobile-cta-bar"
    >
      <Link
        href={bookCta.href}
        className={cn(buttonVariants({ size: "cta" }), "w-full")}
      >
        {bookCta.label}
      </Link>
    </div>
  );
}
