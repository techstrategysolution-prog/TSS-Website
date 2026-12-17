import { beforeEach, describe, expect, it, vi } from "vitest";

import { siteConfig } from "@/config/site";
import {
  allServices,
  contactServiceLabel,
  GENERAL_INQUIRY_ID,
} from "@/data/services";
import { initialFormState } from "@/lib/validation/forms";

/**
 * Phase 5: save-first / send-second contract for the public form actions.
 * `sendEmail` is mocked; the database client is replaced with a thin fake that
 * records writes in order. A failed notification must never lose a saved
 * contact inquiry or booking request.
 */

const mocks = vi.hoisted(() => {
  const state = {
    events: [] as string[],
    inserts: [] as Array<{ table: string; payload: Record<string, unknown> }>,
    emails: [] as Array<{ to: string; subject: string; text: string }>,
    emailResult: false,
    insertError: null as { message: string } | null,
    service: null as { id: string; name: string } | null,
    serviceError: null as { message: string } | null,
    rateCapped: false,
  };

  function builder(table: string) {
    let mode: "select" | "insert" = "select";
    let payload: unknown;
    const b = {
      select() {
        return b;
      },
      insert(value: unknown) {
        mode = "insert";
        payload = value;
        return b;
      },
      eq() {
        return b;
      },
      maybeSingle() {
        return b;
      },
      then(
        resolve: (value: unknown) => void,
        reject: (reason?: unknown) => void,
      ) {
        if (mode === "insert") {
          state.events.push("insert");
          state.inserts.push({
            table,
            payload: payload as Record<string, unknown>,
          });
          Promise.resolve({ data: null, error: state.insertError }).then(
            resolve,
            reject,
          );
          return;
        }
        state.events.push(`lookup:${table}`);
        Promise.resolve({
          data: state.service,
          error: state.serviceError,
        }).then(resolve, reject);
      },
    };
    return b;
  }

  return {
    state,
    headers: async () =>
      new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }),
    createAdminClient: () => ({
      from: (table: string) => builder(table),
    }),
    sendEmail: async (args: { to: string; subject: string; text: string }) => {
      state.events.push("email");
      state.emails.push(args);
      return state.emailResult;
    },
    hashIp: (ip: string) => `hashed:${ip}`,
    getRequestIp: async (headers: Headers) =>
      headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown",
    isRateCapped: async (_admin: unknown, table: string) => {
      state.events.push(`rate-cap:${table}`);
      return state.rateCapped;
    },
  };
});

vi.mock("next/headers", () => ({ headers: mocks.headers }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: mocks.createAdminClient,
}));
vi.mock("@/lib/email/resend", () => ({ sendEmail: mocks.sendEmail }));
vi.mock("@/lib/security/limits", () => ({
  hashIp: mocks.hashIp,
  getRequestIp: mocks.getRequestIp,
  isRateCapped: mocks.isRateCapped,
}));

const { submitContactInquiry } = await import("@/lib/actions/contact");
const { submitBookingRequest } = await import("@/lib/actions/booking");

const FIRST_SERVICE = allServices[0]!;
const IP_HASH = "hashed:203.0.113.7";

function makeForm(entries: Record<string, string>): FormData {
  const form = new FormData();
  form.set("renderedAt", String(Date.now() - 5_000));
  for (const [key, value] of Object.entries(entries)) form.set(key, value);
  return form;
}

function contactForm(overrides: Record<string, string> = {}): FormData {
  return makeForm({
    fullName: "[E2E TEST] Unit Contact",
    email: "unit-contact@example.com",
    phone: "+254712345678",
    service: FIRST_SERVICE.id,
    message: "We would like help with our website project.",
    ...overrides,
  });
}

function bookingForm(overrides: Record<string, string> = {}): FormData {
  return makeForm({
    serviceId: FIRST_SERVICE.id,
    fullName: "[E2E TEST] Unit Booking",
    email: "unit-booking@example.com",
    phone: "+254712345678",
    preferredDate: "2030-01-01",
    preferredTime: "10:00",
    message: "Notes about the project.",
    ...overrides,
  });
}

