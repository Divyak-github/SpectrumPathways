create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  parent_name text not null,
  email text,
  phone text not null,
  child_age text,
  concern text,
  source text
);

create table public.admins (user_id uuid primary key references auth.users(id));

alter table public.enquiries enable row level security;
alter table public.admins enable row level security;

-- Anyone can submit an enquiry; only listed admins can read them.
create policy "public can insert" on public.enquiries for insert to anon, authenticated with check (true);
create policy "admins can read" on public.enquiries for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));
create policy "admins read own row" on public.admins for select to authenticated using (user_id = auth.uid());
