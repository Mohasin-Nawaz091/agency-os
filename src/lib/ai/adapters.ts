import type { AIProviderName, ExecutionMode } from '@/types/database';
import {
  AIProviderError,
  redactSecrets,
  type AIErrorCategory,
  type AIProviderAdapter,
  type ProviderHealthStatus,
} from './types';

export function classifyHttpProviderError(params: {
  provider: AIProviderName;
  model: string;
  status: number;
  bodyText: string;
}): AIProviderError {
  const { provider, model, status, bodyText } = params;
  const lower = bodyText.toLowerCase();

  let category: AIErrorCategory = 'provider_unavailable';
  let eligibleForFallback = true;
  let retryableSameProvider = false;

  if (status === 400 || status === 422) {
    // Check if Gemini/OpenAI returned 400 specifically due to invalid API key
    if (lower.includes('api_key_invalid') || lower.includes('api key not valid')) {
      category = 'auth_invalid';
      eligibleForFallback = true;
      retryableSameProvider = false;
    } else {
      category = 'invalid_request';
      eligibleForFallback = false; // Do NOT blind-fallback on malformed input
      retryableSameProvider = false;
    }
  } else if (status === 401 || status === 403) {
    if (lower.includes('quota') || lower.includes('billing') || lower.includes('credit')) {
      category = 'quota_exceeded';
    } else {
      category = 'auth_invalid';
    }
    eligibleForFallback = true;
    retryableSameProvider = false;
  } else if (status === 402) {
    category = 'quota_exceeded';
    eligibleForFallback = true;
    retryableSameProvider = false;
  } else if (status === 404) {
    category = 'model_not_found';
    eligibleForFallback = true;
    retryableSameProvider = false;
  } else if (status === 408) {
    category = 'timeout';
    eligibleForFallback = true;
    retryableSameProvider = true;
  } else if (status === 429) {
    if (
      lower.includes('insufficient_quota') ||
      lower.includes('quota') ||
      lower.includes('resource_exhausted') ||
      lower.includes('billing')
    ) {
      category = 'quota_exceeded';
      eligibleForFallback = true;
      retryableSameProvider = false;
    } else {
      category = 'rate_limited';
      eligibleForFallback = true;
      retryableSameProvider = true;
    }
  } else if (status >= 500) {
    category = 'provider_unavailable';
    eligibleForFallback = true;
    retryableSameProvider = true;
  }

  let conciseBody = bodyText;
  try {
    const parsed = JSON.parse(bodyText);
    conciseBody =
      parsed?.error?.message ||
      parsed?.message ||
      (typeof parsed?.error === 'string' ? parsed.error : bodyText);
  } catch {
    // keep raw snippet
  }

  return new AIProviderError({
    message: `${provider.toUpperCase()} (${model}) HTTP ${status}: ${redactSecrets(
      String(conciseBody).slice(0, 280)
    )}`,
    provider,
    model,
    category,
    statusCode: status,
    eligibleForFallback,
    retryableSameProvider,
  });
}

function classifyNetworkError(
  provider: AIProviderName,
  model: string,
  err: unknown
): AIProviderError {
  if (err instanceof AIProviderError) return err;
  const msg = err instanceof Error ? err.message : String(err);
  const isTimeout =
    (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) ||
    msg.toLowerCase().includes('timeout') ||
    msg.toLowerCase().includes('aborted');

  return new AIProviderError({
    message: `${provider.toUpperCase()} (${model}) ${
      isTimeout ? 'request timed out' : 'network failure'
    }: ${redactSecrets(msg.slice(0, 200))}`,
    provider,
    model,
    category: isTimeout ? 'timeout' : 'network_error',
    eligibleForFallback: true,
    retryableSameProvider: true,
  });
}

// ============================================================================
// Google Gemini Adapter
// ============================================================================
export class GeminiAdapter implements AIProviderAdapter {
  public readonly name: AIProviderName = 'gemini';
  private readonly defaultEconomical = 'gemini-3.5-flash-lite';
  private readonly defaultQuality = 'gemini-3.5-flash';

  private getApiKey(): string | null {
    const key = process.env.GEMINI_API_KEY?.trim();
    if (!key || key.startsWith('your-') || key.length < 12) return null;
    return key;
  }

  public isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  public resolveModel(executionMode: ExecutionMode, requestedModel?: string): string {
    if (requestedModel && requestedModel !== 'auto' && requestedModel.startsWith('gemini-')) {
      return requestedModel;
    }
    return executionMode === 'quality' ? this.defaultQuality : this.defaultEconomical;
  }