beforeEach(() => {
  mocks.state.events = [];
  mocks.state.inserts = [];
  mocks.state.emails = [];
  mocks.state.emailResult = false;
  mocks.state.insertError = null;
  mocks.state.service = { id: FIRST_SERVICE.id, name: FIRST_SERVICE.title };
  mocks.state.serviceError = null;
  mocks.state.rateCapped = false;
});

describe("contact action", () => {
  it("saves the inquiry and succeeds even when the notification email fails", async () => {
    mocks.state.emailResult = false;

    const result = await submitContactInquiry(initialFormState, contactForm());

    expect(result.status).toBe("success");
    expect(result.message).toMatch(/message has been received/i);
    expect(mocks.state.inserts).toHaveLength(1);
    expect(mocks.state.inserts[0]).toMatchObject({
      table: "contact_inquiries",
      payload: {
        full_name: "[E2E TEST] Unit Contact",
        email: "unit-contact@example.com",
        phone: "+254712345678",
        service: contactServiceLabel(FIRST_SERVICE.id),
        message: "We would like help with our website project.",
        ip_hash: IP_HASH,
      },
    });
    // Save-first: the insert completes before the email is attempted.
    expect(mocks.state.events).toEqual([
      "rate-cap:contact_inquiries",
      "insert",
      "email",
    ]);
    expect(mocks.state.emails[0]).toMatchObject({
      to: siteConfig.contact.email,
      subject: "New contact inquiry — TSS website",
    });
    expect(mocks.state.emails[0]?.text).toContain(
      "We would like help with our website project.",
    );
  });

  it("maps a general-inquiry selection to its canonical label", async () => {
    await submitContactInquiry(
      initialFormState,
      contactForm({ service: GENERAL_INQUIRY_ID }),
    );

    expect(mocks.state.inserts[0]?.payload.service).toBe(
      contactServiceLabel(GENERAL_INQUIRY_ID),
    );
  });

  it("still succeeds and sends when email succeeds", async () => {
    mocks.state.emailResult = true;

    const result = await submitContactInquiry(initialFormState, contactForm());

    expect(result.status).toBe("success");
    expect(mocks.state.emails).toHaveLength(1);
  });

  it("returns an error and skips email when the database insert fails", async () => {
    mocks.state.insertError = { message: "connection reset" };
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await submitContactInquiry(initialFormState, contactForm());

    expect(result.status).toBe("error");
    expect(result.message).toMatch(/couldn't save/i);
    expect(mocks.state.emails).toHaveLength(0);
    expect(mocks.state.events).toEqual([
      "rate-cap:contact_inquiries",
      "insert",
    ]);
    expect(errorSpy).toHaveBeenCalledWith(
      "[contact] insert failed:",
      "connection reset",
    );
  });

  it("stops at the rate cap without saving or emailing", async () => {
    mocks.state.rateCapped = true;

    const result = await submitContactInquiry(initialFormState, contactForm());

    expect(result.status).toBe("error");
    expect(result.message).toMatch(/too many messages/i);
    expect(mocks.state.inserts).toHaveLength(0);
    expect(mocks.state.emails).toHaveLength(0);
  });

  it("silently accepts honeypot and too-fast submissions without saving", async () => {
    const honeypot = await submitContactInquiry(
      initialFormState,
      contactForm({ website: "http://spam.example" }),
    );
    expect(honeypot.status).toBe("success");

    const tooFast = new FormData();
    tooFast.set("renderedAt", String(Date.now()));
    for (const [key, value] of contactForm().entries()) {
      if (key !== "renderedAt") tooFast.set(key, value);
    }
    const fast = await submitContactInquiry(initialFormState, tooFast);
    expect(fast.status).toBe("success");

    expect(mocks.state.events).toHaveLength(0);
  });

  it("returns field errors for invalid input without touching the database", async () => {
    const result = await submitContactInquiry(
      initialFormState,
      contactForm({ email: "not-an-email", message: "short" }),
    );

    expect(result.status).toBe("error");
    expect(result.errors?.email?.[0]).toMatch(/valid email/i);
    expect(result.errors?.message?.[0]).toMatch(/at least 10/i);
    expect(mocks.state.events).toHaveLength(0);
  });
});

describe("booking action", () => {
  it("saves the booking and succeeds even when the notification email fails", async () => {
    mocks.state.emailResult = false;

    const result = await submitBookingRequest(initialFormState, bookingForm());

    expect(result.status).toBe("success");
    expect(result.message).toMatch(/booking request has been received/i);
    expect(mocks.state.inserts).toHaveLength(1);
    expect(mocks.state.inserts[0]).toEqual({
      table: "booking_requests",
      payload: {
        service_id: FIRST_SERVICE.id,
        full_name: "[E2E TEST] Unit Booking",
        email: "unit-booking@example.com",
        phone: "+254712345678",
        preferred_date: "2030-01-01",
        preferred_time: "10:00",
        message: "Notes about the project.",
        ip_hash: IP_HASH,
      },
    });
    // Order: service lookup → rate cap → SAVE → best-effort email.
    expect(mocks.state.events).toEqual([
      "lookup:services",
      "rate-cap:booking_requests",
      "insert",
      "email",
    ]);
    expect(mocks.state.emails[0]).toMatchObject({
      to: siteConfig.contact.email,
      subject: "New booking request — TSS website",
    });
    expect(mocks.state.emails[0]?.text).toContain(
      `Service: ${FIRST_SERVICE.title}`,
    );
    expect(mocks.state.emails[0]?.text).toContain(
      "Review it in the admin dashboard",
    );
    expect(mocks.state.emails[0]?.text).not.toContain("(Phase 4)");
  });

  it("stores null for an empty message and marks it in the email", async () => {
    await submitBookingRequest(initialFormState, bookingForm({ message: "" }));

    expect(mocks.state.inserts[0]?.payload.message).toBeNull();
    expect(mocks.state.emails[0]?.text).toContain("(none)");
  });

  it("still succeeds when email succeeds", async () => {
    mocks.state.emailResult = true;

    const result = await submitBookingRequest(initialFormState, bookingForm());

    expect(result.status).toBe("success");
    expect(mocks.state.emails).toHaveLength(1);
  });

  it("rejects a service that does not exist in the published services table", async () => {
    mocks.state.service = null;

    const result = await submitBookingRequest(initialFormState, bookingForm());

    expect(result.status).toBe("error");
    expect(result.errors?.serviceId?.[0]).toMatch(/available services/i);
    expect(mocks.state.events).toEqual(["lookup:services"]);
    expect(mocks.state.emails).toHaveLength(0);
  });

  it("returns an error and skips email when the database insert fails", async () => {
    mocks.state.insertError = { message: "permission denied" };
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await submitBookingRequest(initialFormState, bookingForm());

    expect(result.status).toBe("error");
    expect(result.message).toMatch(/couldn't save/i);
    expect(mocks.state.emails).toHaveLength(0);
    expect(mocks.state.events).toEqual([
      "lookup:services",
      "rate-cap:booking_requests",
      "insert",
    ]);
    expect(errorSpy).toHaveBeenCalledWith(
      "[booking] insert failed:",
      "permission denied",
    );
  });

  it("stops at the rate cap without saving or emailing", async () => {
    mocks.state.rateCapped = true;

    const result = await submitBookingRequest(initialFormState, bookingForm());

    expect(result.status).toBe("error");
    expect(result.message).toMatch(/too many requests/i);
    expect(mocks.state.inserts).toHaveLength(0);
    expect(mocks.state.emails).toHaveLength(0);
  });

  it("returns field errors for an unknown service id without touching the database", async () => {
    const result = await submitBookingRequest(
      initialFormState,
      bookingForm({ serviceId: "not-a-service" }),
    );

    expect(result.status).toBe("error");
    expect(result.errors?.serviceId?.[0]).toMatch(/choose/i);
    expect(mocks.state.events).toHaveLength(0);
  });
});
