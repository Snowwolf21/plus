import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getPublicEnv } from "./env";

let client: SupabaseClient<Database> | undefined;

// Created on first use, so the static build does not need a live project.
export function getSupabase() {
  const { url, key } = getPublicEnv();
  client ??= createClient<Database>(url, key);
  return client;
}
