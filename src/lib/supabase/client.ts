import { createBrowserClient } from '@supabase/ssr';
import { getPublicSupabaseConfig } from '@/lib/env';

export function createSupabaseBrowserClient() {
  const cfg = getPublicSupabaseConfig();
  if (!cfg) return null;
  return createBrowserClient(cfg.url, cfg.anonKey);
}
