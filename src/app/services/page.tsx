import type { Metadata } from "next";
import Link from "next/link";

import { ServiceIcon } from "@/components/ServiceIcon";
import { bookCta } from "@/components/layout/nav";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { servicePillars } from "@/data/services";
import { cn } from "cn";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Ten services across three pillars — technology and digital infrastructure, research and intelligence, and growth strategy. Based in Kitengela, Kenya.",
};

export default function ServicesPage() {
  return (
    <>
      <Section>
        <p className="text-teal-text text-sm font-semibold tracking-widest uppercase">
          Services
        </p>
        <h1 className="text-h1 mt-2 max-w-3xl">
          Technology, research and growth strategy
        </h1>
        <p className="text-body text-slate mt-5 max-w-2xl">
          Ten services sit in three pillars below. Pick the one that matches
          what you need, or book a free discovery call if you are not sure where
          to start — we will help you narrow it down.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href={bookCta.href}
            className={cn(buttonVariants({ size: "cta" }))}
          >
            {bookCta.label}
          </Link>
          <Link
            href="/contact"
            className={cn(buttonVariants({ variant: "outline", size: "cta" }))}
          >
            Ask a question
          </Link>
        </div>
      </Section>

      {servicePillars.map((pillar, index) => (
        <Section
          key={pillar.id}
          id={pillar.id}
          variant={index % 2 === 0 ? "stone" : "light"}
        >
          <SectionHeading
            eyebrow={`Pillar ${index + 1}`}
            title={pillar.title}
            intro={pillar.description}
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pillar.services.map((service) => (
              <Card key={service.id} className="p-5">
                <ServiceIcon
                  name={service.icon}
                  className="text-teal-text size-6"
                />
                <h3 className="text-ink mt-3 text-base font-semibold">
                  {service.title}
                </h3>
                <p className="text-slate mt-2 text-sm leading-relaxed">
                  {service.description}
                </p>
                <Link
                  href={`/services/${service.slug}`}
                  className="text-ink focus-visible:outline-ink mt-4 inline-flex min-h-[44px] items-center gap-1.5 self-start rounded-md text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  Learn more
                  <span aria-hidden="true" className="text-teal-text">
                    →
                  </span>
                  <span className="sr-only"> about {service.title}</span>
                </Link>
              </Card>
            ))}
          </div>
        </Section>
      ))}

      <Section variant="dark">
        <div className="max-w-2xl">
          <h2 className="text-h2">Not sure where to start?</h2>
          <p className="text-body text-stone mt-4">
            Book a free discovery call and tell us what you are trying to do —
            we will point you to the right service. Prefer to write it down?
            Send a message on the contact page instead.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href={bookCta.href}
              className={cn(buttonVariants({ size: "cta" }))}
            >
              {bookCta.label}
            </Link>
            <Link
              href="/contact"
              className="text-paper focus-visible:outline-paper rounded-md px-2 py-3 font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Contact us →
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
