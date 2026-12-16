"use client";

import { useState } from "react";
import { formatDate, formatDateTime } from "@/lib/format";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import type {
  BookingWithService,
  BookingFilters,
  Paginated,
} from "@/types/admin";

interface BookingTableProps {
  initialData: Paginated<BookingWithService>;
  initialFilters: BookingFilters;
}

const STATUS_LABELS: Record<BookingWithService["status"], string> = {
  pending: "Pending",
  approved: "Approved",
  rescheduled: "Rescheduled",
  rejected: "Rejected",
};

const STATUS_VARIANTS: Record<
  BookingWithService["status"],
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  approved: "default",
  rescheduled: "outline",
  rejected: "destructive",
};

export function BookingTable({
  initialData,
  initialFilters,
}: BookingTableProps) {
  const [data, setData] = useState(initialData);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] =
    useState<BookingWithService | null>(null);

  async function fetchBookings(newFilters?: BookingFilters) {
    const mergedFilters = newFilters ?? filters;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (mergedFilters.status && mergedFilters.status !== "all")
        params.set("status", mergedFilters.status);
      if (mergedFilters.search) params.set("search", mergedFilters.search);
      if (mergedFilters.page) params.set("page", String(mergedFilters.page));
      if (mergedFilters.pageSize)
        params.set("pageSize", String(mergedFilters.pageSize));

      const res = await fetch(`/api/admin/bookings?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load");
      const json = await res.json();
      setData(json);
      setFilters(mergedFilters);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleStatusChange(status: BookingFilters["status"]) {
    fetchBookings({ ...filters, status, page: 1 });
  }

  function handleSearch(search: string) {
    fetchBookings({ ...filters, search, page: 1 });
  }

  function handlePageChange(page: number) {
    fetchBookings({ ...filters, page });
  }

  function openDetail(booking: BookingWithService) {
    setSelectedBooking(booking);
  }

  function closeDetail() {
    setSelectedBooking(null);
  }

  const totalPages = Math.ceil(data.count / (filters.pageSize ?? 20));

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label
            htmlFor="status-filter"
            className="text-ink text-sm font-medium"
          >
            Status:
          </label>
          <select
            id="status-filter"
            value={filters.status ?? "all"}
            onChange={(e) =>
              handleStatusChange(e.target.value as BookingFilters["status"])
            }
            className="bg-paper text-ink focus:outline-ink rounded-lg border px-3 py-2 text-sm focus:outline-2"
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="relative max-w-xs flex-1">
          <input
            type="search"
            placeholder="Search name, email, phone…"
            value={filters.search ?? ""}
            onChange={(e) => handleSearch(e.target.value)}
            className="bg-paper text-ink focus:outline-ink w-full rounded-lg border px-4 py-2 pl-10 text-sm focus:outline-2"
          />
          <svg
            className="text-slate absolute top-1/2 left-3 size-4 -translate-y-1/2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-stone/50">
            <tr className="text-slate text-left font-medium">
              <th className="p-3">Booking</th>
              <th className="hidden p-3 md:table-cell">Service</th>
              <th className="hidden p-3 lg:table-cell">Preferred</th>
              <th className="p-3">Status</th>
              <th className="hidden p-3 md:table-cell">Created</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-stone/50 divide-y">
            {data.data.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-slate p-8 text-center">
                  No bookings found.
                </td>
              </tr>
            ) : (
              data.data.map((booking) => (
                <tr
                  key={booking.id}
                  className="hover:bg-stone/30 cursor-pointer transition-colors"
                  onClick={() => openDetail(booking)}
                >
                  <td className="text-ink p-3 font-medium">
                    {booking.full_name}
                    <div className="text-slate mt-0.5 text-xs">
                      {booking.email}
                    </div>
                  </td>
                  <td className="text-slate hidden p-3 md:table-cell">
                    {booking.service?.name ?? "—"}
                  </td>
                  <td className="text-slate hidden p-3 lg:table-cell">
                    {formatDate(booking.preferred_date)} at{" "}
                    {booking.preferred_time}
                  </td>
                  <td className="p-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                        STATUS_VARIANTS[booking.status] === "default" &&
                          "bg-teal-text/10 text-teal-text",
                        STATUS_VARIANTS[booking.status] === "secondary" &&
                          "bg-amber/10 text-amber",
                        STATUS_VARIANTS[booking.status] === "outline" &&
                          "bg-blue/10 text-blue border-blue/30 border",
                        STATUS_VARIANTS[booking.status] === "destructive" &&
                          "bg-destructive/10 text-destructive",
                      )}
                    >
                      {STATUS_LABELS[booking.status]}
                    </span>
                  </td>
                  <td className="text-slate hidden p-3 md:table-cell">
                    {formatDate(booking.created_at)}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetail(booking);
                      }}
                      className={cn(
                        buttonVariants({ variant: "ghost", size: "sm" }),
                      )}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => handlePageChange(filters.page! - 1)}
            disabled={filters.page! <= 1 || loading}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "disabled:opacity-50",
            )}
          >
            Previous
          </button>
          <span className="text-slate text-sm">
            Page {filters.page} of {totalPages} ({data.count} total)
          </span>
          <button
            onClick={() => handlePageChange(filters.page! + 1)}
            disabled={filters.page! >= totalPages || loading}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "disabled:opacity-50",
            )}
          >
            Next
          </button>
        </div>
      )}

      {/* Detail Drawer */}
      {selectedBooking && (
        <BookingDetailDrawer
          booking={selectedBooking}
          onClose={closeDetail}
          onUpdate={fetchBookings}
        />
      )}
    </div>
  );
}

/* Detail Drawer Component */
interface BookingDetailDrawerProps {
  booking: BookingWithService;
  onClose: () => void;
  onUpdate: (filters?: BookingFilters) => Promise<void>;
}

function BookingDetailDrawer({
  booking,
  onClose,
  onUpdate,
}: BookingDetailDrawerProps) {
  const [status, setStatus] = useState(booking.status);
  const [confirmedDate, setConfirmedDate] = useState(
    booking.confirmed_date ?? "",
  );
  const [confirmedTime, setConfirmedTime] = useState(
    booking.confirmed_time ?? "",
  );
  const [adminNotes, setAdminNotes] = useState(booking.admin_notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    if (
      (status === "approved" || status === "rescheduled") &&
      (!confirmedDate || !confirmedTime)
    ) {
      setError(
        "Confirmed date and time are required for approved/rescheduled bookings",
      );
      return;
    }
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/bookings/" + booking.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          confirmedDate: confirmedDate || null,
          confirmedTime: confirmedTime || null,
          adminNotes: adminNotes || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update");
      }
      onUpdate();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  }

  const needsConfirmed = status === "approved" || status === "rescheduled";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      onClick={onClose}
    >
      <div
        className="bg-paper max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-lg shadow-xl sm:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-paper sticky top-0 flex items-center justify-between border-b p-4">
          <h2 className="text-ink text-lg font-semibold">Booking Details</h2>
          <button
            onClick={onClose}
            className="text-slate hover:text-ink p-1"
            aria-label="Close"
          >
            <svg
              className="size-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="space-y-6 p-4">
          {/* Booking Info */}
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate">Name</dt>
              <dd className="text-ink font-medium">{booking.full_name}</dd>
            </div>
            <div>
              <dt className="text-slate">Email</dt>
              <dd className="text-ink font-medium">{booking.email}</dd>
            </div>
            <div>
              <dt className="text-slate">Phone</dt>
              <dd className="text-ink font-medium">{booking.phone}</dd>
            </div>
            <div>
              <dt className="text-slate">Service</dt>
              <dd className="text-ink font-medium">
                {booking.service?.name ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-slate">Preferred</dt>
              <dd className="text-ink font-medium">
                {formatDate(booking.preferred_date)} at {booking.preferred_time}
              </dd>
            </div>
            <div>
              <dt className="text-slate">Confirmed</dt>
              <dd className="text-ink font-medium">
                {booking.confirmed_date
                  ? `${formatDate(booking.confirmed_date)} at ${booking.confirmed_time}`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-slate">Created</dt>
              <dd className="text-ink font-medium">
                {formatDateTime(booking.created_at)}
              </dd>
            </div>
            <div>
              <dt className="text-slate">Status</dt>
              <dd className="text-ink font-medium">
                {STATUS_LABELS[booking.status]}
              </dd>
            </div>
          </dl>

          {/* Notes */}
          <div>
            <label
              htmlFor="admin-notes"
              className="text-ink mb-1 block text-sm font-medium"
            >
              Admin Notes
            </label>
            <textarea
              id="admin-notes"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={3}
              className="bg-paper text-ink focus:outline-ink w-full rounded-lg border px-3 py-2 text-sm focus:outline-2"
              placeholder="Internal notes (visible to admin only)"
            />
          </div>

          {/* Status Update */}
          <fieldset>
            <legend className="text-ink mb-2 block text-sm font-medium">
              Update Status
            </legend>
            <div className="mb-3 flex flex-wrap gap-2">
              {(
                ["pending", "approved", "rescheduled", "rejected"] as const
              ).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                    status === s
                      ? "bg-ink text-paper"
                      : "bg-stone text-ink hover:bg-stone/80",
                  )}
                >
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>

            {needsConfirmed && (
              <div className="mb-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="confirmed-date"
                    className="text-ink mb-1 block text-sm font-medium"
                  >
                    Confirmed Date *
                  </label>
                  <input
                    id="confirmed-date"
                    type="date"
                    value={confirmedDate}
                    onChange={(e) => setConfirmedDate(e.target.value)}
                    required
                    className="bg-paper text-ink focus:outline-ink w-full rounded-lg border px-3 py-2 text-sm focus:outline-2"
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirmed-time"
                    className="text-ink mb-1 block text-sm font-medium"
                  >
                    Confirmed Time *
                  </label>
                  <input
                    id="confirmed-time"
                    type="time"
                    value={confirmedTime}
                    onChange={(e) => setConfirmedTime(e.target.value)}
                    required
                    className="bg-paper text-ink focus:outline-ink w-full rounded-lg border px-3 py-2 text-sm focus:outline-2"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="text-destructive mb-3 text-sm" role="alert">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className={cn(
                  buttonVariants({ variant: "outline", size: "cta" }),
                )}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className={cn(
                  buttonVariants({ size: "cta" }),
                  "disabled:opacity-50",
                )}
              >
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </fieldset>

          {/* Original Message */}
          {booking.message && (
            <div className="border-t pt-4">
              <h3 className="text-ink mb-2 text-sm font-medium">
                Visitor Message
              </h3>
              <p className="text-slate text-sm whitespace-pre-wrap">
                {booking.message}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
