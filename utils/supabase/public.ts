import { createClient } from "@supabase/supabase-js";

/**
 * Cookie-less Supabase client for reading public data on the server.
 * Because it never touches cookies(), pages that use it can be statically
 * rendered and revalidated (ISR) instead of rendered on every request.
 */
export const createPublicClient = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
