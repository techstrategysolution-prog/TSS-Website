"use server";

import { requireAdmin, createAdminClient } from "@/lib/auth/server";
import { sendEmail } from "@/lib/email/resend";
import { buildBookingStatusEmail } from "@/lib/email/templates";
import {
  bookingFiltersSchema,
  bookingUpdateSchema,
} from "@/lib/validation/admin";

import type {
  BookingWithService,
  Paginated,
  BookingFilters,
} from "@/types/admin";
import type { BookingStatus } from "@/lib/validation/admin";

const PAGE_SIZE = 20;

type RawServiceJoin =
  | Array<{ id: string; name: string; slug: string }>
  | { id: string; name: string; slug: string }
  | null;

type RawBooking = Omit<BookingWithService, "service"> & {
  service: RawServiceJoin;
};

/**
 * Fetch paginated, filterable bookings for the admin dashboard.
 * Joins with services to show the service name.
 */
export async function getBookings(
  filters: BookingFilters = {},
): Promise<Paginated<BookingWithService>> {
  await requireAdmin();

  const {
    status = "all",
    search = "",
    page,
    pageSize,
  } = bookingFiltersSchema.parse({ pageSize: PAGE_SIZE, ...filters });

  const admin = createAdminClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("booking_requests")
    .select(
      `
      id,
      service_id,
      full_name,
      email,
      phone,
      preferred_date,
      preferred_time,
      confirmed_date,
      confirmed_time,
      message,
      status,
      admin_notes,
      ip_hash,
      reviewed_at,
      reviewed_by,
      created_at,
      updated_at,
      service:services ( id, name, slug )
    `,
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status !== "all") {
    query = query.eq("status", status);
  }

  if (search) {
    query = query.or(
      `full_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`,
    );
  }

  const { data, error, count } = await query;

  if (error) {
    console.error("[admin-bookings] fetch failed:", error.message);
    throw new Error("Failed to load bookings");
  }

  const bookings = (data ?? []).map((raw) => {
    const row = raw as unknown as RawBooking;
    return {
      ...row,
      service: Array.isArray(row.service)
        ? (row.service[0] ?? null)
        : row.service,
    };
  });

  return {
    data: bookings as BookingWithService[],
    count: count ?? 0,
    page,
    pageSize,
  };
}

/**
 * Update booking status, confirmed date/time, and admin notes.
 * Saves first, then sends the visitor notification email (best effort).
 */
export async function updateBookingStatus(
  id: string,
  input: {
    status: BookingStatus;
    confirmedDate?: string | null;
    confirmedTime?: string | null;
    adminNotes?: string | null;
  },
): Promise<{ success: true } | { success: false; error: string }> {
  const adminUser = await requireAdmin();

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return { success: false, error: "Invalid booking id" };
  }

  const parsed = bookingUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid booking update",
    };
  }
  const { status, confirmedDate, confirmedTime, adminNotes } = parsed.data;

  const admin = createAdminClient();

  // Fetch current booking for email context and fallback notes
  const { data: currentRaw, error: fetchError } = await admin
    .from("booking_requests")
    .select("*, service:services ( name )")
    .eq("id", id)
    .single();

  if (fetchError || !currentRaw) {
    return { success: false, error: "Booking not found" };
  }

  const current = currentRaw as unknown as {
    full_name: string;
    email: string;
    preferred_date: string;
    preferred_time: string;
    admin_notes: string | null;
    service: Array<{ name: string }> | { name: string } | null;
  };
  const service = Array.isArray(current.service)
    ? (current.service[0] ?? null)
    : current.service;

  const updateData: Record<string, unknown> = {
    status,
    admin_notes: adminNotes ?? current.admin_notes,
    reviewed_at: new Date().toISOString(),
    reviewed_by: adminUser.id,
  };

  if (status === "approved" || status === "rescheduled") {
    updateData.confirmed_date = confirmedDate;
    updateData.confirmed_time = confirmedTime;
  } else if (status === "rejected") {
    updateData.confirmed_date = null;
    updateData.confirmed_time = null;
  }

  const { error } = await admin
    .from("booking_requests")
    .update(updateData)
    .eq("id", id);

  if (error) {
    console.error("[admin-bookings] update failed:", error.message);
    return { success: false, error: "Failed to update booking" };
  }

  // Best-effort visitor email (save-first, never blocks the response)
  const template = buildBookingStatusEmail({
    fullName: current.full_name,
    serviceName: service?.name ?? "the service",
    status,
    preferredDate: current.preferred_date,
    preferredTime: current.preferred_time,
    confirmedDate: confirmedDate ?? null,
    confirmedTime: confirmedTime ?? null,
    adminNotes: adminNotes ?? null,
  });
  if (template) {
    await sendEmail({ to: current.email, ...template });
  }

  return { success: true };
}
