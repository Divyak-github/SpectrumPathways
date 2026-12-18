-- Run once in the Supabase SQL Editor (paste the contents, not the file path). Safe to run twice.
-- Needs the admins table from schema.sql.

create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

alter table public.site_content
  drop constraint if exists content_size,
  add constraint content_size check (octet_length(value::text) <= 100000);

alter table public.site_content enable row level security;

drop policy if exists "anyone can read content" on public.site_content;
create policy "anyone can read content" on public.site_content
  for select to anon, authenticated using (true);

drop policy if exists "admins can write content" on public.site_content;
create policy "admins can write content" on public.site_content
  for all to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;

-- Image storage: public bucket, only admins can add, replace or remove files
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "admins read site images" on storage.objects;
create policy "admins read site images" on storage.objects for select to authenticated
  using (bucket_id = 'site-images' and exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "admins upload site images" on storage.objects;
create policy "admins upload site images" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-images' and exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "admins update site images" on storage.objects;
create policy "admins update site images" on storage.objects for update to authenticated
  using (bucket_id = 'site-images' and exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (bucket_id = 'site-images' and exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "admins delete site images" on storage.objects;
create policy "admins delete site images" on storage.objects for delete to authenticated
  using (bucket_id = 'site-images' and exists (select 1 from public.admins a where a.user_id = auth.uid()));
