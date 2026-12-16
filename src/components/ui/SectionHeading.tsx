import type { ReactNode } from "react";
import { cn } from "cn";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  align?: "left" | "center";
  className?: string;
};

/** One h2 per section; the page h1 belongs to the page (Phase 3 copy). */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <p className="text-teal-text mb-2 text-sm font-semibold tracking-widest uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className="text-h2">{title}</h2>
      {intro && <p className="text-body mt-4 opacity-90">{intro}</p>}
    </div>
  );
}
