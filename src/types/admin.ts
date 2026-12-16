import type { BookingStatus, InquiryStatus } from "@/lib/validation/admin";

/**
 * Booking row with joined service data (for admin list/detail).
 * Mirrors the `booking_requests` table and its `services` FK join.
 */
export interface BookingWithService {
  id: string;
  service_id: string | null;
  full_name: string;
  email: string;
  phone: string;
  preferred_date: string; // YYYY-MM-DD
  preferred_time: string; // HH:MM
  confirmed_date: string | null;
  confirmed_time: string | null;
  message: string | null;
  status: BookingStatus;
  admin_notes: string | null;
  ip_hash: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
  created_at: string;
  updated_at: string;
  service: { id: string; name: string; slug: string } | null;
}

/**
 * Contact inquiry row (for admin list/detail).
 */
export interface Inquiry {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  service: string | null;
  message: string;
  status: InquiryStatus;
  ip_hash: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Service row (for admin CRUD).
 */
export interface ServiceRow {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

/**
 * Paginated response.
 */
export interface Paginated<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
}

/**
 * Filters for admin lists.
 */
export interface BookingFilters {
  status?: BookingStatus | "all";
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface InquiryFilters {
  status?: InquiryStatus | "all";
  search?: string;
  page?: number;
  pageSize?: number;
}
