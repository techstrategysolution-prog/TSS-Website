"use client";

import { useState } from "react";
import { formatDate, formatDateTime } from "@/lib/format";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import type { Inquiry, InquiryFilters, Paginated } from "@/types/admin";

interface InquiryTableProps {
  initialData: Paginated<Inquiry>;
  initialFilters: InquiryFilters;
}

const STATUS_LABELS: Record<Inquiry["status"], string> = {
  new: "New",
  read: "Read",
  replied: "Replied",
  archived: "Archived",
};

const STATUS_VARIANTS: Record<
  Inquiry["status"],
  "default" | "secondary" | "destructive" | "outline"
> = {
  new: "default",
  read: "secondary",
  replied: "outline",
  archived: "destructive",
};

export function InquiryTable({
  initialData,
  initialFilters,
}: InquiryTableProps) {
  const [data, setData] = useState(initialData);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  async function fetchInquiries(newFilters?: InquiryFilters) {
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

      const res = await fetch(`/api/admin/inquiries?${params.toString()}`);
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

  function handleStatusChange(status: InquiryFilters["status"]) {
    fetchInquiries({ ...filters, status, page: 1 });
  }

  function handleSearch(search: string) {
    fetchInquiries({ ...filters, search, page: 1 });
  }

  function handlePageChange(page: number) {
    fetchInquiries({ ...filters, page });
  }

  function openDetail(inquiry: Inquiry) {
    setSelectedInquiry(inquiry);
  }

  function closeDetail() {
    setSelectedInquiry(null);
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
              handleStatusChange(e.target.value as InquiryFilters["status"])
            }
            className="bg-paper text-ink focus:outline-ink rounded-lg border px-3 py-2 text-sm focus:outline-2"
          >
            <option value="all">All</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="relative max-w-xs flex-1">
          <input
            type="search"
            placeholder="Search name, email, phone, service…"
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
              <th className="p-3">Inquiry</th>
              <th className="hidden p-3 md:table-cell">Service</th>
              <th className="p-3">Status</th>
              <th className="hidden p-3 md:table-cell">Created</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-stone/50 divide-y">
            {data.data.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-slate p-8 text-center">
                  No inquiries found.
                </td>
              </tr>
            ) : (
              data.data.map((inquiry) => (
                <tr
                  key={inquiry.id}
                  className="hover:bg-stone/30 cursor-pointer transition-colors"
                  onClick={() => openDetail(inquiry)}
                >
                  <td className="text-ink p-3 font-medium">
                    {inquiry.full_name}
                    <div className="text-slate mt-0.5 text-xs">
                      {inquiry.email}
                    </div>
                  </td>
                  <td className="text-slate hidden p-3 md:table-cell">
                    {inquiry.service ?? "—"}
                  </td>
                  <td className="p-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                        STATUS_VARIANTS[inquiry.status] === "default" &&
                          "bg-teal-text/10 text-teal-text",
                        STATUS_VARIANTS[inquiry.status] === "secondary" &&
                          "bg-amber/10 text-amber",
                        STATUS_VARIANTS[inquiry.status] === "outline" &&
                          "bg-blue/10 text-blue border-blue/30 border",
                        STATUS_VARIANTS[inquiry.status] === "destructive" &&
                          "bg-destructive/10 text-destructive",
                      )}
                    >
                      {STATUS_LABELS[inquiry.status]}
                    </span>
                  </td>
                  <td className="text-slate hidden p-3 md:table-cell">
                    {formatDate(inquiry.created_at)}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetail(inquiry);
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
      {selectedInquiry && (
        <InquiryDetailDrawer
          inquiry={selectedInquiry}
          onClose={closeDetail}
          onUpdate={fetchInquiries}
        />
      )}
    </div>
  );
}

/* Detail Drawer Component */
interface InquiryDetailDrawerProps {
  inquiry: Inquiry;
  onClose: () => void;
  onUpdate: (filters?: InquiryFilters) => Promise<void>;
}

function InquiryDetailDrawer({
  inquiry,
  onClose,
  onUpdate,
}: InquiryDetailDrawerProps) {
  const [status, setStatus] = useState(inquiry.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/inquiries/" + inquiry.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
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
          <h2 className="text-ink text-lg font-semibold">Inquiry Details</h2>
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
          {/* Inquiry Info */}
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate">Name</dt>
              <dd className="text-ink font-medium">{inquiry.full_name}</dd>
            </div>
            <div>
              <dt className="text-slate">Email</dt>
              <dd className="text-ink font-medium">{inquiry.email}</dd>
            </div>
            <div>
              <dt className="text-slate">Phone</dt>
              <dd className="text-ink font-medium">{inquiry.phone}</dd>
            </div>
            <div>
              <dt className="text-slate">Service of Interest</dt>
              <dd className="text-ink font-medium">{inquiry.service ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-slate">Created</dt>
              <dd className="text-ink font-medium">
                {formatDateTime(inquiry.created_at)}
              </dd>
            </div>
            <div>
              <dt className="text-slate">Status</dt>
              <dd className="text-ink font-medium">
                {STATUS_LABELS[inquiry.status]}
              </dd>
            </div>
          </dl>

          {/* Status Update */}
          <fieldset>
            <legend className="text-ink mb-2 block text-sm font-medium">
              Update Status
            </legend>
            <div className="mb-3 flex flex-wrap gap-2">
              {(["new", "read", "replied", "archived"] as const).map((s) => (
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

          {/* Message */}
          <div className="border-t pt-4">
            <h3 className="text-ink mb-2 text-sm font-medium">Message</h3>
            <p className="text-slate text-sm whitespace-pre-wrap">
              {inquiry.message}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
