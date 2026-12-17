import { beforeEach, describe, expect, it, vi } from "vitest";

import { NextRequest } from "next/server";

/**
 * Phase 5: HTTP route-handler tests for `/api/admin/*` and `/api/auth/login`.
 * Server actions and the auth client are replaced with scripted fakes so the
 * tests exercise the route layer itself: auth before body parsing, Zod
 * validation, Status mapping, and response shapes.
 */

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

  type Result = { success: boolean; error?: string; service?: unknown };

  const state = {
    auth: "admin" as "admin" | "anon" | "non-admin",
    calls: [] as Array<{ name: string; args: unknown[] }>,
    getBookingsResult: {
      data: [] as unknown[],
      count: 0,
      page: 1,
      pageSize: 20,
    },
    updateBookingResult: { success: true } as Result,
    getInquiriesResult: {
      data: [] as unknown[],
      count: 0,
      page: 1,
      pageSize: 20,
    },
    updateInquiryResult: { success: true } as Result,
    getServicesResult: [] as unknown[],
    createServiceResult: { success: true, service: { id: "svc-1" } } as Result,
    updateServiceResult: { success: true, service: { id: "svc-1" } } as Result,
    deleteServiceResult: { success: true } as Result,
    throwOn: null as string | null,
    loginData: null as {
      user: { email?: string; app_metadata?: { role?: string } };
    } | null,
    loginError: null as { message: string } | null,
    signOutCalls: 0,
  };

  function record<T>(name: string, args: unknown[], value: T): T {
    if (state.auth !== "admin") {
      throw new AuthError(state.auth === "anon" ? 401 : 403);
    }
    state.calls.push({ name, args });
    if (state.throwOn === name) throw new Error(`boom:${name}`);
    return value;
  }

  return {
    AuthError,
    state,
    requireAdmin: async () => {
      if (state.auth === "admin") {
        return { id: "admin-1", email: "admin@example.com", role: "admin" };
      }
      throw new AuthError(state.auth === "anon" ? 401 : 403);
    },
    getBookings: async (filters: unknown) =>
      record("getBookings", [filters], state.getBookingsResult),
    updateBookingStatus: async (id: string, input: unknown) =>
      record("updateBookingStatus", [id, input], state.updateBookingResult),
    getInquiries: async (filters: unknown) =>
      record("getInquiries", [filters], state.getInquiriesResult),
    updateInquiryStatus: async (id: string, status: unknown) =>
      record("updateInquiryStatus", [id, status], state.updateInquiryResult),
    getServicesAdmin: async () =>
      record("getServicesAdmin", [], state.getServicesResult),
    createService: async (input: unknown) =>
      record("createService", [input], state.createServiceResult),
    updateService: async (id: string, input: unknown) =>
      record("updateService", [id, input], state.updateServiceResult),
    deleteService: async (id: string, hard: boolean) =>
      record("deleteService", [id, hard], state.deleteServiceResult),
    createAuthClient: async () => {
      state.calls.push({ name: "createAuthClient", args: [] });
      return {
        auth: {
          signInWithPassword: async (input: unknown) => {
            state.calls.push({ name: "signInWithPassword", args: [input] });
            return { data: state.loginData, error: state.loginError };
          },
          signOut: async () => {
            state.signOutCalls += 1;
            return { error: null };
          },
        },
      };
    },
  };
});

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    // Request-scoped in Next.js; provide a no-op so route handlers can be
    // invoked directly in a unit test.
    connection: async () => undefined,
  };
});

vi.mock("@/lib/auth/server", () => ({
  AuthError: mocks.AuthError,
  requireAdmin: mocks.requireAdmin,
  createAuthClient: mocks.createAuthClient,
}));

vi.mock("@/lib/actions/admin-bookings", () => ({
  getBookings: mocks.getBookings,
  updateBookingStatus: mocks.updateBookingStatus,
}));

vi.mock("@/lib/actions/admin-inquiries", () => ({
  getInquiries: mocks.getInquiries,
  updateInquiryStatus: mocks.updateInquiryStatus,
}));

vi.mock("@/lib/actions/admin-services", () => ({
  getServicesAdmin: mocks.getServicesAdmin,
  createService: mocks.createService,
  updateService: mocks.updateService,
  deleteService: mocks.deleteService,
}));

const bookingsRoute = await import("@/app/api/admin/bookings/route");
const bookingIdRoute = await import("@/app/api/admin/bookings/[id]/route");
const inquiriesRoute = await import("@/app/api/admin/inquiries/route");
const inquiryIdRoute = await import("@/app/api/admin/inquiries/[id]/route");
const servicesRoute = await import("@/app/api/admin/services/route");
const serviceIdRoute = await import("@/app/api/admin/services/[id]/route");
const loginRoute = await import("@/app/api/auth/login/route");

