import { siteConfig } from "@/config/site";

/**
 * Optional email notifications (docs/IMPLEMENTATION.md §7) via Resend's REST
 * API — deliberately zero dependencies (Phase 3 plan, question 3).
 *
 * Contract: this NEVER throws. The database record is always saved first;
 * a missing key, a network failure or a Resend rejection is logged and the
 * submission still succeeds.
 */

type SendEmailArgs = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export async function sendEmail(args: SendEmailArgs): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info("[email] RESEND_API_KEY not configured — skipping send");
    return false;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        // Sending from the business address; requires a verified domain in
        // Resend before it will deliver (noted in docs/checkpoint.md).
        from: `${siteConfig.fullName} <${siteConfig.contact.email}>`,
        to: [args.to],
        subject: args.subject,
        text: args.text,
        ...(args.html ? { html: args.html } : {}),
      }),
    });

    if (!response.ok) {
      console.error(
        "[email] Resend rejected the send:",
        response.status,
        await response.text(),
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] send failed:", error);
    return false;
  }
}
