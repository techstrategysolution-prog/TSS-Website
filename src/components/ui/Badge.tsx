import type { ReactNode } from "react";
import { cn } from "cn";

type BadgeProps = {
  variant?: "neutral" | "sample" | "teal";
  className?: string;
  children: ReactNode;
};

export function Badge({
  variant = "neutral",
  className,
  children,
}: BadgeProps) {
  const styles = {
    neutral: "bg-stone text-ink",
    // Plan §3.3: is_sample forces a visible "Sample project" badge.
    sample: "border border-teal-text/40 bg-teal-text/10 text-teal-text",
    teal: "bg-teal text-paper",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold",
        styles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
