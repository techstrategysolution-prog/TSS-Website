import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { bookCta } from "@/components/layout/nav";
import { buttonVariants } from "@/components/ui/button";
import { Section } from "@/components/ui/Section";
import {
  servicePillars,
  getServiceBySlug,
  getPillarByService,
} from "@/data/services";
import { cn } from "cn";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return servicePillars.flatMap((pillar) =>
    pillar.services.map((service) => ({ slug: service.slug })),
  );
}

/**
 * This route is entirely URL data (every visible element derives from
 * `params`) and is fully prerendered per slug via generateStaticParams, so
 * there is no URL-independent App Shell for links to share. Opting the
 * segment out of instant-navigation shell validation per the Next 16 docs
 * (route-segment-config/instant) — production navigation still serves the
 * prerendered HTML, so it is instant regardless.
 */
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return { title: "Service not found" };
  return {
    title: service.title,
    description: service.description,
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const pillar = getPillarByService(service);

  // Accurate, minimal structured data: no prices, ratings or claims the
  // business has not established.
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.description,
    provider: {
      "@type": "Organization",
      name: "Tech Strategy Solution",
    },
  });

  return (
    <Section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <nav aria-label="Breadcrumb" className="text-slate text-sm">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link
              href="/"
              className="hover:text-ink focus-visible:outline-ink rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href="/services"
              className="hover:text-ink focus-visible:outline-ink rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Services
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <span aria-current="page" className="text-ink font-medium">
              {service.title}
            </span>
          </li>
        </ol>
      </nav>

      <p className="text-teal-text mt-8 text-sm font-semibold tracking-widest uppercase">
        <Link
          href={`/services#${pillar.id}`}
          className="focus-visible:outline-ink rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {pillar.title}
        </Link>
      </p>
      <p className="text-slate mt-2 max-w-2xl text-sm">{pillar.description}</p>
      <h1 className="text-h1 mt-5 max-w-3xl">{service.title}</h1>
      <p className="text-body text-slate mt-5 max-w-2xl">
        {service.description}
      </p>

      {service.offerings && (
        <div className="mt-10 max-w-2xl">
          <h2 className="text-h2">What this includes</h2>
          <ul className="text-slate mt-4 list-disc space-y-2.5 pl-5 text-base">
            {service.offerings.map((offering) => (
              <li key={offering}>{offering}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-stone bg-stone mt-12 max-w-2xl rounded-lg border p-6">
        <h2 className="text-ink text-lg font-semibold">
          Talk to us about {service.title}
        </h2>
        <p className="text-slate mt-2 text-sm">
          Send a booking request with this service preselected, or ask a
          question first if you would rather talk it through.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`${bookCta.href}?service=${service.slug}`}
            className={cn(buttonVariants({ size: "cta" }))}
          >
            {bookCta.label}
          </Link>
          <Link
            href={`/contact?service=${service.slug}`}
            className={cn(buttonVariants({ variant: "outline", size: "cta" }))}
          >
            Ask a question
          </Link>
        </div>
      </div>

      <p className="mt-8">
        <Link
          href="/services"
          className="text-ink focus-visible:outline-ink rounded-md font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          ← All services
        </Link>
      </p>
    </Section>
  );
}
