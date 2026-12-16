import { z } from "zod";

import { GENERAL_INQUIRY_ID, isServiceId } from "@/data/services";
import { todayInNairobi } from "@/lib/dates";

/**
 * Server-side validation for the contact and booking forms
 * (docs/IMPLEMENTATION.md §6). The server action is authoritative; the form
 * displays exactly the field errors the server returns (rulebook rule 4:
 * Zod on the server, always).
 *
 * Service fields validate against the central catalogue (src/data/services)
 * — the server never trusts a service name or id the browser sends.
 */

/** 7–20 chars: digits plus common separators, optional leading +. */
const PHONE_REGEX = /^\+?[0-9][0-9\s\-().]{5,19}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .email("Please enter a valid email address.")
    .max(254, "Email is too long."),
  phone: z
    .string()
    .trim()
    .regex(
      PHONE_REGEX,
      "Please enter a valid phone number (7–20 digits, + optional).",
    ),
  // Catalogue service id, or the free-text "General inquiry" choice.
  // A raw service name submitted by the browser fails this check.
  service: z
    .string()
    .trim()
    .refine(
      (value) => value === GENERAL_INQUIRY_ID || isServiceId(value),
      "Please choose a service of interest.",
    ),
  message: z
    .string()
    .trim()
    .min(10, "Please tell us a little more (at least 10 characters).")
    .max(2000, "Message must be 2000 characters or fewer."),
});

export const bookingSchema = z.object({
  serviceId: z
    .uuid("Please choose a service.")
    .refine(
      (value) => isServiceId(value),
      "Please choose one of the available services.",
    ),
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .email("Please enter a valid email address.")
    .max(254, "Email is too long."),
  phone: z
    .string()
    .trim()
    .regex(
      PHONE_REGEX,
      "Please enter a valid phone number (7–20 digits, + optional).",
    ),
  preferredDate: z
    .string()
    .regex(DATE_REGEX, "Please choose a date.")
    .refine(
      (value) => value >= todayInNairobi(),
      "Please choose today or a later date.",
    ),
  preferredTime: z
    .string()
    .regex(TIME_REGEX, "Please choose a valid time (HH:MM)."),
  message: z
    .string()
    .trim()
    .max(2000, "Notes must be 2000 characters or fewer.")
    .optional(),
});

// ---------------------------------------------------------------------------
// Spam traps (checked before Zod; see plan Phase 3 §3)
// ---------------------------------------------------------------------------

/** Minimum time between page render and submit, in milliseconds. */
export const MIN_FILL_MS = 2000;

/** Hidden field a human never sees; any value means a bot. */
export function isHoneypotTripped(formData: FormData): boolean {
  const value = formData.get("website");
  return typeof value === "string" && value.trim() !== "";
}

/**
 * Submits faster than MIN_FILL_MS after render are treated as bots.
 * A missing/forged timestamp also trips the trap. Deterrent only — the
 * per-IP rate cap in the server action is the real defence.
 */
export function isTimeTrapTripped(
  formData: FormData,
  now: number = Date.now(),
): boolean {
  const renderedAt = Number(formData.get("renderedAt"));
  if (!Number.isFinite(renderedAt) || renderedAt <= 0) return true;
  return now - renderedAt < MIN_FILL_MS;
}

// ---------------------------------------------------------------------------
// Shared form-state shape returned to useActionState
// ---------------------------------------------------------------------------

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string[]>;
};

export const initialFormState: FormState = { status: "idle" };

/** Flattens a ZodError into { field: [messages] } for accessible display. */
export function fieldErrors(error: z.ZodError): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    (result[key] ??= []).push(issue.message);
  }
  return result;
}
