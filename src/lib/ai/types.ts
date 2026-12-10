import type { z } from 'zod';
import type { AIProviderName, ExecutionMode, TokenUsageMetadata } from '@/types/database';

export type AIErrorCategory =
  | 'quota_exceeded'
  | 'rate_limited'
  | 'provider_unavailable'
  | 'timeout'
  | 'network_error'
  | 'auth_invalid'
  | 'model_not_found'
  | 'invalid_request'
  | 'schema_validation_failed'
  | 'no_provider_configured';

export class AIProviderError extends Error {
  public readonly provider: AIProviderName | 'system';
  public readonly model: string;
  public readonly category: AIErrorCategory;
  public readonly statusCode?: number;
  public readonly eligibleForFallback: boolean;
  public readonly retryableSameProvider: boolean;

  constructor(params: {
    message: string;
    provider: AIProviderName | 'system';
    model: string;
    category: AIErrorCategory;
    statusCode?: number;
    eligibleForFallback: boolean;
    retryableSameProvider: boolean;
  }) {
    super(redactSecrets(params.message));
    this.name = 'AIProviderError';
    this.provider = params.provider;
    this.model = params.model;
    this.category = params.category;
    this.statusCode = params.statusCode;
    this.eligibleForFallback = params.eligibleForFallback;
    this.retryableSameProvider = params.retryableSameProvider;
  }
}

export function redactSecrets(input: string): string {
  if (!input) return '';
  return input
    .replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[REDACTED_GEMINI_KEY]')
    .replace(/sk-[0-9A-Za-z\-_]{16,}/g, '[REDACTED_API_KEY]')
    .replace(/Bearer\s+[0-9A-Za-z\-_.]{12,}/gi, 'Bearer [REDACTED]');
}

export interface GenerateTextParams {
  systemInstruction: string;
  prompt: string;
  executionMode?: ExecutionMode;
  preferredProvider?: AIProviderName | 'auto';
  preferredModel?: string;
  maxOutputTokens?: number;
  temperature?: number;
  jsonMode?: boolean;
  timeoutMs?: number;
  /** Optional simulated failure hook strictly for diagnostics / automated failover tests */
  simulateFailureForProvider?: AIProviderName;
}

export interface GenerateTextResult {
  text: string;
  provider: AIProviderName;
  model: string;
  usage: TokenUsageMetadata;
}

export interface GenerateStructuredParams<T> extends Omit<GenerateTextParams, 'jsonMode'> {
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
  schemaDescription: string;
}

export interface GenerateStructuredResult<T> {
  data: T;
  rawText: string;
  provider: AIProviderName;
  model: string;
  usage: TokenUsageMetadata;
}

export interface ProviderHealthStatus {
  provider: AIProviderName;
  configured: boolean;
  defaultEconomicalModel: string;
  defaultQualityModel: string;
  reachable?: boolean;
  latencyMs?: number;
  errorCategory?: AIErrorCategory;
  message?: string;
}

export interface AIProviderAdapter {
  readonly name: AIProviderName;
  isConfigured(): boolean;
  resolveModel(executionMode: ExecutionMode, requestedModel?: string): string;
  generateText(params: {
    systemInstruction: string;
    prompt: string;
    model: string;
    maxOutputTokens: number;
    temperature: number;
    jsonMode?: boolean;
    timeoutMs: number;
  }): Promise<{
    text: string;
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  }>;
  generateEmbedding?(text: string, timeoutMs?: number): Promise<number[]>;
  checkHealth(timeoutMs?: number): Promise<ProviderHealthStatus>;
}
