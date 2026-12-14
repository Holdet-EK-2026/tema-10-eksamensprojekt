# Royal Arena concert sync

The Edge Function fetches upcoming music events from Ticketmaster Discovery.
It replaces the public concert list after every successful complete fetch.
Kinzo maintains confirmed menu dates separately in `concert_dates`.

## Production setup

1. Set the Edge Function secrets `TICKETMASTER_API_KEY` and
   `ROYAL_ARENA_SYNC_SECRET`. Generate the sync secret as a random value of at
   least 32 bytes. Keep both values on the server.
2. Deploy `sync-royal-arena` with the repository's function configuration.
   Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the function.
3. In Vault, add `royal_arena_project_url` with the project base URL and
   `royal_arena_sync_secret` with the same sync secret as the Edge Function.
4. Apply the migration. Cron calls the function daily at 04:15 UTC when both
   Vault entries exist. For the first run, invoke the function with POST and
   pass the sync secret in the `X-Sync-Secret` header from a secure environment.
   Check the returned Discovery venue ID and concert count.

Ticketmaster Denmark identifies the venue at Hannemanns Allé 18–20 as local
venue ID `8769`. The Edge Function resolves the Discovery ID independently
using Royal Arena's name, Danish address and country. If the Discovery search
returns multiple matches, set the verified Discovery ID in the optional
`TICKETMASTER_ROYAL_ARENA_VENUE_ID` secret. The function checks that this ID
still resolves to the same arena before fetching concerts.

Sources

- [Ticketmaster Denmark's Royal Arena listing](https://www.ticketmaster.dk/venue/royal-arena-kobenhavn-s-billetter/rya/284)
- [Ticketmaster Discovery API](https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/)
- [Supabase Edge Function scheduling](https://supabase.com/docs/guides/functions/schedule-functions)

## Manually maintained concert dates

The public Royal Arena programme is used as the source for manually verified
concert dates while Discovery access is unavailable. These rows use IDs
prefixed with `royal-arena:`, followed by the date and artist. Enter only
concert times confirmed as performance start times, and check the official
programme before refreshing or removing dates. The website links to the full
programme. The first successful Discovery sync will replace this manual list.
