import type { AIProviderName } from '@/types/database';

export function getPublicSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
  )?.trim();

  if (
    !url ||
    !anonKey ||
    !url.startsWith('http') ||
    url.includes('your-project-ref') ||
    anonKey.includes('your-supabase-')
  ) {
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getPublicSupabaseConfig());
}

function isRealSecret(val: string | undefined, placeholderPrefix: string): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith(placeholderPrefix) || trimmed.startsWith('your-')) return false;
  return trimmed.length >= 12;
}

/**
 * Server-only helper returning which AI providers have valid-shaped API keys configured.
 * Never returns raw API keys.
 */
export function getConfiguredAIProviders(): {
  providers: AIProviderName[];
  primary: AIProviderName | null;
  status: Record<AIProviderName, boolean>;
} {
  const status: Record<AIProviderName, boolean> = {
    gemini: isRealSecret(process.env.GEMINI_API_KEY, 'your-gemini'),
    openai: isRealSecret(process.env.OPENAI_API_KEY, 'your-openai'),
    anthropic: isRealSecret(process.env.ANTHROPIC_API_KEY, 'your-anthropic'),
  };

  const preferredOrderRaw =
    process.env.AI_FALLBACK_ORDER ||
    `${process.env.AI_PRIMARY_PROVIDER || 'gemini'},gemini,openai,anthropic`;

  const requestedOrder = preferredOrderRaw
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter((p): p is AIProviderName => p === 'gemini' || p === 'openai' || p === 'anthropic');

  const uniqueOrder: AIProviderName[] = Array.from(
    new Set([...requestedOrder, 'gemini', 'openai', 'anthropic'])
  );

  const providers = uniqueOrder.filter((p) => status[p]);

  return {
    providers,
    primary: providers[0] ?? null,
    status,
  };
}
