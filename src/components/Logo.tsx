import Link from "next/link";

import { siteConfig } from "@/config/site";

type LogoProps = {
  /** Rendered as a link to home by default; pass `href={null}` for a bare mark. */
  href?: string | null;
  className?: string;
};

/**
 * TSS logo. Currently renders the owner-supplied SVG wordmark from /public;
 * the component contract (alt text, sizing via className) stays identical if
 * the asset is swapped for an inline SVG later — surrounding layout unchanged.
 */
export function Logo({ href = "/", className = "" }: LogoProps) {
  const mark = (
    // eslint-disable-next-line @next/next/no-img-element -- SVG brand asset, no optimization needed
    <img
      src="/TSS-Tech-Strategy-Solution-Logo.svg"
      alt={`${siteConfig.fullName} — ${siteConfig.name}`}
      width={1200}
      height={360}
      className={`h-9 w-auto sm:h-10 ${className}`}
    />
  );

  if (href === null) {
    return mark;
  }

  return (
    <Link
      href={href}
      aria-label={`${siteConfig.fullName} — home`}
      className="flex min-h-11 shrink-0 items-center"
    >
      {mark}
    </Link>
  );
}
