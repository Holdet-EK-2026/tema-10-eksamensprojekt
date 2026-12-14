create table public.royal_arena_concerts (
  ticketmaster_id text primary key,
  concert_date date not null,
  concert_time time,
  name text not null check (btrim(name) <> '')
);

create index royal_arena_concerts_date_idx
  on public.royal_arena_concerts (concert_date);

alter table public.royal_arena_concerts enable row level security;
revoke all on public.royal_arena_concerts from public, anon, authenticated;
grant select on public.royal_arena_concerts to anon, authenticated;
grant select, insert, delete on public.royal_arena_concerts to service_role;
create policy public_upcoming_concerts on public.royal_arena_concerts
  for select to anon, authenticated
  using (concert_date >= (now() at time zone 'Europe/Copenhagen')::date);

-- Replace only after a complete fetch. Both operations are in one transaction.
create function public.replace_royal_arena_concerts(concerts jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  lock table public.royal_arena_concerts in share row exclusive mode;
  delete from public.royal_arena_concerts;
  insert into public.royal_arena_concerts (ticketmaster_id, concert_date, concert_time, name)
  select ticketmaster_id, concert_date, concert_time, name
  from jsonb_to_recordset(concerts)
    as event(ticketmaster_id text, concert_date date, concert_time time, name text);
end;
$$;

revoke all on function public.replace_royal_arena_concerts(jsonb) from public, anon, authenticated;
grant execute on function public.replace_royal_arena_concerts(jsonb) to service_role;

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Missing Vault entries pause calls until the project owner completes setup.
select cron.schedule('sync-royal-arena-concerts', '15 4 * * *', $job$
  select net.http_post(
    url := rtrim(project.decrypted_secret, '/') || '/functions/v1/sync-royal-arena',
    headers := jsonb_build_object('Content-Type', 'application/json',
                                  'X-Sync-Secret', secret.decrypted_secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  )
  from vault.decrypted_secrets project
  cross join vault.decrypted_secrets secret
  where project.name = 'royal_arena_project_url'
    and secret.name = 'royal_arena_sync_secret';
$job$);
