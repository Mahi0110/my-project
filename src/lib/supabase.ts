import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * True only when real Supabase credentials are present. When absent the app
 * runs in DEMO MODE against a local, browser-persisted data store so every
 * flow (signup → onboarding → discovery → follow/save → publish) still works.
 */
export const isSupabaseConfigured = Boolean(
  url &&
    anonKey &&
    !url.includes("your_supabase_url") &&
    !anonKey.includes("your_publishable_key") &&
    url.startsWith("http")
);

export const supabase = isSupabaseConfigured
  ? createClient(url!, anonKey!)
  : null;
