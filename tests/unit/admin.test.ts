import { describe, expect, it } from "vitest";

import { formatDate, formatDateTime } from "@/lib/format";
import { buildBookingStatusEmail } from "@/lib/email/templates";
import {
  bookingFiltersSchema,
  bookingUpdateSchema,
  inquiryFiltersSchema,
  inquiryUpdateSchema,
  loginSchema,
  serviceCreateSchema,
  serviceUpdateSchema,
} from "@/lib/validation/admin";

describe("admin validation schemas", () => {
  it("sanitizes search terms so PostgREST filter syntax cannot be injected", () => {
    const parsed = bookingFiltersSchema.parse({
      search: "jane,email.ilike.*(x)%\\",
    });
    expect(parsed.search).toBe("janeemail.ilike.x");
  });

  it("falls back to safe defaults for bad filter values", () => {
    const parsed = bookingFiltersSchema.parse({
      status: "hacked",
      page: "-4",
      pageSize: "9999",
    });
    expect(parsed.status).toBe("all");
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(20);
  });

  it("accepts valid inquiry filters and rejects unknown statuses to 'all'", () => {
    expect(inquiryFiltersSchema.parse({ status: "replied" }).status).toBe(
      "replied",
    );
    expect(inquiryFiltersSchema.parse({ status: "nope" }).status).toBe("all");
  });

  it("requires confirmed date and time for approved and rescheduled bookings", () => {
    expect(bookingUpdateSchema.safeParse({ status: "approved" }).success).toBe(
      false,
    );
    expect(
      bookingUpdateSchema.safeParse({
        status: "approved",
        confirmedDate: "2026-12-20",
        confirmedTime: "10:30",
      }).success,
    ).toBe(true);
    expect(
      bookingUpdateSchema.safeParse({ status: "rejected", adminNotes: "Full" })
        .success,
    ).toBe(true);
  });

  it("rejects malformed booking dates and times", () => {
    expect(
      bookingUpdateSchema.safeParse({
        status: "approved",
        confirmedDate: "20-12-2026",
        confirmedTime: "10:30",
      }).success,
    ).toBe(false);
  });

  it("validates inquiry status values", () => {
    expect(inquiryUpdateSchema.safeParse({ status: "read" }).success).toBe(
      true,
    );
    expect(inquiryUpdateSchema.safeParse({ status: "deleted" }).success).toBe(
      false,
    );
  });

  it("validates service create input", () => {
    expect(
      serviceCreateSchema.safeParse({
        slug: "ai-business-automation",
        name: "AI & Business Automation",
        summary: "Summary",
        sort_order: 4,
        is_published: true,
      }).success,
    ).toBe(true);

    expect(
      serviceCreateSchema.safeParse({
        slug: "Bad Slug!",
        name: "X",
      }).success,
    ).toBe(false);
  });

  it("rejects empty service updates", () => {
    expect(serviceUpdateSchema.safeParse({}).success).toBe(false);
    expect(serviceUpdateSchema.safeParse({ is_published: false }).success).toBe(
      true,
    );
  });

  it("validates login input", () => {
    expect(
      loginSchema.safeParse({
        email: "techstrategysolution@gmail.com",
        password: "secret",
      }).success,
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "" }).success,
    ).toBe(false);
  });
});

describe("date formatting", () => {
  it("formats date-only and timestamp values", () => {
    expect(formatDate("2026-12-20")).toContain("2026");
    expect(formatDate("2026-12-20")).toContain("Dec");
    expect(formatDateTime("2026-12-20T14:30:00Z")).toContain("2026");
  });

  it("returns the input unchanged for non-dates", () => {
    expect(formatDate("not a date")).toBe("not a date");
  });
});

describe("booking status email templates", () => {
  const base = {
    fullName: "Jane Doe",
    serviceName: "Data Analysis",
    preferredDate: "2026-12-20",
    preferredTime: "10:00",
    confirmedDate: "2026-12-22",
    confirmedTime: "11:00",
    adminNotes: null,
  };

  it("returns null for pending", () => {
    expect(buildBookingStatusEmail({ ...base, status: "pending" })).toBeNull();
  });

  it("builds approved, rescheduled and rejected emails", () => {
    const approved = buildBookingStatusEmail({ ...base, status: "approved" });
    expect(approved?.subject).toMatch(/approved/i);
    expect(approved?.text).toContain("Jane Doe");
    expect(approved?.text).toContain("2026-12-22");

    const rescheduled = buildBookingStatusEmail({
      ...base,
      status: "rescheduled",
      adminNotes: "Team moved the slot",
    });
    expect(rescheduled?.text).toContain("Team moved the slot");

    const rejected = buildBookingStatusEmail({ ...base, status: "rejected" });
    expect(rejected?.subject).toMatch(/could not/i);
  });

  it("escapes HTML in notes to prevent injection into the email body", () => {
    const result = buildBookingStatusEmail({
      ...base,
      status: "rejected",
      adminNotes: '<script>alert("x")</script>',
    });
    expect(result?.html).not.toContain("<script>");
    expect(result?.html).toContain("&lt;script&gt;");
  });
});
