-- Run once in the Supabase SQL Editor (paste the contents, not the file path)
create table public.intake_forms (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  child_first_name text not null,
  child_last_name text not null,
  child_dob date not null,
  guardian_name text not null,
  guardian_phone text not null,
  guardian_email text not null,
  services text[] not null default '{}',
  referral_source text,
  funding text,
  consented boolean not null default false,
  data jsonb not null default '{}'
);

alter table public.intake_forms enable row level security;

create policy "public can submit intake" on public.intake_forms
  for insert to anon, authenticated with check (consented = true);

create policy "admins can read intake" on public.intake_forms
  for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

grant insert on public.intake_forms to anon, authenticated;
grant select on public.intake_forms to authenticated;
