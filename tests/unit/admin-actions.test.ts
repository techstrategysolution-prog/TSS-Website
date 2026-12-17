import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Phase 5: proves the admin workflow logic without a real admin session or
 * database. `requireAdmin` and the Supabase client are replaced with small
 * scripted fakes; the real Zod schemas and email templates run.
 */

type DbResponse = {
  data?: unknown;
  error?: { message: string; code?: string } | null;
  count?: number | null;
};

type DbCall = {
  table: string;
  op: "select" | "insert" | "update" | "delete";
  payload?: unknown;
  filters: Array<[string, unknown]>;
  single?: boolean;
};

const mocks = vi.hoisted(() => {
  class AuthError extends Error {
    status: 401 | 403;
    constructor(status: 401 | 403, message?: string) {
      super(
        message ??
          (status === 401
            ? "Authentication required"
            : "Admin access required"),
      );
      this.name = "AuthError";
      this.status = status;
    }
  }

  const state = {
    calls: [] as DbCall[],
    results: [] as DbResponse[],
    auth: "admin" as "admin" | "anon" | "non-admin",
    events: [] as string[],
    emails: [] as Array<{ to: string; subject: string; text: string }>,
    emailResult: true,
    adminUser: {
      id: "00000000-0000-4000-8000-000000000001",
      email: "admin@example.com",
      role: "admin",
    },
  };

  function builder(table: string) {
    const call: DbCall = { table, op: "select", filters: [] };
    const b = {
      select() {
        return b;
      },
      insert(payload: unknown) {
        call.op = "insert";
        call.payload = payload;
        return b;
      },
      update(payload: unknown) {
        call.op = "update";
        call.payload = payload;
        return b;
      },
      delete() {
        call.op = "delete";
        return b;
      },
      eq(col: string, val: unknown) {
        call.filters.push([col, val]);
        return b;
      },
      or(expr: string) {
        call.filters.push(["or", expr]);
        return b;
      },
      order() {
        return b;
      },
      range() {
        return b;
      },
      single() {
        call.single = true;
        return b;
      },
      then(resolve: (v: unknown) => void, reject: (e: unknown) => void) {
        state.calls.push(call);
        state.events.push(call.op);
        const result = state.results.shift() ?? {
          data: null,
          error: null,
          count: null,
        };
        Promise.resolve(result).then(resolve, reject);
      },
    };
    return b;
  }

  return {
    AuthError,
    state,
    requireAdmin: async () => {
      if (state.auth === "admin") return state.adminUser;
      throw new AuthError(state.auth === "anon" ? 401 : 403);
    },
    createAdminClient: () => ({ from: (table: string) => builder(table) }),
    sendEmail: async (args: { to: string; subject: string; text: string }) => {
      state.events.push("email");
      state.emails.push(args);
      return state.emailResult;
    },
  };
});

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: mocks.requireAdmin,
  createAdminClient: mocks.createAdminClient,
  AuthError: mocks.AuthError,
}));

vi.mock("@/lib/email/resend", () => ({
  sendEmail: mocks.sendEmail,
}));

const { getBookings, updateBookingStatus } =
  await import("@/lib/actions/admin-bookings");
const { getInquiries, updateInquiryStatus } =
  await import("@/lib/actions/admin-inquiries");
const { getServicesAdmin, createService, updateService, deleteService } =
  await import("@/lib/actions/admin-services");

const ID = "1a7c4e02-5b31-4d6a-8e9f-2c4b6d8a0f11";

beforeEach(() => {
  mocks.state.calls = [];
  mocks.state.results = [];
  mocks.state.auth = "admin";
  mocks.state.events = [];
  mocks.state.emails = [];
  mocks.state.emailResult = true;
});

