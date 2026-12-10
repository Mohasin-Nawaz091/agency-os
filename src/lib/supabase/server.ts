import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { getPublicSupabaseConfig } from '@/lib/env';

export async function createSupabaseServerClient() {
  const cfg = getPublicSupabaseConfig();
  if (!cfg) return null;

  const cookieStore = await cookies();

  return createServerClient(cfg.url, cfg.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called inside a Server Component where cookies cannot be mutated;
          // session refresh is handled by middleware.
        }
      },
    },
  });
}

/**
 * Optional service-role client strictly for explicitly authorized server operations.
 * Standard operations should always use `createSupabaseServerClient()` so RLS is enforced.
 */
export function createSupabaseServiceClient() {
  const cfg = getPublicSupabaseConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!cfg || !serviceKey || serviceKey.startsWith('your-')) return null;

  return createClient(cfg.url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