const ID = "1a7c4e02-5b31-4d6a-8e9f-2c4b6d8a0f11";

function makeRequest(
  path: string,
  method: string,
  body?: unknown,
): NextRequest {
  return new NextRequest(`http://localhost${path}`, {
    method,
    headers:
      body === undefined ? undefined : { "content-type": "application/json" },
    body:
      body === undefined
        ? undefined
        : typeof body === "string"
          ? body
          : JSON.stringify(body),
  });
}

function params(id = ID) {
  return { params: Promise.resolve({ id }) };
}

beforeEach(() => {
  mocks.state.auth = "admin";
  mocks.state.calls = [];
  mocks.state.getBookingsResult = {
    data: [],
    count: 0,
    page: 1,
    pageSize: 20,
  };
  mocks.state.updateBookingResult = { success: true };
  mocks.state.getInquiriesResult = {
    data: [],
    count: 0,
    page: 1,
    pageSize: 20,
  };
  mocks.state.updateInquiryResult = { success: true };
  mocks.state.getServicesResult = [];
  mocks.state.createServiceResult = {
    success: true,
    service: { id: "svc-1" },
  };
  mocks.state.updateServiceResult = {
    success: true,
    service: { id: "svc-1" },
  };
  mocks.state.deleteServiceResult = { success: true };
  mocks.state.throwOn = null;
  mocks.state.loginData = null;
  mocks.state.loginError = null;
  mocks.state.signOutCalls = 0;
});

describe("admin API authorization", () => {
  async function invokeAll(auth: "anon" | "non-admin") {
    mocks.state.auth = auth;
    return [
      [
        "GET bookings",
        await bookingsRoute.GET(makeRequest("/api/admin/bookings", "GET")),
      ],
      [
        "PATCH bookings",
        await bookingIdRoute.PATCH(
          makeRequest(`/api/admin/bookings/${ID}`, "PATCH", "{not-json"),
          params(),
        ),
      ],
      [
        "GET inquiries",
        await inquiriesRoute.GET(makeRequest("/api/admin/inquiries", "GET")),
      ],
      [
        "PATCH inquiries",
        await inquiryIdRoute.PATCH(
          makeRequest(`/api/admin/inquiries/${ID}`, "PATCH", "{not-json"),
          params(),
        ),
      ],
      ["GET services", await servicesRoute.GET()],
      [
        "POST services",
        await servicesRoute.POST(
          makeRequest("/api/admin/services", "POST", "{not-json"),
        ),
      ],
      [
        "PATCH service",
        await serviceIdRoute.PATCH(
          makeRequest(`/api/admin/services/${ID}`, "PATCH", "{not-json"),
          params(),
        ),
      ],
      [
        "DELETE service",
        await serviceIdRoute.DELETE(
          makeRequest(`/api/admin/services/${ID}`, "DELETE"),
          params(),
        ),
      ],
    ] as const;
  }

  for (const [auth, status, message] of [
    ["anon", 401, "Authentication required"],
    ["non-admin", 403, "Admin access required"],
  ] as const) {
    it(`rejects ${auth} callers with ${status} before parsing bodies or running actions`, async () => {
      const responses = await invokeAll(auth);

      for (const [name, response] of responses) {
        expect(response.status, name).toBe(status);
        await expect(response.json(), name).resolves.toEqual({
          error: message,
        });
      }
      expect(mocks.state.calls).toHaveLength(0);
    });
  }
});

describe("GET /api/admin/bookings", () => {
  it("parses filters, sanitizes search and returns the action result", async () => {
    const result = { data: [{ id: ID }], count: 1, page: 2, pageSize: 10 };
    mocks.state.getBookingsResult = result;

    const response = await bookingsRoute.GET(
      makeRequest(
        "/api/admin/bookings?status=pending&search=Jane%2Cemail%28x%29&page=2&pageSize=10",
        "GET",
      ),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(result);
    expect(mocks.state.calls).toEqual([
      {
        name: "getBookings",
        args: [
          {
            status: "pending",
            search: "Janeemailx",
            page: 2,
            pageSize: 10,
          },
        ],
      },
    ]);
  });

  it("falls back to safe filter defaults for invalid query parameters", async () => {
    const response = await bookingsRoute.GET(
      makeRequest(
        "/api/admin/bookings?status=hacked&page=-4&pageSize=9999",
        "GET",
      ),
    );

    expect(response.status).toBe(200);
    expect(mocks.state.calls[0]?.args).toEqual([
      { status: "all", search: "", page: 1, pageSize: 20 },
    ]);
  });

  it("maps an unexpected failure to a generic 500", async () => {
    mocks.state.throwOn = "getBookings";
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await bookingsRoute.GET(
      makeRequest("/api/admin/bookings", "GET"),
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "Request failed",
    });
    expect(errorSpy).toHaveBeenCalledWith(
      "[api/admin/bookings] error:",
      expect.any(Error),
    );
  });
});

