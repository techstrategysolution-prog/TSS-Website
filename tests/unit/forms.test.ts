import { describe, expect, it } from "vitest";

import { allServices, GENERAL_INQUIRY_ID } from "@/data/services";
import { todayInNairobi } from "@/lib/dates";
import {
  bookingSchema,
  contactSchema,
  fieldErrors,
  isHoneypotTripped,
  isTimeTrapTripped,
  MIN_FILL_MS,
} from "@/lib/validation/forms";
import { z } from "zod";

const validContact = {
  fullName: "Jane Wanjiku",
  email: "jane@example.com",
  phone: "+254712345678",
  service: GENERAL_INQUIRY_ID,
  message: "We would like help with our website project.",
};

const validBooking = {
  serviceId: allServices[0]!.id,
  fullName: "Jane Wanjiku",
  email: "jane@example.com",
  phone: "+254712345678",
  preferredDate: "2030-01-01",
  preferredTime: "10:00",
  message: "Notes about the project.",
};

describe("contactSchema", () => {
  it("accepts a valid submission", () => {
    expect(contactSchema.safeParse(validContact).success).toBe(true);
  });

  it("rejects a missing or too-short name", () => {
    const result = contactSchema.safeParse({ ...validContact, fullName: "J" });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = contactSchema.safeParse({
      ...validContact,
      email: "not-an-email",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a message under 10 characters", () => {
    const result = contactSchema.safeParse({ ...validContact, message: "hi" });
    expect(result.success).toBe(false);
  });

  it.each(["abc", "123", "+25471abc45678"])(
    "rejects malformed phone %s",
    (phone) => {
      expect(contactSchema.safeParse({ ...validContact, phone }).success).toBe(
        false,
      );
    },
  );

  it.each(["0712345678", "+254 712 345 678", "254712345678"])(
    "accepts phone %s",
    (phone) => {
      expect(contactSchema.safeParse({ ...validContact, phone }).success).toBe(
        true,
      );
    },
  );

  it("ignores extra fields (honeypot/renderedAt never reach the DB)", () => {
    const result = contactSchema.safeParse({
      ...validContact,
      website: "spam",
      renderedAt: "123",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).not.toHaveProperty("website");
  });

  it("accepts every catalogue service id plus General inquiry", () => {
    for (const id of [...allServices.map((s) => s.id), GENERAL_INQUIRY_ID]) {
      expect(
        contactSchema.safeParse({ ...validContact, service: id }).success,
      ).toBe(true);
    }
  });

  it("rejects a raw service name from the browser", () => {
    // The server must not trust a name — only catalogue ids are accepted.
    const result = contactSchema.safeParse({
      ...validContact,
      service: "Web Design & Development",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an unknown service id", () => {
    const result = contactSchema.safeParse({
      ...validContact,
      service: "00000000-0000-4000-8000-000000000001",
    });
    expect(result.success).toBe(false);
  });
});

describe("bookingSchema", () => {
  it("accepts a valid request", () => {
    expect(bookingSchema.safeParse(validBooking).success).toBe(true);
  });

  it("accepts a request without notes", () => {
    const { serviceId, fullName, email, phone, preferredDate, preferredTime } =
      validBooking;
    expect(
      bookingSchema.safeParse({
        serviceId,
        fullName,
        email,
        phone,
        preferredDate,
        preferredTime,
      }).success,
    ).toBe(true);
  });

  it("rejects a past date", () => {
    const result = bookingSchema.safeParse({
      ...validBooking,
      preferredDate: "2020-01-01",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid time", () => {
    const result = bookingSchema.safeParse({
      ...validBooking,
      preferredTime: "25:99",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a non-uuid service id", () => {
    const result = bookingSchema.safeParse({
      ...validBooking,
      serviceId: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("accepts all ten catalogue service ids", () => {
    for (const service of allServices) {
      expect(
        bookingSchema.safeParse({ ...validBooking, serviceId: service.id })
          .success,
      ).toBe(true);
    }
  });

  it("rejects a well-formed uuid that is not in the catalogue", () => {
    const result = bookingSchema.safeParse({
      ...validBooking,
      serviceId: "00000000-0000-4000-8000-000000000001",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/available services/i);
    }
  });
});

describe("spam traps", () => {
  it("honeypot trips only when filled", () => {
    expect(isHoneypotTripped(new FormData())).toBe(false);
    const filled = new FormData();
    filled.set("website", "http://spam.example");
    expect(isHoneypotTripped(filled)).toBe(true);
  });

  it("time trap trips when the timestamp is missing", () => {
    expect(isTimeTrapTripped(new FormData(), 1_000_000)).toBe(true);
  });

  it("time trap trips for submits faster than MIN_FILL_MS", () => {
    const formData = new FormData();
    formData.set("renderedAt", "10000");
    expect(isTimeTrapTripped(formData, 10_000 + MIN_FILL_MS - 1)).toBe(true);
    expect(isTimeTrapTripped(formData, 10_000 + MIN_FILL_MS)).toBe(false);
  });
});

describe("fieldErrors", () => {
  it("flattens Zod issues by top-level field", () => {
    const result = contactSchema.safeParse({
      ...validContact,
      email: "bad",
      message: "hi",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = fieldErrors(result.error as z.ZodError);
      expect(errors.email?.[0]).toMatch(/valid email/i);
      expect(errors.message?.[0]).toMatch(/at least 10/i);
    }
  });
});

describe("todayInNairobi", () => {
  it("formats as YYYY-MM-DD", () => {
    expect(todayInNairobi(new Date("2026-12-16T10:00:00Z"))).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    );
  });

  it("uses Nairobi time, not UTC", () => {
    // 2026-12-16 22:30 UTC = 2026-12-17 01:30 in Nairobi (UTC+3)
    expect(todayInNairobi(new Date("2026-12-16T22:30:00Z"))).toBe("2026-12-17");
  });
});
