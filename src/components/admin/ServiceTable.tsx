"use client";

import { useState } from "react";
import { formatDate } from "@/lib/format";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import type { ServiceRow } from "@/types/admin";

interface ServiceTableProps {
  initialData: ServiceRow[];
}

export function ServiceTable({ initialData }: ServiceTableProps) {
  const [data, setData] = useState<ServiceRow[]>(initialData);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ServiceRow>>({});
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    slug: "",
    name: "",
    summary: "",
    sort_order: 0,
    is_published: true,
  });
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function fetchServices() {
    setLoading("fetch");
    try {
      const res = await fetch("/api/admin/services");
      if (!res.ok) throw new Error("Failed to load");
      const json = await res.json();
      setData(json.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load services");
    } finally {
      setLoading(null);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading("create");
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create");
      }
      setCreating(false);
      setCreateForm({
        slug: "",
        name: "",
        summary: "",
        sort_order: 0,
        is_published: true,
      });
      await fetchServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create");
    } finally {
      setLoading(null);
    }
  }

  function startEdit(service: ServiceRow) {
    setEditingId(service.id);
    setEditForm({
      slug: service.slug,
      name: service.name,
      summary: service.summary ?? "",
      sort_order: service.sort_order,
      is_published: service.is_published,
    });
  }

  async function handleUpdate(id: string, e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(id);
    try {
      const res = await fetch(`/api/admin/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update");
      }
      setEditingId(null);
      await fetchServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setLoading(null);
    }
  }

  async function handleDelete(id: string) {
    if (
      !confirm(
        "Unpublish this service? It will no longer appear on the website. Existing bookings will keep the reference.",
      )
    )
      return;
    setError("");
    setLoading(id);
    try {
      const res = await fetch(`/api/admin/services/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to unpublish");
      }
      await fetchServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to unpublish");
    } finally {
      setLoading(null);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm({});
  }

  return (
    <div className="space-y-6">
      {/* Create Form */}
      <details
        open={creating}
        onToggle={() => setCreating(!creating)}
        className="group"
      >
        <summary className="text-ink hover:text-teal-text flex cursor-pointer items-center gap-2 text-sm font-medium">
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          <span>Add New Service</span>
          {creating && (
            <span className="text-slate text-xs">(click to cancel)</span>
          )}
        </summary>
        <form
          onSubmit={handleCreate}
          className="bg-stone/50 mt-4 space-y-4 rounded-lg p-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="create-slug"
                className="text-ink mb-1 block text-sm font-medium"
              >
                Slug *
              </label>
              <input
                id="create-slug"
                type="text"
                value={createForm.slug}
                onChange={(e) =>
                  setCreateForm({ ...createForm, slug: e.target.value })
                }
                required
                className="bg-paper text-ink focus:outline-ink w-full rounded-lg border px-3 py-2 text-sm focus:outline-2"
                placeholder="e.g., web-design-development"
              />
            </div>
            <div>
              <label
                htmlFor="create-name"
                className="text-ink mb-1 block text-sm font-medium"
              >
                Name *
              </label>
              <input
                id="create-name"
                type="text"
                value={createForm.name}
                onChange={(e) =>
                  setCreateForm({ ...createForm, name: e.target.value })
                }
                required
                className="bg-paper text-ink focus:outline-ink w-full rounded-lg border px-3 py-2 text-sm focus:outline-2"
                placeholder="e.g., Web Design & Development"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="create-summary"
              className="text-ink mb-1 block text-sm font-medium"
            >
              Summary
            </label>
            <textarea
              id="create-summary"
              value={createForm.summary}
              onChange={(e) =>
                setCreateForm({ ...createForm, summary: e.target.value })
              }
              rows={2}
              className="bg-paper text-ink focus:outline-ink w-full rounded-lg border px-3 py-2 text-sm focus:outline-2"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="create-sort"
                className="text-ink mb-1 block text-sm font-medium"
              >
                Sort Order
              </label>
              <input
                id="create-sort"
                type="number"
                value={createForm.sort_order}
                onChange={(e) =>
                  setCreateForm({
                    ...createForm,
                    sort_order: parseInt(e.target.value, 10),
                  })
                }
                className="bg-paper text-ink focus:outline-ink w-full rounded-lg border px-3 py-2 text-sm focus:outline-2"
              />
            </div>
            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={createForm.is_published}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      is_published: e.target.checked,
                    })
                  }
                  className="border-slate text-ink focus:ring-ink rounded"
                />
                <span className="text-ink text-sm">Published</span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCreating(false)}
              className={cn(
                buttonVariants({ variant: "outline", size: "cta" }),
              )}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading === "create"}
              className={cn(
                buttonVariants({ size: "cta" }),
                "disabled:opacity-50",
              )}
            >
              {loading === "create" ? "Creating…" : "Create Service"}
            </button>
          </div>
        </form>
      </details>

      {error && (
        <div
          className="bg-destructive/10 border-destructive/30 text-destructive rounded-lg border p-4 text-sm"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Services Table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-stone/50">
            <tr className="text-slate text-left font-medium">
              <th className="p-3">Service</th>
              <th className="hidden p-3 md:table-cell">Summary</th>
              <th className="p-3">Order</th>
              <th className="p-3">Status</th>
              <th className="hidden p-3 md:table-cell">Created</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-stone/50 divide-y">
            {data.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-slate p-8 text-center">
                  No services yet.
                </td>
              </tr>
            ) : (
              data.map((service) => (
                <tr
                  key={service.id}
                  className={
                    editingId === service.id
                      ? "bg-teal-text/5"
                      : "hover:bg-stone/30"
                  }
                >
                  {editingId === service.id ? (
                    <td colSpan={6} className="p-4">
                      <form
                        onSubmit={(e) => handleUpdate(service.id, e)}
                        className="space-y-3"
                      >
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`edit-slug-${service.id}`}
                              className="text-slate mb-0.5 block text-xs font-medium"
                            >
                              Slug
                            </label>
                            <input
                              id={`edit-slug-${service.id}`}
                              type="text"
                              value={editForm.slug}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  slug: e.target.value,
                                })
                              }
                              required
                              className="bg-paper text-ink focus:outline-ink w-full rounded border px-2 py-1.5 text-sm focus:outline-1"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`edit-name-${service.id}`}
                              className="text-slate mb-0.5 block text-xs font-medium"
                            >
                              Name
                            </label>
                            <input
                              id={`edit-name-${service.id}`}
                              type="text"
                              value={editForm.name}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  name: e.target.value,
                                })
                              }
                              required
                              className="bg-paper text-ink focus:outline-ink w-full rounded border px-2 py-1.5 text-sm focus:outline-1"
                            />
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor={`edit-summary-${service.id}`}
                            className="text-slate mb-0.5 block text-xs font-medium"
                          >
                            Summary
                          </label>
                          <textarea
                            id={`edit-summary-${service.id}`}
                            value={editForm.summary ?? ""}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                summary: e.target.value,
                              })
                            }
                            rows={2}
                            className="bg-paper text-ink focus:outline-ink w-full rounded border px-2 py-1.5 text-sm focus:outline-1"
                          />
                        </div>
                        <div className="flex flex-wrap items-end gap-3">
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`edit-sort-${service.id}`}
                              className="text-slate text-xs"
                            >
                              Sort Order
                            </label>
                            <input
                              id={`edit-sort-${service.id}`}
                              type="number"
                              value={editForm.sort_order}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  sort_order: parseInt(e.target.value, 10),
                                })
                              }
                              className="bg-paper text-ink focus:outline-ink w-20 rounded border px-2 py-1.5 text-sm focus:outline-1"
                            />
                          </div>
                          <label className="flex cursor-pointer items-center gap-2">
                            <input
                              type="checkbox"
                              checked={editForm.is_published}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  is_published: e.target.checked,
                                })
                              }
                              className="border-slate text-ink focus:ring-ink rounded"
                            />
                            <span className="text-ink text-sm">Published</span>
                          </label>
                          <div className="ml-auto flex gap-2">
                            <button
                              type="button"
                              onClick={cancelEdit}
                              className={cn(
                                buttonVariants({
                                  variant: "ghost",
                                  size: "sm",
                                }),
                              )}
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={loading === service.id}
                              className={cn(
                                buttonVariants({ size: "sm" }),
                                "disabled:opacity-50",
                              )}
                            >
                              {loading === service.id ? "Saving…" : "Save"}
                            </button>
                          </div>
                        </div>
                      </form>
                    </td>
                  ) : (
                    <>
                      <td className="p-3">
                        <div className="text-ink font-medium">
                          {service.name}
                        </div>
                        <div className="text-slate font-mono text-xs">
                          {service.slug}
                        </div>
                      </td>
                      <td className="text-slate line-clamp-1 hidden p-3 md:table-cell">
                        {service.summary ?? "—"}
                      </td>
                      <td className="text-ink p-3 font-mono">
                        {service.sort_order}
                      </td>
                      <td className="p-3">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                            service.is_published
                              ? "bg-teal-text/10 text-teal-text"
                              : "bg-stone text-slate",
                          )}
                        >
                          {service.is_published ? "Published" : "Hidden"}
                        </span>
                      </td>
                      <td className="text-slate hidden p-3 md:table-cell">
                        {formatDate(service.created_at)}
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => startEdit(service)}
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "sm" }),
                            )}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(service.id)}
                            disabled={loading === service.id}
                            className={cn(
                              buttonVariants({
                                variant: service.is_published
                                  ? "ghost"
                                  : "destructive",
                                size: "sm",
                              }),
                              "disabled:opacity-50",
                            )}
                          >
                            {service.is_published ? "Unpublish" : "Delete"}
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
