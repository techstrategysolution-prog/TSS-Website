"use client";

import { useActionState, useEffect, useRef } from "react";

import {
  FormErrorBanner,
  FormField,
  inputStyles,
} from "@/components/forms/FormField";
import { buttonVariants } from "@/components/ui/button";
import { submitContactInquiry } from "@/lib/actions/contact";
import { siteConfig } from "@/config/site";
import { initialFormState } from "@/lib/validation/forms";
import { cn } from "cn";

type ServiceOption = { name: string };

/**
 * Contact inquiry form. Validation happens in the server action (Zod);
 * this component renders exactly the errors it returns. Hidden traps:
 * `renderedAt` timestamp (min-fill-time) and a honeypot field.
 */
export function ContactForm({ services }: { services: ServiceOption[] }) {
  const [state, formAction, pending] = useActionState(
    submitContactInquiry,
    initialFormState,
  );
  const renderedAtRef = useRef<HTMLInputElement>(null);

  // Stamp the render time imperatively (no setState in effect, no hydration
  // mismatch); the server compares this against submit time.
  useEffect(() => {
    if (renderedAtRef.current) renderedAtRef.current.value = String(Date.now());
  }, []);

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="border-teal-text/40 bg-teal-text/10 rounded-lg border p-6"
      >
        <h3 className="text-ink text-lg font-semibold">Message sent</h3>
        <p className="text-body text-slate mt-2">{state.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href="/contact"
            className={cn(buttonVariants({ variant: "outline", size: "cta" }))}
          >
            Send another message
          </a>
          <a href="/book" className={cn(buttonVariants({ size: "cta" }))}>
            Book a discovery call
          </a>
        </div>
      </div>
    );
  }

  const errors = state.errors;

  return (
    <form action={formAction} noValidate className="space-y-5">
      <FormErrorBanner
        message={state.status === "error" ? state.message : undefined}
      />

      <input
        ref={renderedAtRef}
        type="hidden"
        name="renderedAt"
        defaultValue=""
      />
      {/* Honeypot — visually and semantically hidden from real users */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <FormField id="fullName" label="Full name" errors={errors?.fullName}>
        {(control) => (
          <input
            {...control}
            name="fullName"
            type="text"
            autoComplete="name"
            required
            className={inputStyles}
          />
        )}
      </FormField>

      <FormField id="email" label="Email address" errors={errors?.email}>
        {(control) => (
          <input
            {...control}
            name="email"
            type="email"
            autoComplete="email"
            required
            className={inputStyles}
          />
        )}
      </FormField>

      <FormField
        id="phone"
        label="Phone number"
        errors={errors?.phone}
        hint="Include the country code, e.g. +254…"
      >
        {(control) => (
          <input
            {...control}
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            className={inputStyles}
          />
        )}
      </FormField>

      <FormField
        id="service"
        label="Service of interest"
        errors={errors?.service}
      >
        {(control) => (
          <select {...control} name="service" required className={inputStyles}>
            <option value="">Choose a service…</option>
            {services.map((service) => (
              <option key={service.name} value={service.name}>
                {service.name}
              </option>
            ))}
            <option value="General inquiry">General inquiry</option>
          </select>
        )}
      </FormField>

      <FormField id="message" label="How can we help?" errors={errors?.message}>
        {(control) => (
          <textarea
            {...control}
            name="message"
            rows={5}
            required
            className={inputStyles}
            placeholder="Tell us about your project or question…"
          />
        )}
      </FormField>

      <button
        type="submit"
        disabled={pending}
        className={cn(buttonVariants({ size: "cta" }), "w-full sm:w-auto")}
      >
        {pending ? "Sending…" : "Send message"}
      </button>
      <p className="text-slate text-xs">
        We reply from{" "}
        <a
          className="underline underline-offset-2"
          href={`mailto:${siteConfig.contact.email}`}
        >
          {siteConfig.contact.email}
        </a>{" "}
        — prefer chat?{" "}
        <a
          className="underline underline-offset-2"
          href={siteConfig.contact.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp us
        </a>
        .
      </p>
    </form>
  );
}
