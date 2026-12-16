"use client";

import { useActionState, useEffect, useRef } from "react";

import {
  FormErrorBanner,
  FormField,
  inputStyles,
} from "@/components/forms/FormField";
import { useServiceSlugParam } from "@/components/forms/useServiceSlugParam";
import { buttonVariants } from "@/components/ui/button";
import { submitContactInquiry } from "@/lib/actions/contact";
import { siteConfig } from "@/config/site";
import { contactServiceOptions, getServiceBySlug } from "@/data/services";
import { initialFormState } from "@/lib/validation/forms";
import { cn } from "cn";

/**
 * Contact inquiry form. Validation happens in the server action (Zod,
 * against the central service catalogue); this component renders exactly
 * the errors it returns. Hidden traps: `renderedAt` timestamp (min-fill-time)
 * and a honeypot field. A `?service=<slug>` param preselects the interest.
 */
export function ContactForm() {
  const [state, formAction, pending] = useActionState(
    submitContactInquiry,
    initialFormState,
  );
  const renderedAtRef = useRef<HTMLInputElement>(null);
  const serviceRef = useRef<HTMLSelectElement>(null);
  const serviceSlug = useServiceSlugParam();

  // Stamp the render time imperatively (no setState in effect, no hydration
  // mismatch); the server compares this against submit time.
  useEffect(() => {
    if (renderedAtRef.current) renderedAtRef.current.value = String(Date.now());
  }, []);

  // Prefill the service of interest from ?service=<slug> (progressive
  // enhancement — the form works fine without it).
  useEffect(() => {
    if (!serviceSlug || !serviceRef.current) return;
    const service = getServiceBySlug(serviceSlug);
    if (service) serviceRef.current.value = service.id;
  }, [serviceSlug]);

  const withService = (path: string) =>
    serviceSlug ? `${path}?service=${encodeURIComponent(serviceSlug)}` : path;

  if (state.status === "success") {
    return (
      <div
        role="status"
        data-testid="form-success"
        className="border-teal-text/40 bg-teal-text/10 rounded-lg border p-6"
      >
        <h3 className="text-ink text-lg font-semibold">Message sent</h3>
        <p className="text-body text-slate mt-2">{state.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={withService("/contact")}
            className={cn(buttonVariants({ variant: "outline", size: "cta" }))}
          >
            Send another message
          </a>
          <a
            href={withService("/book")}
            className={cn(buttonVariants({ size: "cta" }))}
          >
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
          <select
            {...control}
            ref={serviceRef}
            name="service"
            required
            className={inputStyles}
          >
            <option value="">Choose a service…</option>
            {contactServiceOptions().map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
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