describe("admin authorization guard", () => {
  it("rejects anonymous and non-admin callers before any DB access", async () => {
    for (const mode of ["anon", "non-admin"] as const) {
      mocks.state.auth = mode;
      mocks.state.calls = [];

      await expect(getBookings()).rejects.toMatchObject({
        name: "AuthError",
        status: mode === "anon" ? 401 : 403,
      });
      await expect(
        updateBookingStatus(ID, { status: "rejected" }),
      ).rejects.toMatchObject({
        name: "AuthError",
      });
      await expect(getInquiries()).rejects.toMatchObject({ name: "AuthError" });
      await expect(updateInquiryStatus(ID, "read")).rejects.toMatchObject({
        name: "AuthError",
      });
      await expect(getServicesAdmin()).rejects.toMatchObject({
        name: "AuthError",
      });
      await expect(
        createService({
          slug: "new-service",
          name: "New Service",
          sort_order: 0,
          is_published: true,
        }),
      ).rejects.toMatchObject({ name: "AuthError" });
      await expect(
        updateService(ID, { name: "Changed" }),
      ).rejects.toMatchObject({ name: "AuthError" });
      await expect(deleteService(ID)).rejects.toMatchObject({
        name: "AuthError",
      });

      expect(mocks.state.calls).toHaveLength(0);
    }
  });
});

describe("bookings", () => {
  const currentRow = {
    full_name: "Jane Doe",
    email: "jane@example.com",
    preferred_date: "2026-12-20",
    preferred_time: "10:00",
    admin_notes: "old note",
    service: [{ name: "Data Analysis" }],
  };

  it("lists bookings with status filter and search, joining service", async () => {
    mocks.state.results.push({
      data: [
        {
          id: ID,
          full_name: "Jane Doe",
          service: [{ id: "s1", name: "Data Analysis", slug: "data-analysis" }],
        },
      ],
      error: null,
      count: 1,
    });

    const result = await getBookings({
      status: "pending",
      search: "jane",
      page: 2,
    });

    expect(result.count).toBe(1);
    expect(result.page).toBe(2);
    expect(result.data[0]?.service).toEqual({
      id: "s1",
      name: "Data Analysis",
      slug: "data-analysis",
    });
    const call = mocks.state.calls[0]!;
    expect(call.table).toBe("booking_requests");
    expect(call.filters).toContainEqual(["status", "pending"]);
    expect(call.filters).toContainEqual([
      "or",
      "full_name.ilike.%jane%,email.ilike.%jane%,phone.ilike.%jane%",
    ]);
  });

  it("approves a booking: saves status, confirmed slot, reviewer and sends email", async () => {
    mocks.state.results.push({ data: currentRow, error: null });
    mocks.state.results.push({ error: null });

    const result = await updateBookingStatus(ID, {
      status: "approved",
      confirmedDate: "2026-12-22",
      confirmedTime: "11:00",
    });

    expect(result).toEqual({ success: true });
    const update = mocks.state.calls[1]!;
    expect(update.op).toBe("update");
    expect(update.table).toBe("booking_requests");
    expect(update.filters).toContainEqual(["id", ID]);
    expect(update.payload).toMatchObject({
      status: "approved",
      confirmed_date: "2026-12-22",
      confirmed_time: "11:00",
      admin_notes: "old note",
      reviewed_by: mocks.state.adminUser.id,
    });
    expect(typeof (update.payload as Record<string, unknown>).reviewed_at).toBe(
      "string",
    );
    expect(mocks.state.emails).toHaveLength(1);
    expect(mocks.state.emails[0]?.to).toBe("jane@example.com");
    expect(mocks.state.emails[0]?.subject).toMatch(/approved/i);
  });

  it("reschedules a booking and includes notes in the visitor email", async () => {
    mocks.state.results.push({ data: currentRow, error: null });
    mocks.state.results.push({ error: null });

    const result = await updateBookingStatus(ID, {
      status: "rescheduled",
      confirmedDate: "2026-12-23",
      confirmedTime: "09:30",
      adminNotes: "Team moved the slot",
    });

    expect(result).toEqual({ success: true });
    const update = mocks.state.calls[1]!;
    expect(update.payload).toMatchObject({
      status: "rescheduled",
      confirmed_date: "2026-12-23",
      confirmed_time: "09:30",
      admin_notes: "Team moved the slot",
    });
    expect(mocks.state.emails[0]?.subject).toMatch(/rescheduled/i);
    expect(mocks.state.emails[0]?.text).toContain("Team moved the slot");
  });

  it("rejects a booking: clears confirmed slot and emails the visitor", async () => {
    mocks.state.results.push({ data: currentRow, error: null });
    mocks.state.results.push({ error: null });

    const result = await updateBookingStatus(ID, {
      status: "rejected",
      adminNotes: "No slots that week",
    });

    expect(result).toEqual({ success: true });
    const update = mocks.state.calls[1]!;
    expect(update.payload).toMatchObject({
      status: "rejected",
      confirmed_date: null,
      confirmed_time: null,
      admin_notes: "No slots that week",
    });
    expect(mocks.state.emails[0]?.subject).toMatch(/could not/i);
  });

  it("still succeeds when the visitor email fails (save-first)", async () => {
    mocks.state.results.push({ data: currentRow, error: null });
    mocks.state.results.push({ error: null });
    mocks.state.emailResult = false;

    const result = await updateBookingStatus(ID, { status: "rejected" });

    expect(result).toEqual({ success: true });
    expect(mocks.state.events).toEqual(["select", "update", "email"]);
  });

  it("rejects bad input and unknown bookings without writing", async () => {
    expect(
      await updateBookingStatus("not-a-uuid", { status: "rejected" }),
    ).toEqual({
      success: false,
      error: "Invalid booking id",
    });
    expect(await updateBookingStatus(ID, { status: "approved" })).toMatchObject(
      { success: false },
    );
    expect(mocks.state.calls).toHaveLength(0);

    mocks.state.results.push({ data: null, error: { message: "not found" } });
    expect(await updateBookingStatus(ID, { status: "rejected" })).toEqual({
      success: false,
      error: "Booking not found",
    });
    expect(mocks.state.calls.filter((c) => c.op === "update")).toHaveLength(0);
  });

  it("returns an error when the database update fails", async () => {
    mocks.state.results.push({ data: currentRow, error: null });
    mocks.state.results.push({ error: { message: "boom" } });

    expect(await updateBookingStatus(ID, { status: "rejected" })).toEqual({
      success: false,
      error: "Failed to update booking",
    });
    expect(mocks.state.emails).toHaveLength(0);
  });
});

