import Link from "next/link";

import { ServiceCard } from "@/components/ServiceCard";
import { FadeIn } from "@/components/ui/FadeIn";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { bookCta } from "@/components/layout/nav";
import { buttonVariants } from "@/components/ui/button";
import { servicePillars } from "@/data/services";
import { cn } from "cn";

/**
 * Home. The hero copy is sanctioned by docs/PLAN.md §Phase 3 (line 273);
 * the services section renders the official catalogue (tss-landing-page §4).
 * Remaining sections belong to the content phase and stay marked placeholders
 * — no invented statistics, clients or testimonials.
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
          eyebrow="Services"
          title="An End-to-End Growth Ecosystem"
          intro="Our services sit in three strategic pillars, so research, technology, and commercial strategy work together."
        />

        <div className="mt-10 space-y-12">
          {servicePillars.map((pillar, index) => (
            <div
              key={pillar.id}
              id={pillar.id}
              className="border-teal-text/40 border-t pt-8"
            >
              <p className="text-teal-text text-sm font-semibold tracking-widest uppercase">
                Pillar {index + 1}
              </p>
              <h3 className="text-ink mt-1 text-xl font-semibold sm:text-2xl">
                {pillar.title}
              </h3>
              <p className="text-slate mt-2 max-w-2xl text-sm sm:text-base">
                {pillar.description}
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pillar.services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    titleAs="h4"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link
            href="/services"
            className="text-ink focus-visible:outline-ink inline-flex min-h-[44px] items-center rounded-md font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            See all ten services →
          </Link>
        </div>
      </Section>

      <Section>
        <div className="max-w-2xl">
          <p className="text-teal-text text-sm font-semibold tracking-widest uppercase">
            [PLACEHOLDER]
          </p>
          <h2 className="text-h2 mt-2">More sections on the way</h2>
          <p className="text-body text-slate mt-4">
            The rest of the homepage — problems strip, method loop, roadmap,
            packages, case studies, process, FAQ and final call to action — is
            written in the content phase, sourced from the plan document.
            Nothing here is final.
          </p>
        </div>
      </Section>
    </>
  );
}
