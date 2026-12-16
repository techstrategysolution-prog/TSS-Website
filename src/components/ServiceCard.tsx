import Link from "next/link";

import { ServiceIcon } from "@/components/ServiceIcon";
import { Card } from "@/components/ui/Card";
import type { Service } from "@/data/services";

/**
 * One service card, used on the homepage and /services. The heading level
 * adapts to the page outline (h4 under the homepage's pillar h3s, h3 under
 * the /services pillar h2s).
 */
export function ServiceCard({
  service,
  titleAs: Title = "h4",
}: {
  service: Service;
  titleAs?: "h3" | "h4";
}) {
  return (
    <Card className="flex h-full flex-col p-5">
      <ServiceIcon name={service.icon} className="text-teal-text size-6" />
      <Title className="text-ink mt-3 text-base font-semibold">
        {service.title}
      </Title>
      <p className="text-slate mt-2 flex-1 text-sm leading-relaxed">
        {service.description}
      </p>
      <Link
        href={`/services/${service.slug}`}
        className="text-ink focus-visible:outline-ink mt-4 inline-flex items-center gap-1.5 self-start rounded-md text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Explore service
        <span aria-hidden="true" className="text-teal-text">
          →
        </span>
        <span className="sr-only"> {service.title}</span>
      </Link>
    </Card>
  );
}
