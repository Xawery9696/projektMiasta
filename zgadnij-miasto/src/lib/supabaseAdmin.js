import "server-only"; // błąd builda, jeśli ktoś zaimportuje ten plik w komponencie klienta
import { createClient } from "@supabase/supabase-js";

let client = null;

export function supabaseAdmin() {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Brak SUPABASE_URL lub SUPABASE_SERVICE_ROLE_KEY w .env.local");
  }
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}
