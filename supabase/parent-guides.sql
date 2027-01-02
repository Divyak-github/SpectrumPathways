-- Run after schema.sql. Drafts are never stored in the publicly readable site_content table.
create table if not exists public.parent_guides (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 100),
  title text not null,
  topic text not null check (topic in ('Starting out', 'At home', 'At school', 'NDIS')),
  summary text not null,
  introduction text not null,
  tips jsonb not null default '[]'::jsonb check (jsonb_typeof(tips) = 'array'),
  note text not null default '',
  checklist jsonb not null default '[]'::jsonb check (jsonb_typeof(checklist) = 'array'),
  image text not null,
  image_alt text not null default '',
  share_image text not null,
  month text not null,
  position integer not null default 0,
  visible boolean not null default false
);

alter table public.parent_guides enable row level security;
drop policy if exists "public reads visible guides" on public.parent_guides;
create policy "public reads visible guides" on public.parent_guides for select to anon, authenticated using (visible);
drop policy if exists "admins manage guides" on public.parent_guides;
create policy "admins manage guides" on public.parent_guides for all to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));
grant select on public.parent_guides to anon, authenticated;
grant insert, update, delete on public.parent_guides to authenticated;
