-- Run once in the Supabase SQL Editor (paste the contents, not the file path). Safe to run twice.
-- Run intake.sql first.

-- 1. Limit what the public form can insert (stops oversized or junk submissions)
alter table public.intake_forms
  drop constraint if exists intake_limits,
  add constraint intake_limits check (
    char_length(child_first_name) between 1 and 200 and
    char_length(child_last_name)  between 1 and 200 and
    char_length(guardian_name)    between 1 and 200 and
    char_length(guardian_phone)   between 6 and 50 and
    char_length(guardian_email)   between 5 and 254 and
    child_dob >= date '1990-01-01' and
    cardinality(services) between 1 and 10 and
    octet_length(data::text) <= 60000
  );

-- 2. Access log: who opened the intake list and when. Nobody can read it through the API;
--    view it in the SQL Editor with:  select * from public.intake_access_log order by at desc;
create table if not exists public.intake_access_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid,
  email text,
  action text not null,
  row_count int
);
alter table public.intake_access_log enable row level security;
revoke all on public.intake_access_log from anon, authenticated;

-- 3. All reads of intake forms go through this function: admins only, and every read is logged
create or replace function public.list_intake_forms()
returns setof public.intake_forms
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = auth.uid()) then
    raise exception 'not authorised' using errcode = '42501';
  end if;
  insert into public.intake_access_log (user_id, email, action, row_count)
    values (auth.uid(), auth.jwt() ->> 'email', 'list_intake_forms', (select count(*) from public.intake_forms));
  return query select * from public.intake_forms order by created_at desc;
end;
$$;

revoke all on function public.list_intake_forms() from public, anon;
grant execute on function public.list_intake_forms() to authenticated;

-- 4. Block direct table reads, so the function above is the only way in
revoke select on public.intake_forms from anon, authenticated;
