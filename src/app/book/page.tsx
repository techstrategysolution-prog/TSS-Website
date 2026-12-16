import type { Metadata } from "next";

import { BookingForm } from "@/components/forms/BookingForm";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/config/site";
import { getPublishedServices } from "@/lib/services";

export const metadata: Metadata = {
  title: "Book a Discovery Call",
  description: `Request a free discovery call with ${siteConfig.fullName} — choose a service, preferred date and time. No account needed.`,
};

export default async function BookPage() {
  const { services, failed } = await getPublishedServices();

  return (
    <Section>
      <SectionHeading
        eyebrow="Booking"
        title="Book a free discovery call"
        intro="Pick a service, tell us your preferred date and time, and we'll confirm by email. Submitting a request takes under a minute — no account needed."
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          {failed ? (
            <Card className="border-destructive/40">
              <h2 className="text-ink text-base font-semibold">
                Services are unavailable right now
              </h2>
              <p className="text-slate mt-2 text-sm">
                We couldn&apos;t load the service list. Please WhatsApp us or
                send a message on the contact page instead.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={siteConfig.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-primary text-primary-foreground inline-flex min-h-[44px] items-center justify-center rounded-lg px-6 text-base font-semibold"
                >
                  WhatsApp us
                </a>
                <a
                  href="/contact"
                  className="border-border text-ink inline-flex min-h-[44px] items-center justify-center rounded-lg border px-6 text-base font-semibold"
                >
                  Contact page
                </a>
              </div>
            </Card>
          ) : services.length === 0 ? (
            <Card>
              <h2 className="text-ink text-base font-semibold">
                No services published yet
              </h2>
              <p className="text-slate mt-2 text-sm">
                The service list is being set up. Please check back shortly, or
                WhatsApp us in the meantime.
              </p>
            </Card>
          ) : (
            <BookingForm services={services} />
          )}
        </div>

        <aside>
          <Card className="bg-stone">
            <h2 className="text-ink text-base font-semibold">How it works</h2>
            <ol className="text-slate mt-3 space-y-3 text-sm">
              <li>
                <span className="text-ink font-semibold">1.</span> Choose your
                service and preferred slot.
              </li>
              <li>
                <span className="text-ink font-semibold">2.</span> We review the
                request — status starts as{" "}
                <span className="font-medium">pending</span>.
              </li>
              <li>
                <span className="text-ink font-semibold">3.</span> You get an
                email confirming the date and time.
              </li>
            </ol>
            <p className="text-slate mt-4 text-xs">
              Prefer to talk now? WhatsApp {siteConfig.contact.whatsapp}.
            </p>
          </Card>
        </aside>
      </div>
    </Section>
  );
}
