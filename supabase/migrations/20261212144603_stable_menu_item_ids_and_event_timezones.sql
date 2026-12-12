-- Permanent identities for existing menu items and Copenhagen event times.
-- Replay version: also permits an empty database before seed.sql runs.
-- Live migration additionally required the audited 84 existing rows.
do $$
begin
  if exists (select 1 from public.menu_items) and (
     (select count(*) from public.menu_items) <> 84
     or (select md5(string_agg(category_id||':'||sort_order||':'||name,'|' order by category_id,sort_order)) from public.menu_items) <> 'ff6ce6f91f0ea2e5d000912765bd4165')
  then raise exception 'Menu data changed since audit; abort migration'; end if;
  if exists (select 1 from pg_constraint where confrelid='public.menu_items'::regclass)
  then raise exception 'Unexpected foreign key referencing menu_items'; end if;
end $$;

alter table public.menu_items add column id uuid;
update public.menu_items set id = md5(category_id || ':' || name)::uuid;
alter table public.menu_items alter column id set default gen_random_uuid(), alter column id set not null;
alter table public.menu_items drop constraint menu_items_pkey,
  add constraint menu_items_pkey primary key (id),
  add constraint menu_items_category_id_name_key unique (category_id, name);

alter table public.event_programs
  alter column starts_at type timestamptz using starts_at at time zone 'Europe/Copenhagen',
  alter column ends_at type timestamptz using ends_at at time zone 'Europe/Copenhagen';
