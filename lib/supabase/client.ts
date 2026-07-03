import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase client for use in Client Components / the browser.
 *
 * Uses the `@supabase/ssr` browser client so the auth session is persisted in
 * cookies (readable by the server client) rather than only in localStorage.
 * Supabase issues and manages the JWTs — we never sign our own.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
