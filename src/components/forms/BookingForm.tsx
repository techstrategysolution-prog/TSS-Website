"use client";

import { useActionState, useEffect, useRef } from "react";

import {
  FormErrorBanner,
  FormField,
  inputStyles,
} from "@/components/forms/FormField";
import { buttonVariants } from "@/components/ui/button";
import { submitBookingRequest } from "@/lib/actions/booking";
import { todayInNairobi } from "@/lib/dates";
import { siteConfig } from "@/config/site";
import { initialFormState } from "@/lib/validation/forms";
import { cn } from "cn";

type BookableService = {
  id: string;
  name: string;
  summary: string | null;
};

/**
 * Native booking-request form (no external booking platform).
 * Flow: pick a service → preferred date/time → contact details → notes.
 * Validation and persistence happen in the server action; status starts
 * as `pending` and is confirmed by an admin in Phase 4.
 */
export function BookingForm({ services }: { services: BookableService[] }) {
  const [state, formAction, pending] = useActionState(
    submitBookingRequest,
    initialFormState,
  );
  const renderedAtRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  // Stamp the render time imperatively (no setState in effect, no hydration
  // mismatch); the server compares this against submit time. The date min is
  // also set here — `new Date()` must not run during prerender.
  useEffect(() => {
    if (renderedAtRef.current) renderedAtRef.current.value = String(Date.now());
    if (dateRef.current) dateRef.current.min = todayInNairobi();
  }, []);

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="border-teal-text/40 bg-teal-text/10 rounded-lg border p-6"
      >
        <h3 className="text-ink text-lg font-semibold">Request received</h3>
        <p className="text-body text-slate mt-2">{state.message}</p>
        <p className="text-slate mt-2 text-sm">
          Nothing is confirmed yet — we&apos;ll email you once your preferred
          slot is reviewed.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href="/book"
            className={cn(buttonVariants({ variant: "outline", size: "cta" }))}
          >
            Send another request
          </a>
          <a href="/contact" className={cn(buttonVariants({ size: "cta" }))}>
            Ask a question instead
          </a>
        </div>
      </div>
    );
  }

  const errors = state.errors;

  return (
    <form action={formAction} noValidate className="space-y-6">
      <FormErrorBanner
        message={state.status === "error" ? state.message : undefined}
      />

      <input
        ref={renderedAtRef}
        type="hidden"
        name="renderedAt"
        defaultValue=""
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="booking-website">Leave this field empty</label>
        <input
          id="booking-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Service picker */}
      <fieldset>
        <legend className="text-ink text-sm font-semibold">
          Choose a service{" "}
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        </legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {services.map((service) => (
            <label
              key={service.id}
              className="border-stone bg-paper hover:border-ink has-checked:border-ink has-checked:ring-ink/30 flex cursor-pointer gap-3 rounded-lg border p-4 has-checked:ring-2"
            >
              <input
                type="radio"
                name="serviceId"
                value={service.id}
                required
                className="accent-ink mt-1 size-4 shrink-0"
              />
              <span>
                <span className="text-ink block text-sm font-semibold">
                  {service.name}
                </span>
                {service.summary && (
                  <span className="text-slate mt-1 block text-sm">
                    {service.summary}
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
        {errors?.serviceId && (
          <p
            id="serviceId-error"
            role="alert"
            className="text-destructive mt-2 text-sm font-medium"
          >
            {errors.serviceId[0]}
          </p>
        )}
      </fieldset>

      {/* Preferred slot */}
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="preferredDate"
          label="Preferred date"
          errors={errors?.preferredDate}
        >
          {(control) => (
            <input
              {...control}
              ref={dateRef}
              name="preferredDate"
              type="date"
              required
              className={inputStyles}
            />
          )}
        </FormField>
        <FormField
          id="preferredTime"
          label="Preferred time"
          errors={errors?.preferredTime}
        >
          {(control) => (
            <input
              {...control}
              name="preferredTime"
              type="time"
              required
              className={inputStyles}
            />
          )}
        </FormField>
      </div>

      {/* Contact details */}
      <div className="grid gap-5 sm:grid-cols-2">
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
      </div>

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
        id="message"
        label="Project details or notes"
        errors={errors?.message}
        required={false}
        hint="Anything we should know before the call — goals, timeline, constraints."
      >
        {(control) => (
          <textarea
            {...control}
            name="message"
            rows={4}
            className={inputStyles}
            placeholder="Optional, but helpful…"
          />
        )}
      </FormField>

      <button
        type="submit"
        disabled={pending}
        className={cn(buttonVariants({ size: "cta" }), "w-full sm:w-auto")}
      >
        {pending ? "Sending request…" : "Submit booking request"}
      </button>
      <p className="text-slate text-xs">
        A request is not a confirmation — we&apos;ll reply to {""}
        <span className="font-medium">{siteConfig.contact.email}</span> or
        WhatsApp at {siteConfig.contact.whatsapp}.
      </p>
    </form>
  );
}