describe("inquiries", () => {
  it("lists inquiries and updates status", async () => {
    mocks.state.results.push({ data: [], error: null, count: 0 });
    const list = await getInquiries({ status: "new", search: "bob" });
    expect(list.count).toBe(0);
    expect(mocks.state.calls[0]?.filters).toContainEqual(["status", "new"]);
    expect(mocks.state.calls[0]?.filters).toContainEqual([
      "or",
      "full_name.ilike.%bob%,email.ilike.%bob%,phone.ilike.%bob%,service.ilike.%bob%",
    ]);

    mocks.state.results.push({ error: null });
    expect(await updateInquiryStatus(ID, "replied")).toEqual({ success: true });
    const update = mocks.state.calls[1]!;
    expect(update.op).toBe("update");
    expect(update.table).toBe("contact_inquiries");
    expect(update.payload).toEqual({ status: "replied" });
    expect(update.filters).toContainEqual(["id", ID]);
  });

  it("rejects invalid ids and statuses without writing", async () => {
    expect(await updateInquiryStatus("bad", "read")).toEqual({
      success: false,
      error: "Invalid inquiry id",
    });
    expect(
      await updateInquiryStatus(ID, "deleted" as unknown as "read"),
    ).toEqual({ success: false, error: "Invalid inquiry status" });
    expect(mocks.state.calls).toHaveLength(0);
  });
});

