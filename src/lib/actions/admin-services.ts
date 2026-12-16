"use server";

import { requireAdmin, createAdminClient } from "@/lib/auth/server";
import {
  serviceCreateSchema,
  serviceUpdateSchema,
} from "@/lib/validation/admin";
import type {
  ServiceCreateInput,
  ServiceUpdateInput,
} from "@/lib/validation/admin";

import type { ServiceRow } from "@/types/admin";

/**
 * Fetch all services for admin management (no pagination — ten catalogue rows).
 */
export async function getServicesAdmin(): Promise<ServiceRow[]> {
  await requireAdmin();

  const admin = createAdminClient();

  const { data, error } = await admin
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[admin-services] fetch failed:", error.message);
    throw new Error("Failed to load services");
  }

  return (data as ServiceRow[]) ?? [];
}

/**
 * Create a new service row.
 */
export async function createService(
  input: ServiceCreateInput,
): Promise<
  { success: true; service: ServiceRow } | { success: false; error: string }
> {
  await requireAdmin();

  const parsed = serviceCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid service",
    };
  }

  const admin = createAdminClient();

  const { data, error } = await admin
    .from("services")
    .insert({
      slug: parsed.data.slug,
      name: parsed.data.name,
      summary: parsed.data.summary ?? null,
      sort_order: parsed.data.sort_order,
      is_published: parsed.data.is_published,
    })
    .select()
    .single();

  if (error) {
    console.error("[admin-services] create failed:", error.message);
    if (error.code === "23505") {
      return { success: false, error: "Slug already exists" };
    }
    return { success: false, error: "Failed to create service" };
  }

  return { success: true, service: data as ServiceRow };
}

/**
 * Update an existing service row.
 * Slug changes are blocked when booking requests reference the service.
 */
export async function updateService(
  id: string,
  input: ServiceUpdateInput,
): Promise<
  { success: true; service: ServiceRow } | { success: false; error: string }
> {
  await requireAdmin();

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return { success: false, error: "Invalid service id" };
  }

  const parsed = serviceUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid service update",
    };
  }

  const admin = createAdminClient();

  if (parsed.data.slug) {
    const { data: current } = await admin
      .from("services")
      .select("slug")
      .eq("id", id)
      .single();

    if (current && current.slug !== parsed.data.slug) {
      const { count } = await admin
        .from("booking_requests")
        .select("id", { count: "exact", head: true })
        .eq("service_id", id);

      if (count && count > 0) {
        return {
          success: false,
          error:
            "Cannot change slug — existing bookings reference this service",
        };
      }
    }
  }

  const update: Record<string, unknown> = {};
  if (parsed.data.slug !== undefined) update.slug = parsed.data.slug;
  if (parsed.data.name !== undefined) update.name = parsed.data.name;
  if (parsed.data.summary !== undefined)
    update.summary = parsed.data.summary ?? null;
  if (parsed.data.sort_order !== undefined)
    update.sort_order = parsed.data.sort_order;
  if (parsed.data.is_published !== undefined)
    update.is_published = parsed.data.is_published;

  const { data, error } = await admin
    .from("services")
    .update(update)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[admin-services] update failed:", error.message);
    if (error.code === "23505") {
      return { success: false, error: "Slug already exists" };
    }
    return { success: false, error: "Failed to update service" };
  }

  return { success: true, service: data as ServiceRow };
}

/**
 * Delete a service. Services referenced by bookings are unpublished instead
 * of deleted, so booking history keeps its reference.
 */
export async function deleteService(
  id: string,
  hardDelete = false,
): Promise<{ success: true } | { success: false; error: string }> {
  await requireAdmin();

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return { success: false, error: "Invalid service id" };
  }

  const admin = createAdminClient();

  const { count } = await admin
    .from("booking_requests")
    .select("id", { count: "exact", head: true })
    .eq("service_id", id);

  if (count && count > 0) {
    if (hardDelete) {
      return {
        success: false,
        error:
          "Cannot delete — existing bookings reference this service. Unpublish it instead.",
      };
    }
    const { error } = await admin
      .from("services")
      .update({ is_published: false })
      .eq("id", id);

    if (error) {
      console.error("[admin-services] soft delete failed:", error.message);
      return { success: false, error: "Failed to unpublish service" };
    }
    return { success: true };
  }

  const { error } = await admin.from("services").delete().eq("id", id);

  if (error) {
    console.error("[admin-services] delete failed:", error.message);
    return { success: false, error: "Failed to delete service" };
  }

  return { success: true };
}
