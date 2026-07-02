import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.',
  );
}

/**
 * Anon Supabase client. No auth in this phase, so the same anon client is used
 * both in Server Components (read) and in the browser (upload + status writes).
 */
export function createClient() {
  return createSupabaseClient(supabaseUrl!, supabaseAnonKey!, {
    auth: { persistSession: false },
  });
}

/** Shared singleton for client components. */
export const supabase = createClient();

export const DOCUMENTS_BUCKET = 'documents';