describe("PATCH /api/admin/bookings/[id]", () => {
  it("rejects malformed JSON with 400 and skips the action", async () => {
    const response = await bookingIdRoute.PATCH(
      makeRequest(`/api/admin/bookings/${ID}`, "PATCH", "{not-json"),
      params(),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Invalid request",
    });
    expect(mocks.state.calls).toHaveLength(0);
  });

  it("rejects invalid bodies (missing confirmed slot) with 400", async () => {
    const response = await bookingIdRoute.PATCH(
      makeRequest(`/api/admin/bookings/${ID}`, "PATCH", {
        status: "approved",
      }),
      params(),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Confirmed date and time are required",
    });
    expect(mocks.state.calls).toHaveLength(0);
  });

  it("updates a valid booking and returns 200", async () => {
    const body = {
      status: "approved",
      confirmedDate: "2030-01-02",
      confirmedTime: "10:30",
      adminNotes: "Confirmed by phone",
    };
    const response = await bookingIdRoute.PATCH(
      makeRequest(`/api/admin/bookings/${ID}`, "PATCH", body),
      params(),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ success: true });
    expect(mocks.state.calls).toEqual([
      { name: "updateBookingStatus", args: [ID, body] },
    ]);
  });

  it("maps an action failure to 400 with the action error", async () => {
    mocks.state.updateBookingResult = {
      success: false,
      error: "Booking not found",
    };
    const response = await bookingIdRoute.PATCH(
      makeRequest(`/api/admin/bookings/${ID}`, "PATCH", {
        status: "rejected",
      }),
      params(),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Booking not found",
    });
  });
});

describe("inquiries API", () => {
  it("GET parses filters and returns the action result", async () => {
    const result = { data: [{ id: ID }], count: 1, page: 1, pageSize: 20 };
    mocks.state.getInquiriesResult = result;

    const response = await inquiriesRoute.GET(
      makeRequest("/api/admin/inquiries?status=new&search=bob%20b", "GET"),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(result);
    expect(mocks.state.calls[0]?.args).toEqual([
      { status: "new", search: "bob b", page: 1, pageSize: 20 },
    ]);
  });

  it("PATCH rejects invalid statuses and accepts valid ones", async () => {
    const invalid = await inquiryIdRoute.PATCH(
      makeRequest(`/api/admin/inquiries/${ID}`, "PATCH", {
        status: "deleted",
      }),
      params(),
    );
    expect(invalid.status).toBe(400);
    expect(mocks.state.calls).toHaveLength(0);

    const valid = await inquiryIdRoute.PATCH(
      makeRequest(`/api/admin/inquiries/${ID}`, "PATCH", { status: "read" }),
      params(),
    );
    expect(valid.status).toBe(200);
    await expect(valid.json()).resolves.toEqual({ success: true });
    expect(mocks.state.calls).toEqual([
      { name: "updateInquiryStatus", args: [ID, "read"] },
    ]);

    mocks.state.calls = [];
    mocks.state.updateInquiryResult = {
      success: false,
      error: "Inquiry not found",
    };
    const failed = await inquiryIdRoute.PATCH(
      makeRequest(`/api/admin/inquiries/${ID}`, "PATCH", { status: "read" }),
      params(),
    );
    expect(failed.status).toBe(400);
    await expect(failed.json()).resolves.toEqual({
      error: "Inquiry not found",
    });
  });
});

describe("services API", () => {
  it("GET wraps the services list in a data object", async () => {
    const services = [{ id: ID, name: "Data Analysis" }];
    mocks.state.getServicesResult = services;

    const response = await servicesRoute.GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ data: services });
  });

  it("POST validates JSON and schema before calling the action", async () => {
    const badJson = await servicesRoute.POST(
      makeRequest("/api/admin/services", "POST", "{not-json"),
    );
    expect(badJson.status).toBe(400);
    await expect(badJson.json()).resolves.toEqual({
      error: "Invalid request",
    });

    const badBody = await servicesRoute.POST(
      makeRequest("/api/admin/services", "POST", {
        slug: "Bad Slug",
        name: "X",
      }),
    );
    expect(badBody.status).toBe(400);
    expect(mocks.state.calls).toHaveLength(0);

    const body = {
      slug: "data-analysis",
      name: "Data Analysis",
      summary: "Summary",
      sort_order: 3,
      is_published: true,
    };
    const created = await servicesRoute.POST(
      makeRequest("/api/admin/services", "POST", body),
    );
    expect(created.status).toBe(200);
    await expect(created.json()).resolves.toEqual(
      mocks.state.createServiceResult,
    );
    expect(mocks.state.calls).toEqual([
      { name: "createService", args: [body] },
    ]);

    mocks.state.calls = [];
    mocks.state.createServiceResult = {
      success: false,
      error: "Slug already exists",
    };
    const duplicate = await servicesRoute.POST(
      makeRequest("/api/admin/services", "POST", body),
    );
    expect(duplicate.status).toBe(400);
    await expect(duplicate.json()).resolves.toEqual({
      error: "Slug already exists",
    });
  });

  it("PATCH validates an empty update and forwards valid updates", async () => {
    const empty = await serviceIdRoute.PATCH(
      makeRequest(`/api/admin/services/${ID}`, "PATCH", {}),
      params(),
    );
    expect(empty.status).toBe(400);
    await expect(empty.json()).resolves.toEqual({
      error: "No fields to update",
    });
    expect(mocks.state.calls).toHaveLength(0);

    const response = await serviceIdRoute.PATCH(
      makeRequest(`/api/admin/services/${ID}`, "PATCH", { name: "Updated" }),
      params(),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(
      mocks.state.updateServiceResult,
    );
    expect(mocks.state.calls).toEqual([
      { name: "updateService", args: [ID, { name: "Updated" }] },
    ]);
  });

  it("DELETE defaults to soft-unpublish and honours ?hard=true", async () => {
    const soft = await serviceIdRoute.DELETE(
      makeRequest(`/api/admin/services/${ID}`, "DELETE"),
      params(),
    );
    expect(soft.status).toBe(200);
    await expect(soft.json()).resolves.toEqual({ success: true });
    expect(mocks.state.calls).toEqual([
      { name: "deleteService", args: [ID, false] },
    ]);

    mocks.state.calls = [];
    const hard = await serviceIdRoute.DELETE(
      makeRequest(`/api/admin/services/${ID}?hard=true`, "DELETE"),
      params(),
    );
    expect(hard.status).toBe(200);
    expect(mocks.state.calls).toEqual([
      { name: "deleteService", args: [ID, true] },
    ]);

    mocks.state.calls = [];
    mocks.state.deleteServiceResult = {
      success: false,
      error: "Cannot delete a service referenced by bookings",
    };
    const failed = await serviceIdRoute.DELETE(
      makeRequest(`/api/admin/services/${ID}`, "DELETE"),
      params(),
    );
    expect(failed.status).toBe(400);
    await expect(failed.json()).resolves.toEqual({
      error: "Cannot delete a service referenced by bookings",
    });
  });
});

