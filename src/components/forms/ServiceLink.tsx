"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

import { useServiceSlugParam } from "@/components/forms/useServiceSlugParam";

/**
 * A link that carries the current `?service=<slug>` param to the next
 * relevant page (service detail → /book → /contact keeps the selection).
 * Without a param it renders an ordinary link.
 */
export function ServiceLink({
  href,
  children,
  ...props
}: ComponentProps<typeof Link>) {
  const slug = useServiceSlugParam();
  const target =
    typeof href === "string" && slug && !href.includes("?")
      ? `${href}?service=${encodeURIComponent(slug)}`
      : href;

  return (
    <Link href={target} {...props}>
      {children}
    </Link>
  );
}
