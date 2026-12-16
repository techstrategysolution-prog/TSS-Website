-- Phase 4 — follow-up to 20261216160000_admin_and_settings.sql
-- The admin policies in the first migration read auth.users from inside the
-- policy. The `authenticated` role cannot select auth.users, so those policies
-- fail when a signed-in admin uses the public client. This migration replaces
-- them with a SECURITY DEFINER helper: public.is_admin().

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

-- site_settings: replace policies
drop policy if exists "site_settings_admin_select" on public.site_settings;
drop policy if exists "site_settings_admin_insert" on public.site_settings;
drop policy if exists "site_settings_admin_update" on public.site_settings;
drop policy if exists "site_settings_admin_delete" on public.site_settings;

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

-- Defense-in-depth admin reads for bookings / inquiries (writes stay service-role)
drop policy if exists "booking_requests_admin_select" on public.booking_requests;
drop policy if exists "contact_inquiries_admin_select" on public.contact_inquiries;

create policy "booking_requests_admin_select"
  on public.booking_requests for select to authenticated
  using (public.is_admin ());

create policy "contact_inquiries_admin_select"
  on public.contact_inquiries for select to authenticated
  using (public.is_admin ());
