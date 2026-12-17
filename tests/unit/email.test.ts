import { afterEach, describe, expect, it, vi } from "vitest";

import { siteConfig } from "@/config/site";
import { sendEmail } from "@/lib/email/resend";

/**
 * Phase 5: notification failure handling (docs/IMPLEMENTATION.md §7).
 * `sendEmail` is optional infrastructure: it must never throw, and every
 * failure path returns false and logs so the save-first actions still succeed.
 */

const originalKey = process.env.RESEND_API_KEY;

function restoreKey() {
  if (originalKey === undefined) {
    delete process.env.RESEND_API_KEY;
  } else {
    process.env.RESEND_API_KEY = originalKey;
  }
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  restoreKey();
});

const message = {
  to: "visitor@example.com",
  subject: "Booking approved",
  text: "Your booking was approved.",
};

describe("sendEmail", () => {
  it("no-ops without RESEND_API_KEY, logs and returns false without calling fetch", async () => {
    delete process.env.RESEND_API_KEY;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(sendEmail(message)).resolves.toBe(false);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(infoSpy).toHaveBeenCalledWith(
      "[email] RESEND_API_KEY not configured — skipping send",
    );
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("posts the message to Resend with the key, sender and optional HTML", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "email_123" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const ok = await sendEmail({
      ...message,
      html: "<p>Your booking was approved.</p>",
    });

    expect(ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({
      Authorization: "Bearer re_test_key",
      "Content-Type": "application/json",
    });
    expect(JSON.parse(init.body as string)).toEqual({
      from: `${siteConfig.fullName} <${siteConfig.contact.email}>`,
      to: ["visitor@example.com"],
      subject: "Booking approved",
      text: "Your booking was approved.",
      html: "<p>Your booking was approved.</p>",
    });
  });

  it("omits the html field when no HTML body is supplied", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await sendEmail(message);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string) as Record<string, unknown>;
    expect("html" in body).toBe(false);
  });

  it("logs a non-200 Resend response and returns false without throwing", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response("Domain not verified", { status: 422 }));
    vi.stubGlobal("fetch", fetchMock);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(sendEmail(message)).resolves.toBe(false);

    expect(errorSpy).toHaveBeenCalledWith(
      "[email] Resend rejected the send:",
      422,
      "Domain not verified",
    );
  });

  it("logs a network failure and returns false without throwing", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    const networkError = new Error("getaddrinfo ENOTFOUND api.resend.com");
    const fetchMock = vi.fn().mockRejectedValue(networkError);
    vi.stubGlobal("fetch", fetchMock);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(sendEmail(message)).resolves.toBe(false);

    expect(errorSpy).toHaveBeenCalledWith("[email] send failed:", networkError);
  });
});