describe("services", () => {
  const serviceRow = {
    id: ID,
    slug: "data-analysis",
    name: "Data Analysis",
    summary: "Summary",
    sort_order: 1,
    is_published: true,
  };

  it("creates a service and maps duplicate slug errors", async () => {
    mocks.state.results.push({ data: serviceRow, error: null });
    const created = await createService({
      slug: "data-analysis",
      name: "Data Analysis",
      summary: "Summary",
      sort_order: 1,
      is_published: true,
    });
    expect(created).toEqual({ success: true, service: serviceRow });
    expect(mocks.state.calls[0]?.payload).toEqual({
      slug: "data-analysis",
      name: "Data Analysis",
      summary: "Summary",
      sort_order: 1,
      is_published: true,
    });

    mocks.state.results.push({
      data: null,
      error: { message: "duplicate key", code: "23505" },
    });
    expect(
      await createService({
        slug: "data-analysis",
        name: "Data Analysis",
        sort_order: 0,
        is_published: true,
      }),
    ).toEqual({ success: false, error: "Slug already exists" });
  });

  it("blocks invalid service create input", async () => {
    expect(
      await createService({
        slug: "Bad Slug",
        name: "X",
        sort_order: 0,
        is_published: true,
      }),
    ).toMatchObject({
      success: false,
    });
    expect(mocks.state.calls).toHaveLength(0);
  });

  it("blocks slug changes when bookings reference the service", async () => {
    mocks.state.results.push({ data: { slug: "data-analysis" }, error: null });
    mocks.state.results.push({ count: 3, error: null });

    const result = await updateService(ID, { slug: "data-analysis-new" });

    expect(result).toEqual({
      success: false,
      error: "Cannot change slug — existing bookings reference this service",
    });
    expect(mocks.state.calls.filter((c) => c.op === "update")).toHaveLength(0);
  });

  it("updates a service when the slug is unchanged or unreferenced", async () => {
    // No slug change → the SELECT to check current slug is skipped; only UPDATE runs
    mocks.state.results.push({
      data: { ...serviceRow, is_published: false },
      error: null,
    });

    const result = await updateService(ID, { is_published: false });
    expect(result).toEqual({
      success: true,
      service: { ...serviceRow, is_published: false },
    });
    const update = mocks.state.calls[0]!;
    expect(update.op).toBe("update");
    expect(update.payload).toEqual({ is_published: false });
  });

  it("rejects invalid id and empty update input", async () => {
    expect(await updateService("bad", { name: "X" })).toEqual({
      success: false,
      error: "Invalid service id",
    });
    expect(await updateService(ID, {})).toEqual({
      success: false,
      error: "No fields to update",
    });
    expect(await deleteService("bad")).toEqual({
      success: false,
      error: "Invalid service id",
    });
    expect(mocks.state.calls).toHaveLength(0);
  });

  it("unpublishes a service referenced by bookings; hard delete is refused", async () => {
    mocks.state.results.push({ count: 2, error: null });
    mocks.state.results.push({ error: null });
    expect(await deleteService(ID)).toEqual({ success: true });
    expect(mocks.state.calls[1]?.op).toBe("update");
    expect(mocks.state.calls[1]?.payload).toEqual({ is_published: false });

    mocks.state.calls = [];
    mocks.state.results.push({ count: 2, error: null });
    const hard = await deleteService(ID, true);
    expect(hard).toMatchObject({ success: false });
    expect(mocks.state.calls.filter((c) => c.op === "delete")).toHaveLength(0);
  });

  it("deletes an unreferenced service", async () => {
    mocks.state.results.push({ count: 0, error: null });
    mocks.state.results.push({ error: null });

    expect(await deleteService(ID)).toEqual({ success: true });
    expect(mocks.state.calls[1]).toMatchObject({
      op: "delete",
      table: "services",
      filters: [["id", ID]],
    });
  });
});
