import type { ReactNode } from "react";
import { cn } from "cn";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "border-stone bg-paper rounded-lg border p-6 shadow-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}