describe("POST /api/auth/login", () => {
  it("rejects malformed JSON and invalid bodies with 400 before creating a client", async () => {
    const malformed = await loginRoute.POST(
      makeRequest("/api/auth/login", "POST", "{not-json"),
    );
    expect(malformed.status).toBe(400);
    await expect(malformed.json()).resolves.toEqual({
      error: "Invalid request",
    });

    const invalid = await loginRoute.POST(
      makeRequest("/api/auth/login", "POST", {
        email: "not-an-email",
        password: "",
      }),
    );
    expect(invalid.status).toBe(400);
    await expect(invalid.json()).resolves.toEqual({
      error: "Enter a valid email and password",
    });
    expect(mocks.state.calls).toHaveLength(0);
  });

  it("returns 401 for wrong credentials with a generic message", async () => {
    mocks.state.loginError = { message: "Invalid login credentials" };

    const response = await loginRoute.POST(
      makeRequest("/api/auth/login", "POST", {
        email: "admin@example.com",
        password: "wrong-password",
      }),
    );

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: "Invalid email or password",
    });
    expect(mocks.state.signOutCalls).toBe(0);
    expect(mocks.state.calls.map((c) => c.name)).toEqual([
      "createAuthClient",
      "signInWithPassword",
    ]);
  });

  it("signs out non-admin users and returns 403", async () => {
    mocks.state.loginData = {
      user: {
        email: "visitor@example.com",
        app_metadata: { role: "user" },
      },
    };

    const response = await loginRoute.POST(
      makeRequest("/api/auth/login", "POST", {
        email: "visitor@example.com",
        password: "valid-password",
      }),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      error: "Admin access required",
    });
    expect(mocks.state.signOutCalls).toBe(1);
  });

  it("returns the admin email on success", async () => {
    mocks.state.loginData = {
      user: {
        email: "admin@example.com",
        app_metadata: { role: "admin" },
      },
    };

    const response = await loginRoute.POST(
      makeRequest("/api/auth/login", "POST", {
        email: "admin@example.com",
        password: "valid-password",
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      user: { email: "admin@example.com" },
    });
    expect(mocks.state.signOutCalls).toBe(0);
    expect(mocks.state.calls).toContainEqual({
      name: "signInWithPassword",
      args: [{ email: "admin@example.com", password: "valid-password" }],
    });
  });
});
