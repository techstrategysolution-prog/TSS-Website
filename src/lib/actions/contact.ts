"use server";

import { headers } from "next/headers";

import { siteConfig } from "@/config/site";
import { contactServiceLabel } from "@/data/services";
import { sendEmail } from "@/lib/email/resend";
import { getRequestIp, hashIp, isRateCapped } from "@/lib/security/limits";
import { createAdminClient } from "@/lib/supabase/server";
import {
  contactSchema,
  fieldErrors,
  isHoneypotTripped,
  isTimeTrapTripped,
  type FormState,
} from "@/lib/validation/forms";

/**
 * Saves a /contact inquiry (docs/IMPLEMENTATION.md §3, §6, §7).
 * Order is mandatory: honeypot → Zod validate → time-trap → rate-cap → SAVE →
 * best-effort email. Email failure can never lose the submission.
 */
export async function submitContactInquiry(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  // Honeypot: any fill means a bot — silent fake success, never saved.
  if (isHoneypotTripped(formData)) {
    return { status: "success", message: SUCCESS_MESSAGE };
  }

  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      errors: fieldErrors(parsed.error),
    };
  }

  // Valid data submitted faster than MIN_FILL_MS after render = bot-like.
  // Checked after Zod so humans always receive real validation feedback.
  if (isTimeTrapTripped(formData)) {
    return { status: "success", message: SUCCESS_MESSAGE };
  }

  const requestHeaders = await headers();
  const ipHash = hashIp(await getRequestIp(requestHeaders));
  const admin = createAdminClient();

  // The schema already proved the submitted id exists in the catalogue —
  // resolve it to the canonical display name rather than storing whatever
  // the browser sent.
  const serviceName = contactServiceLabel(parsed.data.service);

  if (await isRateCapped(admin, "contact_inquiries", ipHash)) {
    return {
      status: "error",
      message:
        "Too many messages from your network. Please wait a while and try again.",
    };
  }

  const { error } = await admin.from("contact_inquiries").insert({
    full_name: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    service: serviceName,
    message: parsed.data.message,
    ip_hash: ipHash,
  });

  if (error) {
    console.error("[contact] insert failed:", error.message);
    return {
      status: "error",
      message:
        "We couldn't save your message. Please try again or WhatsApp us instead.",
    };
  }

  // Saved. Email is strictly best-effort and must never affect the outcome.
  await sendEmail({
    to: siteConfig.contact.email,
    subject: "New contact inquiry — TSS website",
    text: [
      "A new inquiry arrived on the TSS website:",
      "",
      `Name: ${parsed.data.fullName}`,
      `Email: ${parsed.data.email}`,
      `Phone: ${parsed.data.phone}`,
      `Service of interest: ${serviceName}`,
      "",
      "Message:",
      parsed.data.message,
    ].join("\n"),
  });

  return { status: "success", message: SUCCESS_MESSAGE };
}

const SUCCESS_MESSAGE =
  "Thanks — your message has been received. We'll get back to you shortly.";
