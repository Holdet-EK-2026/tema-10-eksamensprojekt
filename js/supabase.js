export class SupabaseError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = "SupabaseError";
    this.status = status;
  }
}

// Pass the project URL, publishable key and names from the verified schema.
export async function fetchRows({ url, publishableKey, table, select, params = {}, signal } = {}) {
  if (
    typeof publishableKey !== "string" ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey)
  ) {
    throw new SupabaseError("Supabase kræver en offentlig publishable key.");
  }

  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table ?? "") || typeof select !== "string" || !select.trim()) {
    throw new SupabaseError("Angiv en tabel og de kolonner, der skal hentes.");
  }

  let endpoint;

  try {
    endpoint = new URL(url);
  } catch {
    throw new SupabaseError("Angiv Supabase-projektets URL.");
  }

  if (
    endpoint.protocol !== "https:" ||
    endpoint.pathname !== "/" ||
    endpoint.username ||
    endpoint.password ||
    endpoint.search ||
    endpoint.hash
  ) {
    throw new SupabaseError("Brug Supabase-projektets HTTPS-basisadresse.");
  }

  endpoint.pathname = "/rest/v1/" + table;
  endpoint.search = new URLSearchParams(params);
  endpoint.searchParams.set("select", select);

  let response;

  try {
    response = await fetch(endpoint, {
      method: "GET",
      headers: { apikey: publishableKey, Accept: "application/json" },
      credentials: "omit",
      redirect: "error",
      signal: signal ?? AbortSignal.timeout(10000),
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    const message = error.name === "TimeoutError"
      ? "Supabase svarede ikke i tide."
      : "Forbindelsen til Supabase mislykkedes.";

    throw new SupabaseError(message);
  }

  if (!response.ok) {
    throw new SupabaseError("Supabase afviste forespørgslen.", response.status);
  }

  // JSON parsing can also fail after a successful HTTP response.
  let rows;

  try {
    rows = await response.json();
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }
  }

  if (!Array.isArray(rows) || rows.some((row) => row === null || typeof row !== "object" || Array.isArray(row))) {
    throw new SupabaseError("Supabase returnerede et uventet svar.", response.status);
  }

  return rows;
}
