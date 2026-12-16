import type { ReactNode } from "react";
import { cn } from "cn";

import { Container } from "@/components/ui/Container";

type SectionProps = {
  /** Light = Paper background, dark = Ink background (alternating rhythm). */
  variant?: "light" | "dark" | "stone";
  className?: string;
  children: ReactNode;
  id?: string;
};

export function Section({
  variant = "light",
  className,
  children,
  id,
}: SectionProps) {
  const background =
    variant === "dark"
      ? "on-dark bg-ink text-paper"
      : variant === "stone"
        ? "bg-stone text-ink"
        : "bg-paper text-ink";

  return (
    <section id={id} className={cn("py-14 sm:py-20", background, className)}>
      <Container>{children}</Container>
    </section>
  );
}
