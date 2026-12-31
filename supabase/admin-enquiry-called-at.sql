-- Run in the Supabase SQL Editor after signing in as a project administrator.
-- Existing enquiries are unchanged; the new nullable timestamp starts empty.
alter table public.enquiries
  add column if not exists called_at timestamptz;

-- API users may update this column only; this does not grant updates to other columns.
revoke update on table public.enquiries from anon, authenticated, public;
revoke update (called_at) on table public.enquiries from anon, authenticated, public;
grant update (called_at) on table public.enquiries to authenticated;

-- Keep the update admin-only even if another permissive update policy exists.
drop policy if exists "admins can update enquiry call timestamp" on public.enquiries;
create policy "admins can update enquiry call timestamp"
  on public.enquiries
  for update
  to authenticated
  using (exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  ));

drop policy if exists "only admins update enquiry call timestamp" on public.enquiries;
create policy "only admins update enquiry call timestamp"
  on public.enquiries
  as restrictive
  for update
  to authenticated
  using (exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  ));
