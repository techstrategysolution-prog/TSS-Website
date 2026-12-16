import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import type { UserWithRole } from "@/lib/auth/types";

/**
 * Error thrown when an admin-only operation has no valid admin session.
 * `status` maps directly to the HTTP response in API route handlers.
 */
export class AuthError extends Error {
  readonly status: 401 | 403;

  constructor(status: 401 | 403, message?: string) {
    super(
      message ??
        (status === 401 ? "Authentication required" : "Admin access required"),
    );
    this.name = "AuthError";
    this.status = status;
  }
}

/**
 * SSR-compatible Supabase client for Server Components and Server Actions.
 * Uses the publishable key (safe for browser) but runs on the server.
 * Session is stored in HTTP-only cookies via `@supabase/ssr`.
 */
export async function createAuthClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing Supabase public env vars");
  }
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options),
        );
      },
    },
  });
}

/**
 * Get the current user (if any) from the SSR session.
 * Returns `null` if not authenticated.
 */
export async function getUser(): Promise<UserWithRole | null> {
  const supabase = await createAuthClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const role = user.app_metadata?.role === "admin" ? "admin" : undefined;
  return { id: user.id, email: user.email ?? "", role };
}

/**
 * Require an authenticated admin. Throws `AuthError` otherwise.
 * Use at the top of every admin-only Server Action and route handler.
 */
export async function requireAdmin(): Promise<UserWithRole> {
  const supabase = await createAuthClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new AuthError(401);
  }
  if (user.app_metadata?.role !== "admin") {
    throw new AuthError(403);
  }
  return { id: user.id, email: user.email ?? "", role: "admin" };
}

/**
 * Admin-only Supabase client (service-role key) — bypasses RLS.
 * The `server-only` import in `@/lib/supabase/server` prevents client-bundle leakage.
 */
export { createAdminClient } from "@/lib/supabase/server";
