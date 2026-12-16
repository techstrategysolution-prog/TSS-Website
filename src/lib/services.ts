import { cacheLife, cacheTag } from "next/cache";

import { createPublicClient } from "@/lib/supabase/client";

export type PublishedService = {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
};

/**
 * Published services for /book and the /contact interest select.
 * Uses the publishable key, so RLS (published-only) is exercised on every
 * read — the same path visitors get.
 *
 * Cache Components (`cacheComponents: true`) requires data fetches to be
 * explicitly cached; without this the /book and /contact prerenders fail.
 * `hours` matches how often the service list actually changes, and the
 * `services` tag lets the admin dashboard invalidate it on publish (P4).
 */
export async function getPublishedServices(): Promise<{
  services: PublishedService[];
  failed: boolean;
}> {
  "use cache";
  cacheLife("hours");
  cacheTag("services");

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("services")
      .select("id, slug, name, summary")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (error) {
      console.error("[services] query failed:", error.message);
      return { services: [], failed: true };
    }
    return { services: (data ?? []) as PublishedService[], failed: false };
  } catch (error) {
    console.error("[services] client error:", error);
    return { services: [], failed: true };
  }
}