  public async generateText(params: {
    systemInstruction: string;
    prompt: string;
    model: string;
    maxOutputTokens: number;
    temperature: number;
    jsonMode?: boolean;
    timeoutMs: number;
  }) {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new AIProviderError({
        message: 'GEMINI_API_KEY is not configured on the server.',
        provider: 'gemini',
        model: params.model,
        category: 'no_provider_configured',
        eligibleForFallback: true,
        retryableSameProvider: false,
      });
    }

    const modelsToTry =
      params.model === this.defaultEconomical
        ? [params.model]
        : [params.model, this.defaultEconomical];

    let lastErr: unknown = null;
    for (const candidateModel of modelsToTry) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        candidateModel
      )}:generateContent`;

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: params.systemInstruction }],
            },
            contents: [
              {
                role: 'user',
                parts: [{ text: params.prompt }],
              },
            ],
            generationConfig: {
              maxOutputTokens: params.maxOutputTokens,
              temperature: params.temperature,
              ...(params.jsonMode ? { responseMimeType: 'application/json' } : {}),
            },
          }),
          signal: AbortSignal.timeout(params.timeoutMs),
        });

        const bodyText = await response.text();
        if (!response.ok) {
          const classified = classifyHttpProviderError({
            provider: 'gemini',
            model: candidateModel,
            status: response.status,
            bodyText,
          });
          if (classified.category === 'model_not_found' && candidateModel !== this.defaultEconomical) {
            lastErr = classified;
            continue;
          }
          throw classified;
        }

        const json = JSON.parse(bodyText);
        const parts = json?.candidates?.[0]?.content?.parts;
        const text = Array.isArray(parts)
          ? parts.map((p: { text?: string }) => p.text ?? '').join('')
          : '';

        if (!text.trim()) {
          throw new AIProviderError({
            message: 'Gemini returned an empty candidate response.',
            provider: 'gemini',
            model: candidateModel,
            category: 'provider_unavailable',
            eligibleForFallback: true,
            retryableSameProvider: false,
          });
        }

        const usage = json?.usageMetadata;
        return {
          text,
          promptTokens: usage?.promptTokenCount,
          completionTokens: usage?.candidatesTokenCount,
          totalTokens: usage?.totalTokenCount,
        };
      } catch (err) {
        const aiErr = classifyNetworkError('gemini', candidateModel, err);
        if (aiErr.category === 'model_not_found' && candidateModel !== this.defaultEconomical) {
          lastErr = aiErr;
          continue;
        }
        throw aiErr;
      }
    }

    throw classifyNetworkError('gemini', params.model, lastErr ?? new Error('Model unavailable'));
  }

  public async generateEmbedding(text: string, timeoutMs = 15000): Promise<number[]> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new AIProviderError({
        message: 'GEMINI_API_KEY is not configured.',
        provider: 'gemini',
        model: 'text-embedding-004',
        category: 'no_provider_configured',
        eligibleForFallback: true,
        retryableSameProvider: false,
      });
    }

    const endpoint =
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: 'models/gemini-embedding-001',
          content: { parts: [{ text: text.slice(0, 6000) }] },
          outputDimensionality: 768,
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      const bodyText = await response.text();
      if (!response.ok) {
        throw classifyHttpProviderError({
          provider: 'gemini',
          model: 'text-embedding-004',
          status: response.status,
          bodyText,
        });
      }

      const json = JSON.parse(bodyText);
      const values = json?.embedding?.values;
      if (!Array.isArray(values) || values.length !== 768) {
        throw new Error('Unexpected Gemini embedding vector dimensions');
      }
      return values;
    } catch (err) {
      throw classifyNetworkError('gemini', 'text-embedding-004', err);
    }
  }

  public async checkHealth(timeoutMs = 10000): Promise<ProviderHealthStatus> {
    if (!this.isConfigured()) {
      return {
        provider: 'gemini',
        configured: false,
        defaultEconomicalModel: this.defaultEconomical,
        defaultQualityModel: this.defaultQuality,
        message: 'GEMINI_API_KEY not set',
      };
    }

    const started = Date.now();
    try {
      await this.generateText({
        systemInstruction: 'Reply strictly with OK.',
        prompt: 'Health check',
        model: this.defaultEconomical,
        maxOutputTokens: 12,
        temperature: 0,
        timeoutMs,
      });
      return {
        provider: 'gemini',
        configured: true,
        defaultEconomicalModel: this.defaultEconomical,
        defaultQualityModel: this.defaultQuality,
        reachable: true,
        latencyMs: Date.now() - started,
        message: 'Operational',
      };
    } catch (err) {
      const aiErr = classifyNetworkError('gemini', this.defaultEconomical, err);
      return {
        provider: 'gemini',
        configured: true,
        defaultEconomicalModel: this.defaultEconomical,
        defaultQualityModel: this.defaultQuality,
        reachable: false,
        latencyMs: Date.now() - started,
        errorCategory: aiErr.category,
        message: aiErr.message,
      };
    }
  }
}

// ============================================================================
// OpenAI Adapter
// ============================================================================
export class OpenAIAdapter implements AIProviderAdapter {
  public readonly name: AIProviderName = 'openai';
  private readonly defaultEconomical = 'gpt-4o-mini';
  private readonly defaultQuality = 'gpt-4o';

  private getApiKey(): string | null {
    const key = process.env.OPENAI_API_KEY?.trim();
    if (!key || key.startsWith('your-') || key.length < 12) return null;
    return key;
  }

  public isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  public resolveModel(executionMode: ExecutionMode, requestedModel?: string): string {
    if (
      requestedModel &&
      requestedModel !== 'auto' &&
      (requestedModel.startsWith('gpt-') || requestedModel.startsWith('o'))
    ) {
      return requestedModel;
    }
    return executionMode === 'quality' ? this.defaultQuality : this.defaultEconomical;
  }

  public async generateText(params: {
    systemInstruction: string;
    prompt: string;
    model: string;
    maxOutputTokens: number;
    temperature: number;
    jsonMode?: boolean;
    timeoutMs: number;
  }) {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new AIProviderError({
        message: 'OPENAI_API_KEY is not configured on the server.',
        provider: 'openai',
        model: params.model,
        category: 'no_provider_configured',
        eligibleForFallback: true,
        retryableSameProvider: false,
      });
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: params.model,
          messages: [
            { role: 'system', content: params.systemInstruction },
            { role: 'user', content: params.prompt },
          ],
          max_tokens: params.maxOutputTokens,
          temperature: params.temperature,
          ...(params.jsonMode ? { response_format: { type: 'json_object' } } : {}),
        }),
        signal: AbortSignal.timeout(params.timeoutMs),
      });

      const bodyText = await response.text();
      if (!response.ok) {
        throw classifyHttpProviderError({
          provider: 'openai',
          model: params.model,
          status: response.status,
          bodyText,
        });
      }

      const json = JSON.parse(bodyText);
      const text: string = json?.choices?.[0]?.message?.content ?? '';
      if (!text.trim()) {
        throw new AIProviderError({
          message: 'OpenAI returned an empty completion message.',
          provider: 'openai',
          model: params.model,
          category: 'provider_unavailable',
          eligibleForFallback: true,
          retryableSameProvider: false,
        });
      }

      return {
        text,
        promptTokens: json?.usage?.prompt_tokens,
        completionTokens: json?.usage?.completion_tokens,
        totalTokens: json?.usage?.total_tokens,
      };
    } catch (err) {
      throw classifyNetworkError('openai', params.model, err);
    }
  }

  public async generateEmbedding(text: string, timeoutMs = 15000): Promise<number[]> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new AIProviderError({
        message: 'OPENAI_API_KEY is not configured.',
        provider: 'openai',
        model: 'text-embedding-3-small',
        category: 'no_provider_configured',
        eligibleForFallback: true,
        retryableSameProvider: false,
      });
    }

    try {
      const response = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'text-embedding-3-small',
          input: text.slice(0, 6000),
          dimensions: 768,
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      const bodyText = await response.text();
      if (!response.ok) {
        throw classifyHttpProviderError({
          provider: 'openai',
          model: 'text-embedding-3-small',
          status: response.status,
          bodyText,
        });
      }

      const json = JSON.parse(bodyText);
      const embedding = json?.data?.[0]?.embedding;
      if (!Array.isArray(embedding) || embedding.length !== 768) {
        throw new Error('Unexpected OpenAI embedding dimensions');
      }
      return embedding;
    } catch (err) {
      throw classifyNetworkError('openai', 'text-embedding-3-small', err);
    }
  }

  public async checkHealth(timeoutMs = 10000): Promise<ProviderHealthStatus> {
    if (!this.isConfigured()) {
      return {
        provider: 'openai',
        configured: false,
        defaultEconomicalModel: this.defaultEconomical,
        defaultQualityModel: this.defaultQuality,
        message: 'OPENAI_API_KEY not set',
      };
    }

    const started = Date.now();
    try {
      await this.generateText({
        systemInstruction: 'Reply strictly with OK.',
        prompt: 'Health check',
        model: this.defaultEconomical,
        maxOutputTokens: 10,
        temperature: 0,
        timeoutMs,
      });
      return {
        provider: 'openai',
        configured: true,
        defaultEconomicalModel: this.defaultEconomical,
        defaultQualityModel: this.defaultQuality,
        reachable: true,
        latencyMs: Date.now() - started,
        message: 'Operational',
      };
    } catch (err) {
      const aiErr = classifyNetworkError('openai', this.defaultEconomical, err);
      return {
        provider: 'openai',
        configured: true,
        defaultEconomicalModel: this.defaultEconomical,
        defaultQualityModel: this.defaultQuality,
        reachable: false,
        latencyMs: Date.now() - started,
        errorCategory: aiErr.category,
        message: aiErr.message,
      };
    }
  }
}

// ============================================================================
// Anthropic Adapter (Optional Tertiary Fallback)
// ============================================================================
export class AnthropicAdapter implements AIProviderAdapter {
  public readonly name: AIProviderName = 'anthropic';
  private readonly defaultEconomical = 'claude-3-5-haiku-latest';
  private readonly defaultQuality = 'claude-3-7-sonnet-latest';

  private getApiKey(): string | null {
    const key = process.env.ANTHROPIC_API_KEY?.trim();
    if (!key || key.startsWith('your-') || key.length < 12) return null;
    return key;
  }

  public isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  public resolveModel(executionMode: ExecutionMode, requestedModel?: string): string {
    if (requestedModel && requestedModel !== 'auto' && requestedModel.startsWith('claude-')) {
      return requestedModel;
    }
    return executionMode === 'quality' ? this.defaultQuality : this.defaultEconomical;
  }

  public async generateText(params: {
    systemInstruction: string;
    prompt: string;
    model: string;
    maxOutputTokens: number;
    temperature: number;
    jsonMode?: boolean;
    timeoutMs: number;
  }) {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new AIProviderError({
        message: 'ANTHROPIC_API_KEY is not configured on the server.',
        provider: 'anthropic',
        model: params.model,
        category: 'no_provider_configured',
        eligibleForFallback: true,
        retryableSameProvider: false,
      });
    }

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: params.model,
          max_tokens: params.maxOutputTokens,
          temperature: params.temperature,
          system: params.jsonMode
            ? `${params.systemInstruction}\n\nIMPORTANT: Output ONLY valid JSON matching the requested schema, with no markdown code fences.`
            : params.systemInstruction,
          messages: [{ role: 'user', content: params.prompt }],
        }),
        signal: AbortSignal.timeout(params.timeoutMs),
      });

      const bodyText = await response.text();
      if (!response.ok) {
        throw classifyHttpProviderError({
          provider: 'anthropic',
          model: params.model,
          status: response.status,
          bodyText,
        });
      }

      const json = JSON.parse(bodyText);
      const text = Array.isArray(json?.content)
        ? json.content
            .filter((b: { type?: string }) => b.type === 'text')
            .map((b: { text?: string }) => b.text ?? '')
            .join('')
        : '';

      if (!text.trim()) {
        throw new AIProviderError({
          message: 'Anthropic returned an empty message content.',
          provider: 'anthropic',
          model: params.model,
          category: 'provider_unavailable',
          eligibleForFallback: true,
          retryableSameProvider: false,
        });
      }

      const inputTokens = json?.usage?.input_tokens;
      const outputTokens = json?.usage?.output_tokens;

      return {
        text,
        promptTokens: inputTokens,
        completionTokens: outputTokens,
        totalTokens:
          typeof inputTokens === 'number' && typeof outputTokens === 'number'
            ? inputTokens + outputTokens
            : undefined,
      };
    } catch (err) {
      throw classifyNetworkError('anthropic', params.model, err);
    }
  }

  public async checkHealth(timeoutMs = 10000): Promise<ProviderHealthStatus> {
    if (!this.isConfigured()) {
      return {
        provider: 'anthropic',
        configured: false,
        defaultEconomicalModel: this.defaultEconomical,
        defaultQualityModel: this.defaultQuality,
        message: 'ANTHROPIC_API_KEY not set',
      };
    }

    const started = Date.now();
    try {
      await this.generateText({
        systemInstruction: 'Reply strictly with OK.',
        prompt: 'Health check',
        model: this.defaultEconomical,
        maxOutputTokens: 10,
        temperature: 0,
        timeoutMs,
      });
      return {
        provider: 'anthropic',
        configured: true,
        defaultEconomicalModel: this.defaultEconomical,
        defaultQualityModel: this.defaultQuality,
        reachable: true,
        latencyMs: Date.now() - started,
        message: 'Operational',
      };
    } catch (err) {
      const aiErr = classifyNetworkError('anthropic', this.defaultEconomical, err);
      return {
        provider: 'anthropic',
        configured: true,
        defaultEconomicalModel: this.defaultEconomical,
        defaultQualityModel: this.defaultQuality,
        reachable: false,
        latencyMs: Date.now() - started,
        errorCategory: aiErr.category,
        message: aiErr.message,
      };
    }
  }
}

export function createDefaultAdapters(): Record<AIProviderName, AIProviderAdapter> {
  return {
    gemini: new GeminiAdapter(),
    openai: new OpenAIAdapter(),
    anthropic: new AnthropicAdapter(),
  };
}
