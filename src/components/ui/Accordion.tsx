import { cn } from "cn";

export type AccordionItem = {
  question: string;
  answer: string;
};

/**
 * FAQ accordion built on native <details>/<summary>: keyboard accessible,
 * screen-reader friendly and zero client JavaScript.
 */
export function Accordion({
  items,
  className,
}: {
  items: AccordionItem[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "divide-stone border-stone divide-y rounded-lg border",
        className,
      )}
    >
      {items.map((item) => (
        <details key={item.question} className="group p-4 sm:p-5">
          <summary className="text-ink flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold marker:hidden">
            {item.question}
            <span
              aria-hidden="true"
              className="text-teal-text transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="text-body text-slate mt-3">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
