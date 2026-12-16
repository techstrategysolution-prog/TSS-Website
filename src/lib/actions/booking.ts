"use server";

import { headers } from "next/headers";

import { siteConfig } from "@/config/site";
import { getServiceById } from "@/data/services";
import { sendEmail } from "@/lib/email/resend";
import { getRequestIp, hashIp, isRateCapped } from "@/lib/security/limits";
import { createAdminClient } from "@/lib/supabase/server";
import {
  bookingSchema,
  fieldErrors,
  isHoneypotTripped,
  isTimeTrapTripped,
  type FormState,
} from "@/lib/validation/forms";

/**
 * Saves a visitor booking request (docs/IMPLEMENTATION.md §4, §6, §7).
 * No account needed; status starts as `pending`. Same mandatory order as the
 * contact action: honeypot → Zod validate → time-trap → rate-cap → SAVE →
 * best-effort email.
 */
export async function submitBookingRequest(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  // Honeypot: any fill means a bot — silent fake success, never saved.
  if (isHoneypotTripped(formData)) {
    return { status: "success", message: SUCCESS_MESSAGE };
  }

  const parsed = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      errors: fieldErrors(parsed.error),
    };
  }

  // The schema validates the id against the central catalogue; resolve the
  // canonical service (the name used for storage-side display and email).
  const catalogueService = getServiceById(parsed.data.serviceId);
  if (!catalogueService) {
    return {
      status: "error",
      message: "Please choose a valid service and try again.",
      errors: { serviceId: ["Choose one of the available services."] },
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

  // The chosen service must exist and be published (defense in depth on top
  // of the FK constraint and the client-side selection).
  const { data: service, error: serviceError } = await admin
    .from("services")
    .select("id, name")
    .eq("id", parsed.data.serviceId)
    .eq("is_published", true)
    .maybeSingle();

  if (serviceError) {
    console.error("[booking] service lookup failed:", serviceError.message);
  }
  if (!service) {
    return {
      status: "error",
      message: "Please choose a valid service and try again.",
      errors: { serviceId: ["Choose one of the available services."] },
    };
  }

  if (await isRateCapped(admin, "booking_requests", ipHash)) {
    return {
      status: "error",
      message:
        "Too many requests from your network. Please wait a while and try again.",
    };
  }

  const { error } = await admin.from("booking_requests").insert({
    service_id: parsed.data.serviceId,
    full_name: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    preferred_date: parsed.data.preferredDate,
    preferred_time: parsed.data.preferredTime,
    message: parsed.data.message?.length ? parsed.data.message : null,
    ip_hash: ipHash,
  });

  if (error) {
    console.error("[booking] insert failed:", error.message);
    return {
      status: "error",
      message:
        "We couldn't save your request. Please try again or WhatsApp us instead.",
    };
  }

  await sendEmail({
    to: siteConfig.contact.email,
    subject: "New booking request — TSS website",
    text: [
      "A new booking request arrived on the TSS website:",
      "",
      `Service: ${catalogueService.title}`,
      `Preferred: ${parsed.data.preferredDate} at ${parsed.data.preferredTime}`,
      `Name: ${parsed.data.fullName}`,
      `Email: ${parsed.data.email}`,
      `Phone: ${parsed.data.phone}`,
      "",
      "Notes:",
      parsed.data.message?.length ? parsed.data.message : "(none)",
      "",
      "Review it in the admin dashboard (Phase 4) or Supabase → Table Editor.",
    ].join("\n"),
  });

  return { status: "success", message: SUCCESS_MESSAGE };
}

const SUCCESS_MESSAGE =
  "Your booking request has been received. We'll review it and confirm by email.";
