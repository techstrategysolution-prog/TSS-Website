"use server";

import { requireAdmin, createAdminClient } from "@/lib/auth/server";
import {
  inquiryFiltersSchema,
  inquiryUpdateSchema,
} from "@/lib/validation/admin";

import type { Inquiry, Paginated, InquiryFilters } from "@/types/admin";
import type { InquiryStatus } from "@/lib/validation/admin";

const PAGE_SIZE = 20;

/**
 * Fetch paginated, filterable contact inquiries for the admin dashboard.
 */
export async function getInquiries(
  filters: InquiryFilters = {},
): Promise<Paginated<Inquiry>> {
  await requireAdmin();

  const {
    status = "all",
    search = "",
    page,
    pageSize,
  } = inquiryFiltersSchema.parse({ pageSize: PAGE_SIZE, ...filters });

  const admin = createAdminClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = admin
    .from("contact_inquiries")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status !== "all") {
    query = query.eq("status", status);
  }

  if (search) {
    query = query.or(
      `full_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%,service.ilike.%${search}%`,
    );
  }

  const { data, error, count } = await query;

  if (error) {
    console.error("[admin-inquiries] fetch failed:", error.message);
    throw new Error("Failed to load inquiries");
  }

  return {
    data: (data as Inquiry[]) ?? [],
    count: count ?? 0,
    page,
    pageSize,
  };
}

/**
 * Update inquiry status.
 */
export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
): Promise<{ success: true } | { success: false; error: string }> {
  await requireAdmin();

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return { success: false, error: "Invalid inquiry id" };
  }

  const parsed = inquiryUpdateSchema.safeParse({ status });
  if (!parsed.success) {
    return { success: false, error: "Invalid inquiry status" };
  }

  const admin = createAdminClient();

  const { error } = await admin
    .from("contact_inquiries")
    .update({ status: parsed.data.status })
    .eq("id", id);

  if (error) {
    console.error("[admin-inquiries] update failed:", error.message);
    return { success: false, error: "Failed to update inquiry" };
  }

  return { success: true };
}
