-- Phase 4 — Administration: site_settings + admin-read RLS (defense in depth)
-- Admin role lives in auth.users.raw_app_meta_data->>'role' = 'admin'.
-- Server-side admin code uses the service-role client (bypasses RLS); the
-- policies here let an authenticated admin read with the public client too.

-- ---------------------------------------------------------------------------
-- is_admin() — SECURITY DEFINER so a policy can read auth.users metadata
-- without granting table access. Fixed search_path per Supabase guidance.
create or replace function public.is_admin ()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and u.raw_app_meta_data ->> 'role' = 'admin'
  );
$$;

revoke all on function public.is_admin () from public;
grant execute on function public.is_admin () to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- site_settings — simple key/value store for runtime config
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}',
  description text,
  updated_at timestamptz not null default now()
);

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at ();

-- ---------------------------------------------------------------------------
-- RLS: site_settings — admin only; anon has no policy (default deny)
-- ---------------------------------------------------------------------------
alter table public.site_settings enable row level security;

create policy "site_settings_admin_select"
  on public.site_settings for select to authenticated
  using (public.is_admin ());

create policy "site_settings_admin_insert"
  on public.site_settings for insert to authenticated
  with check (public.is_admin ());

create policy "site_settings_admin_update"
  on public.site_settings for update to authenticated
  using (public.is_admin ())
  with check (public.is_admin ());

create policy "site_settings_admin_delete"
  on public.site_settings for delete to authenticated
  using (public.is_admin ());

-- ---------------------------------------------------------------------------
-- Defense-in-depth: authenticated admins may SELECT bookings / inquiries.
-- Writes stay service-role only (no insert/update/delete policies).
-- ---------------------------------------------------------------------------
create policy "booking_requests_admin_select"
  on public.booking_requests for select to authenticated
  using (public.is_admin ());

create policy "contact_inquiries_admin_select"
  on public.contact_inquiries for select to authenticated
  using (public.is_admin ());

-- ---------------------------------------------------------------------------
-- Data API exposure for site_settings
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant select on public.site_settings to authenticated, service_role;
grant insert, update, delete on public.site_settings to service_role;

-- ---------------------------------------------------------------------------
-- Seed default settings (idempotent)
-- ---------------------------------------------------------------------------
insert into public.site_settings (key, value, description)
values
  ('site_name', '"Tech Strategy Solution"', 'Site name used in emails and meta'),
  ('contact_email', '"techstrategysolution@gmail.com"', 'Admin notification recipient')
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- Creating the first admin (manual step, not stored in the repo):
--   1. Supabase dashboard → Authentication → Users → Add user
--      (email techstrategysolution@gmail.com, strong password, auto-confirm).
--   2. Run SQL to grant the admin role:
--      update auth.users
--      set raw_app_meta_data = jsonb_set(
--        coalesce(raw_app_meta_data, '{}'), '{role}', '"admin"'
--      )
--      where email = 'techstrategysolution@gmail.com';
-- ---------------------------------------------------------------------------
