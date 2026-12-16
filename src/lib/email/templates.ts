import { siteConfig } from "@/config/site";

/**
 * Visitor booking status emails (approved / rescheduled / rejected).
 * Plain text plus a minimal accessible HTML version — no external assets.
 */

export type BookingStatusEmailInput = {
  fullName: string;
  serviceName: string;
  status: "pending" | "approved" | "rescheduled" | "rejected";
  preferredDate: string;
  preferredTime: string;
  confirmedDate: string | null;
  confirmedTime: string | null;
  adminNotes: string | null;
};

export type EmailTemplate = {
  subject: string;
  text: string;
  html: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderHtml(
  heading: string,
  paragraphs: string[],
  signOff: string,
): string {
  const body = paragraphs
    .filter((p) => p.length > 0)
    .map((p) => `<p style="margin:0 0 12px">${escapeHtml(p)}</p>`)
    .join("");
  return [
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#082B52">',
    `<p style="margin:0 0 16px">${escapeHtml(heading)}</p>`,
    body,
    `<p style="margin:20px 0 0">${escapeHtml(signOff)}</p>`,
    "</div>",
  ].join("");
}

/**
 * Build the visitor email for a booking status change.
 * Returns `null` for `pending` (no visitor email is sent for that state).
 */
export function buildBookingStatusEmail(
  input: BookingStatusEmailInput,
): EmailTemplate | null {
  const name = input.fullName || "there";
  const signOff = `— ${siteConfig.fullName}`;
  const preferred = `${input.preferredDate} at ${input.preferredTime}`;

  switch (input.status) {
    case "approved": {
      const confirmed = `${input.confirmedDate} at ${input.confirmedTime}`;
      const subject = "Your TSS booking request has been approved";
      const paragraphs = [
        `Your booking request for "${input.serviceName}" has been approved.`,
        `Confirmed date and time: ${confirmed}.`,
        "We look forward to working with you.",
      ];
      return {
        subject,
        text: [`Hello ${name},`, "", ...paragraphs, "", signOff].join("\n"),
        html: renderHtml(`Hello ${name},`, paragraphs, signOff),
      };
    }
    case "rescheduled": {
      const confirmed = `${input.confirmedDate} at ${input.confirmedTime}`;
      const subject = "Your TSS booking has been rescheduled";
      const paragraphs = [
        `Your booking for "${input.serviceName}" has been rescheduled.`,
        `Original request: ${preferred}.`,
        `New confirmed date and time: ${confirmed}.`,
        input.adminNotes
          ? `Note from our team: ${input.adminNotes}`
          : "Please reply to this email if the new time does not work for you.",
      ];
      return {
        subject,
        text: [`Hello ${name},`, "", ...paragraphs, "", signOff].join("\n"),
        html: renderHtml(`Hello ${name},`, paragraphs, signOff),
      };
    }
    case "rejected": {
      const subject = "Your TSS booking request could not be accommodated";
      const paragraphs = [
        `We cannot accommodate your booking request for "${input.serviceName}" at the requested time (${preferred}).`,
        input.adminNotes
          ? `Reason: ${input.adminNotes}`
          : "Please submit a new request with a different date or time, or contact us to discuss alternatives.",
        "You can send a new request at any time.",
      ];
      return {
        subject,
        text: [`Hello ${name},`, "", ...paragraphs, "", signOff].join("\n"),
        html: renderHtml(`Hello ${name},`, paragraphs, signOff),
      };
    }
    default:
      return null;
  }
}
