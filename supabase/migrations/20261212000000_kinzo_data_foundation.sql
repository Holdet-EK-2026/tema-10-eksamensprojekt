create table public.restaurant_info (
  id boolean primary key default true check (id),
  name text not null,
  address text not null,
  phone text not null,
  email text not null,
  kitchen_closes_at time,
  transport text,
  booking_url text,
  takeaway_url text,
  instagram_url text,
  tiktok_url text
);

create table public.opening_hours (
  weekday smallint primary key check (weekday between 1 and 7),
  opens_at time,
  closes_at time,
  check ((opens_at is null and closes_at is null) or
    (opens_at is not null and closes_at is not null and opens_at < closes_at))
);

create table public.menu_categories (
  id text primary key,
  section text not null check (section in ('food', 'drinks', 'cocktails')),
  name text not null,
  note text,
  portion text,
  sort_order smallint not null check (sort_order > 0),
  is_published boolean not null default false,
  unique (section, sort_order)
);

create table public.menu_items (
  category_id text references public.menu_categories on delete cascade,
  name text,
  description text,
  price_dkk numeric(8,2) check (price_dkk >= 0),
  dietary_label text,
  is_alcohol_free boolean,
  sort_order smallint not null check (sort_order > 0),
  primary key (category_id, name),
  unique (category_id, sort_order)
);

create table public.events (
  id text primary key,
  title text not null,
  detail_title text,
  description text,
  details text,
  practical_info text,
  schedule_label text,
  event_date date,
  image_path text,
  booking_url text,
  is_published boolean not null default false
);
create index events_public_date_idx on public.events (event_date) where is_published;

create table public.special_menus (
  id text primary key,
  event_id text references public.events,
  name text not null,
  description text,
  price_dkk numeric(8,2) check (price_dkk >= 0),
  price_note text,
  allergen_note text,
  is_published boolean not null default false
);
create index special_menus_event_idx on public.special_menus (event_id);

create table public.special_menu_courses (
  menu_id text references public.special_menus on delete cascade,
  variant text default '',
  sort_order smallint check (sort_order > 0),
  name text not null,
  description text not null,
  primary key (menu_id, variant, sort_order)
);

create table public.concert_dates (
  menu_id text references public.special_menus on delete cascade,
  concert_date date,
  is_example boolean not null default false,
  primary key (menu_id, concert_date)
);

create table public.event_programs (
  event_id text references public.events on delete cascade,
  sort_order smallint check (sort_order > 0),
  title text not null,
  description text,
  -- Local restaurant time (Europe/Copenhagen).
  starts_at timestamp not null,
  ends_at timestamp not null check (ends_at > starts_at),
  menu_id text references public.special_menus,
  primary key (event_id, sort_order)
);
create index event_programs_menu_idx on public.event_programs (menu_id);

-- Public clients get read privileges only. Child rows inherit visibility.
do $$
declare
  table_name text;
begin
  foreach table_name in array array['restaurant_info','opening_hours','menu_categories',
    'menu_items','events','special_menus','special_menu_courses','concert_dates','event_programs']
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from public, anon, authenticated', table_name);
    execute format('grant select on public.%I to anon, authenticated', table_name);
  end loop;
end
$$;

create policy public_read on public.restaurant_info for select to anon, authenticated using (true);
create policy public_read on public.opening_hours for select to anon, authenticated using (true);
create policy public_read on public.menu_categories for select to anon, authenticated using (is_published);
create policy public_read on public.events for select to anon, authenticated using (is_published);
create policy public_read on public.menu_items for select to anon, authenticated
  using (exists (select 1 from public.menu_categories where id = category_id));
create policy public_read on public.special_menus for select to anon, authenticated
  using (is_published and (event_id is null or exists (select 1 from public.events where id = event_id)));
create policy public_read on public.special_menu_courses for select to anon, authenticated
  using (exists (select 1 from public.special_menus where id = menu_id));
create policy public_read on public.concert_dates for select to anon, authenticated
  using (not is_example and exists (select 1 from public.special_menus where id = menu_id));
create policy public_read on public.event_programs for select to anon, authenticated
  using (exists (select 1 from public.events where id = event_id)
    and (menu_id is null or exists (select 1 from public.special_menus where id = menu_id)));
