type Venue = {
  id: string;
  name: string;
  address?: { line1?: string };
  country?: { countryCode?: string };
};

type TicketmasterEvent = {
  id: string;
  name: string;
  dates?: {
    start?: {
      localDate?: string;
      localTime?: string;
      dateTBA?: boolean;
      dateTBD?: boolean;
      noSpecificTime?: boolean;
      timeTBA?: boolean;
    };
    status?: { code: string };
  };
};

async function discovery(path: string, apiKey: string, params: Record<string, string>) {
  const url = new URL(path + ".json", "https://app.ticketmaster.com/discovery/v2/");
  url.search = new URLSearchParams({ ...params, apikey: apiKey }).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Ticketmaster HTTP " + response.status);
  return response.json();
}

function isRoyalArena(venue: Venue) {
  return venue.name.trim().toLowerCase() === "royal arena" &&
    venue.country?.countryCode === "DK" &&
    venue.address?.line1?.normalize("NFC").toLowerCase().includes("hannemanns");
}

async function resolveVenue(apiKey: string) {
  const configuredId = Deno.env.get("TICKETMASTER_ROYAL_ARENA_VENUE_ID");
  if (configuredId) {
    const venue = await discovery("venues/" + encodeURIComponent(configuredId), apiKey, {}) as Venue;
    if (venue.id === configuredId && isRoyalArena(venue)) return venue.id;
    throw new Error("The configured Ticketmaster venue did not match Royal Arena");
  }

  const result = await discovery("venues", apiKey, {
    keyword: "Royal Arena", countryCode: "DK", size: "100"
  });
  const matches = (result._embedded?.venues ?? []).filter(isRoyalArena) as Venue[];
  if (matches.length !== 1 || !matches[0].id) {
    throw new Error("Ticketmaster did not return exactly one matching Royal Arena venue");
  }
  return matches[0].id;
}

export function normalizeConcerts(events: TicketmasterEvent[], today: string) {
  // If a page boundary repeats an ID, take its last reported status and date.
  const byId = new Map(events.map(event => [event.id, event]));
  const performances = new Map();
  for (const event of byId.values()) {
    const start = event.dates?.start;
    const status = event.dates?.status?.code;
    const name = event.name.trim();
    if (!start?.localDate || !/^\d{4}-\d{2}-\d{2}$/.test(start.localDate) ||
        start.localDate < today || start.dateTBA || start.dateTBD ||
        !["onsale", "offsale", "rescheduled"].includes(status ?? "") ||
        !name || /\b(upgrade|add-on|vinyl room|parking|parkering|vip package)\b/i.test(name)) continue;

    const time = start.noSpecificTime || start.timeTBA ? null : start.localTime ?? null;
    const performance = JSON.stringify([name.normalize("NFC").toLowerCase(), start.localDate, time]);
    performances.set(performance, {
      ticketmaster_id: event.id,
      concert_date: start.localDate,
      concert_time: time,
      name
    });
  }
  return [...performances.values()];
}

async function upcomingConcerts(apiKey: string, venueId: string, today: string) {
  const events: TicketmasterEvent[] = [];
  let totalPages = 1;
  let totalElements = 0;
  for (let page = 0; page < totalPages; page++) {
    const result = await discovery("events", apiKey, {
      venueId, countryCode: "DK", classificationName: "music", includeTest: "no",
      startDateTime: new Date(Date.parse(today + "T00:00:00Z") - 86400000).toISOString().replace(".000", ""),
      page: String(page), size: "100", sort: "date,asc"
    });
    const metadata = result.page;
    if (!metadata || !Number.isInteger(metadata.totalPages) || metadata.totalPages < 0 ||
        metadata.totalPages > 10 || !Number.isInteger(metadata.totalElements) ||
        metadata.totalElements < 0 || metadata.number !== page ||
        metadata.totalPages !== Math.ceil(metadata.totalElements / 100)) {
      throw new Error("Incomplete Ticketmaster pagination");
    }

    if (page === 0) {
      totalPages = metadata.totalPages;
      totalElements = metadata.totalElements;
    } else if (metadata.totalPages !== totalPages || metadata.totalElements !== totalElements) {
      throw new Error("Ticketmaster pagination changed during collection");
    }

    const rows = result._embedded?.events;
    if (totalPages > 0 && (!Array.isArray(rows) || !rows.length)) {
      throw new Error("Ticketmaster response is missing event rows");
    }
    if (rows?.some((event: TicketmasterEvent) => !event.id || typeof event.name !== "string")) {
      throw new Error("Malformed Ticketmaster event");
    }
    events.push(...(rows ?? []));
  }
  if (events.length !== totalElements) {
    throw new Error("Ticketmaster returned fewer or more events than expected");
  }
  const uniqueEventIds = new Set(events.map(event => event.id));
  if (uniqueEventIds.size !== totalElements) {
    throw new Error("Ticketmaster returned duplicate event IDs during pagination");
  }
  return normalizeConcerts(events, today);
}

async function handleSync(request: Request) {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const secret = Deno.env.get("ROYAL_ARENA_SYNC_SECRET");
  if (!secret || request.headers.get("X-Sync-Secret") !== secret) {
    return new Response(null, { status: 401 });
  }

  const apiKey = Deno.env.get("TICKETMASTER_API_KEY");
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!apiKey || !url || !serviceKey) return new Response(null, { status: 503 });

  try {
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Copenhagen" }).format(new Date());
    const venueId = await resolveVenue(apiKey);
    const concerts = await upcomingConcerts(apiKey, venueId, today);
    const response = await fetch(new URL("/rest/v1/rpc/replace_royal_arena_concerts", url), {
      method: "POST",
      headers: { apikey: serviceKey, Authorization: "Bearer " + serviceKey, "Content-Type": "application/json" },
      body: JSON.stringify({ concerts }),
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error("Supabase HTTP " + response.status);
    return Response.json({ venueId, concerts: concerts.length });
  } catch {
    // Network errors may include the Ticketmaster URL, which contains the API key.
    console.error("Royal Arena sync failed. Previous data remains available.");
    return new Response(null, { status: 502 });
  }
}

if (import.meta.main) Deno.serve(handleSync);
