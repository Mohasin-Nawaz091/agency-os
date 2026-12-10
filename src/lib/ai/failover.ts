import type { AIProviderName, ExecutionMode, TokenUsageMetadata } from '@/types/database';
import { getConfiguredAIProviders } from '@/lib/env';
import { createDefaultAdapters } from './adapters';
import {
  AIProviderError,
  type AIProviderAdapter,
  type GenerateStructuredParams,
  type GenerateStructuredResult,
  type GenerateTextParams,
  type GenerateTextResult,
  type ProviderHealthStatus,
} from './types';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(withoutFences);
  } catch {
    const firstBrace = withoutFences.indexOf('{');
    const lastBrace = withoutFences.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(withoutFences.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Response did not contain a valid JSON object.');
  }
}

function resolveCandidateProviders(
  adapters: Record<AIProviderName, AIProviderAdapter>,
  preferredProvider?: AIProviderName | 'auto'
): AIProviderAdapter[] {
  const envOrder = getConfiguredAIProviders().providers;
  const allNames: AIProviderName[] = Array.from(
    new Set([
      ...(preferredProvider && preferredProvider !== 'auto' ? [preferredProvider] : []),
      ...envOrder,
      'gemini',
      'openai',
      'anthropic',
    ])
  );

  return allNames.map((name) => adapters[name]).filter((a) => a && a.isConfigured());
}

export async function generateText(
  params: GenerateTextParams,
  customAdapters?: Record<AIProviderName, AIProviderAdapter>,
  backoffBaseMs = 500
): Promise<GenerateTextResult> {
  const adapters = customAdapters ?? createDefaultAdapters();
  const candidates = resolveCandidateProviders(adapters, params.preferredProvider);
  const executionMode: ExecutionMode = params.executionMode ?? 'economical';

  if (candidates.length === 0) {
    throw new AIProviderError({
      message:
        'No AI provider is configured. Set GEMINI_API_KEY or OPENAI_API_KEY in server environment variables.',
      provider: 'system',
      model: 'none',
      category: 'no_provider_configured',
      eligibleForFallback: false,
      retryableSameProvider: false,
    });
  }

  const attemptedProviders: NonNullable<TokenUsageMetadata['attempted_providers']> = [];
  let lastError: AIProviderError | null = null;
  const startedAt = Date.now();

  for (let pIdx = 0; pIdx < candidates.length; pIdx++) {
    const adapter = candidates[pIdx];
    const model = adapter.resolveModel(executionMode, params.preferredModel);
    const maxAttemptsSameProvider = 2;

    for (let attempt = 1; attempt <= maxAttemptsSameProvider; attempt++) {
      try {
        if (params.simulateFailureForProvider === adapter.name) {
          throw new AIProviderError({
            message: `Simulated 429 quota/rate-limit failure on ${adapter.name.toUpperCase()} for failover verification.`,
            provider: adapter.name,
            model,
            category: 'quota_exceeded',
            statusCode: 429,
            eligibleForFallback: true,
            retryableSameProvider: false,
          });
        }

        const res = await adapter.generateText({
          systemInstruction: params.systemInstruction,
          prompt: params.prompt,
          model,
          maxOutputTokens: params.maxOutputTokens ?? 1800,
          temperature: params.temperature ?? 0.3,
          jsonMode: params.jsonMode,
          timeoutMs: params.timeoutMs ?? 45000,
        });

        attemptedProviders.push({
          provider: adapter.name,
          model,
          outcome: 'success',
        });

        return {
          text: res.text,
          provider: adapter.name,
          model,
          usage: {
            prompt_tokens: res.promptTokens,
            completion_tokens: res.completionTokens,
            total_tokens: res.totalTokens,
            latency_ms: Date.now() - startedAt,
            fallback_used: pIdx > 0,
            attempted_providers: attemptedProviders,
          },
        };
      } catch (err) {
        const aiError =
          err instanceof AIProviderError
            ? err
            : new AIProviderError({
                message: err instanceof Error ? err.message : String(err),
                provider: adapter.name,
                model,
                category: 'provider_unavailable',
                eligibleForFallback: true,
                retryableSameProvider: false,
              });

        lastError = aiError;

        // Bounded exponential backoff retry on same provider only for transient errors
        if (aiError.retryableSameProvider && attempt < maxAttemptsSameProvider) {
          await sleep(backoffBaseMs * Math.pow(2, attempt - 1));
          continue;
        }

        attemptedProviders.push({
          provider: adapter.name,
          model,
          outcome: 'error',
          error_category: aiError.category,
        });

        // Do NOT fallback on malformed input / invalid_request
        if (!aiError.eligibleForFallback) {
          throw aiError;
        }

        // Move to next configured provider
        break;
      }
    }
  }

  throw (
    lastError ??
    new AIProviderError({
      message: 'All configured AI providers failed to complete the request.',
      provider: 'system',
      model: 'none',
      category: 'provider_unavailable',
      eligibleForFallback: false,
      retryableSameProvider: false,
    })
  );
}

