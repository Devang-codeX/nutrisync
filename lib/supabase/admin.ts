import { createClient } from '@supabase/supabase-js';

// WARNING: This file should NEVER be imported in client components
// Only use this in server-side code (API routes, Server Components)
// Never expose SUPABASE_SERVICE_ROLE_KEY to the client

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseServiceKey) {
  throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
}

export const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
