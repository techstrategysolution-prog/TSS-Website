/**
 * Admin authentication types.
 * The `role` lives in `app_metadata` (set via Supabase dashboard or admin API).
 */

export type UserRole = "admin" | "user" | undefined;

export interface UserWithRole {
  id: string;
  email: string;
  role: UserRole;
}

export interface AdminSession {
  user: UserWithRole;
  accessToken: string;
}