export async function generateStructuredOutput<T>(
  params: GenerateStructuredParams<T>,
  customAdapters?: Record<AIProviderName, AIProviderAdapter>,
  backoffBaseMs = 500
): Promise<GenerateStructuredResult<T>> {
  const structuredSystem = `${params.systemInstruction}

Return ONLY a valid JSON object matching this schema specification:
${params.schemaDescription}
Do not include explanatory prose outside the JSON object.`;

  const initial = await generateText(
    {
      ...params,
      systemInstruction: structuredSystem,
      jsonMode: true,
    },
    customAdapters,
    backoffBaseMs
  );

  try {
    const parsedJson = extractJsonObject(initial.text);
    const validated = params.schema.parse(parsedJson);
    return {
      data: validated,
      rawText: initial.text,
      provider: initial.provider,
      model: initial.model,
      usage: initial.usage,
    };
  } catch (validationErr) {
    // Attempt ONE bounded schema-repair pass on the same provider before failing
    const errMsg =
      validationErr instanceof Error ? validationErr.message : 'Schema validation error';

    const repaired = await generateText(
      {
        ...params,
        preferredProvider: initial.provider,
        systemInstruction: structuredSystem,
        prompt: `Your previous JSON response failed schema validation with error:\n${errMsg.slice(
          0,
          400
        )}\n\nPrevious output:\n${initial.text.slice(
          0,
          2500
        )}\n\nReturn a corrected JSON object strictly conforming to the schema.`,
        maxOutputTokens: params.maxOutputTokens ?? 1800,
        temperature: 0.1,
        jsonMode: true,
      },
      customAdapters,
      backoffBaseMs
    );

    try {
      const parsedRepaired = extractJsonObject(repaired.text);
      const validatedRepaired = params.schema.parse(parsedRepaired);
      return {
        data: validatedRepaired,
        rawText: repaired.text,
        provider: repaired.provider,
        model: repaired.model,
        usage: {
          prompt_tokens:
            (initial.usage.prompt_tokens ?? 0) + (repaired.usage.prompt_tokens ?? 0) || undefined,
          completion_tokens:
            (initial.usage.completion_tokens ?? 0) + (repaired.usage.completion_tokens ?? 0) ||
            undefined,
          total_tokens:
            (initial.usage.total_tokens ?? 0) + (repaired.usage.total_tokens ?? 0) || undefined,
          latency_ms: (initial.usage.latency_ms ?? 0) + (repaired.usage.latency_ms ?? 0),
          fallback_used: Boolean(initial.usage.fallback_used || repaired.usage.fallback_used),
          attempted_providers: [
            ...(initial.usage.attempted_providers ?? []),
            ...(repaired.usage.attempted_providers ?? []),
          ],
        },
      };
    } catch (finalErr) {
      throw new AIProviderError({
        message: `Structured output failed schema validation after repair attempt: ${
          finalErr instanceof Error ? finalErr.message.slice(0, 240) : 'Invalid JSON shape'
        }`,
        provider: repaired.provider,
        model: repaired.model,
        category: 'schema_validation_failed',
        eligibleForFallback: false,
        retryableSameProvider: false,
      });
    }
  }
}

export async function generateEmbeddingWithFallback(
  text: string,
  customAdapters?: Record<AIProviderName, AIProviderAdapter>
): Promise<{ embedding: number[]; provider: AIProviderName } | null> {
  const adapters = customAdapters ?? createDefaultAdapters();
  const candidates = resolveCandidateProviders(adapters, 'auto').filter((a) =>
    Boolean(a.generateEmbedding)
  );

  for (const adapter of candidates) {
    try {
      const embedding = await adapter.generateEmbedding!(text);
      return { embedding, provider: adapter.name };
    } catch {
      // Fall through to next embedding-capable provider
      continue;
    }
  }

  return null;
}

export async function getProviderHealth(
  liveProbe = false,
  customAdapters?: Record<AIProviderName, AIProviderAdapter>
): Promise<ProviderHealthStatus[]> {
  const adapters = customAdapters ?? createDefaultAdapters();
  const order: AIProviderName[] = ['gemini', 'openai', 'anthropic'];

  if (!liveProbe) {
    return order.map((name) => {
      const adapter = adapters[name];
      return {
        provider: name,
        configured: adapter.isConfigured(),
        defaultEconomicalModel: adapter.resolveModel('economical'),
        defaultQualityModel: adapter.resolveModel('quality'),
        message: adapter.isConfigured() ? 'API key configured' : 'Not configured',
      };
    });
  }

  return await Promise.all(order.map((name) => adapters[name].checkHealth()));
}
