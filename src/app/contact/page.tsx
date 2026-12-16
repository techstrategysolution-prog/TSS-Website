import type { Metadata } from "next";

import { ContactForm } from "@/components/forms/ContactForm";
import { ServiceLink } from "@/components/forms/ServiceLink";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${siteConfig.fullName} — WhatsApp, email or the inquiry form. Based in ${siteConfig.contact.location}.`,
};

export default function ContactPage() {
  const { contact } = siteConfig;

  return (
    <Section>
      <SectionHeading
        eyebrow="Contact"
        title="Talk to Tech Strategy Solution"
        intro="Ask a question, tell us about a project, or request a callback. General inquiries and appointment requests are separate — bookings go through the booking page."
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <ContactForm />
        </div>

        <aside className="space-y-4">
          <Card>
            <h2 className="text-ink text-base font-semibold">
              Reach us directly
            </h2>
            <ul className="mt-4 space-y-4 text-sm">
              <li>
                <Badge>WhatsApp</Badge>
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink mt-1 block font-medium underline underline-offset-4"
                >
                  {contact.whatsapp}
                </a>
              </li>
              <li>
                <Badge>Email</Badge>
                <a
                  href={`mailto:${contact.email}`}
                  className="text-ink mt-1 block font-medium underline underline-offset-4"
                >
                  {contact.email}
                </a>
              </li>
              <li>
                <Badge>Location</Badge>
                <p className="text-ink mt-1 font-medium">{contact.location}</p>
              </li>
            </ul>
          </Card>

          <Card className="bg-stone">
            <h2 className="text-ink text-base font-semibold">Ready to book?</h2>
            <p className="text-slate mt-2 text-sm">
              Prefer a specific service and time slot? Use the booking request
              page.
            </p>
            {/* ServiceLink keeps any ?service= param when hopping to /book */}
            <ServiceLink
              href="/book"
              className="bg-primary text-primary-foreground mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg px-6 text-base font-semibold"
            >
              Book a free discovery call
            </ServiceLink>
          </Card>
        </aside>
      </div>
    </Section>
  );
}
