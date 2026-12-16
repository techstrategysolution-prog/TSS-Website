import Link from "next/link";

import { FadeIn } from "@/components/ui/FadeIn";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { bookCta } from "@/components/layout/nav";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

/**
 * Home. The hero copy is sanctioned by docs/PLAN.md §Phase 3 (line 273);
 * the remaining eight sections belong to the content phase and are marked
 * as placeholders — no invented statistics, clients or testimonials.
 */
export default function Home() {
  return (
    <>
      <Section variant="dark" className="py-20 sm:py-28">
        <FadeIn>
          <p className="text-amber mb-3 text-sm font-semibold tracking-widest uppercase">
            Tech Strategy Solution
          </p>
          <h1 className="text-h1 max-w-3xl">
            Know your market, then build for it.
          </h1>
          <p className="text-body text-stone mt-5 max-w-2xl">
            Research first, build second — the TSS method, in four steps. Start
            with a free discovery call.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={bookCta.href}
              className={cn(buttonVariants({ size: "cta" }))}
            >
              {bookCta.label}
            </Link>
            <Link
              href="/how-we-work"
              className="text-paper focus-visible:outline-paper rounded-md px-2 py-3 font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              See how it works →
            </Link>
          </div>
        </FadeIn>
      </Section>

      <Section variant="stone">
        <SectionHeading
          eyebrow="[PLACEHOLDER]"
          title="The rest of this page is on the way"
          intro="The remaining home sections — problems strip, method loop, roadmap, packages, case studies, process, FAQ and final call to action — are written in the content phase, sourced from the plan document. Nothing here is final."
        />
      </Section>

      <Section>
        <div className="max-w-2xl">
          <p className="text-teal-text text-sm font-semibold tracking-widest uppercase">
            [PLACEHOLDER]
          </p>
          <h2 className="text-h2 mt-2">Sections under construction</h2>
          <p className="text-body text-slate mt-4">
            The remaining home sections — problems strip, method loop, roadmap,
            packages, case studies, process, FAQ and final call to action — are
            written in the content phase, sourced from the plan document.
            Nothing here is final.
          </p>
        </div>
      </Section>
    </>
  );
}
