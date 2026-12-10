import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import {
  classifyHttpProviderError,
  generateStructuredOutput,
  generateText,
  redactSecrets,
  type AIProviderAdapter,
} from '../index.ts';
import { buildAccurateWorkflowSummary, sanitizeTaskDependencies } from '../../agents/index.ts';
import { computeContentHash, splitIntoChunks } from '../../knowledge/chunker.ts';
import { extractQueryKeywords, scoreChunkKeywordRelevance } from '../../knowledge/retriever.ts';
import type { AIProviderName } from '../../../types/database.ts';

function makeMockAdapters(
  overrides: Partial<Record<AIProviderName, Partial<AIProviderAdapter>>>
): Record<AIProviderName, AIProviderAdapter> {
  const base = (name: AIProviderName): AIProviderAdapter => ({
    name,
    isConfigured: () => false,
    resolveModel: (mode) => `${name}-${mode}`,
    generateText: async () => ({
      text: `ok from ${name}`,
      promptTokens: 20,
      completionTokens: 10,
      totalTokens: 30,
    }),
    checkHealth: async () => ({
      provider: name,
      configured: false,
      defaultEconomicalModel: `${name}-eco`,
      defaultQualityModel: `${name}-pro`,
    }),
  });

  return {
    gemini: { ...base('gemini'), ...overrides.gemini },
    openai: { ...base('openai'), ...overrides.openai },
    anthropic: { ...base('anthropic'), ...overrides.anthropic },
  };
}

describe('AI Provider Failover & Error Classification', () => {
  it('automatically switches from Gemini (429 quota_exceeded) to OpenAI without endless retries', async () => {
    let geminiCalls = 0;
    let openaiCalls = 0;

    const adapters = makeMockAdapters({
      gemini: {
        isConfigured: () => true,
        generateText: async () => {
          geminiCalls += 1;
          throw classifyHttpProviderError({
            provider: 'gemini',
            model: 'gemini-2.5-flash',
            status: 429,
            bodyText: '{"error":{"message":"Resource_exhausted: quota exceeded"}}',
          });
        },
      },
      openai: {
        isConfigured: () => true,
        generateText: async () => {
          openaiCalls += 1;
          return {
            text: 'Fallback succeeded on OpenAI',
            promptTokens: 45,
            completionTokens: 25,
            totalTokens: 70,
          };
        },
      },
    });

    const res = await generateText(
      {
        systemInstruction: 'Test system',
        prompt: 'Run objective',
        preferredProvider: 'gemini',
      },
      adapters,
      5
    );

    assert.equal(geminiCalls, 1);
    assert.equal(openaiCalls, 1);
    assert.equal(res.provider, 'openai');
    assert.equal(res.usage.fallback_used, true);
    assert.equal(res.usage.attempted_providers?.length, 2);
    assert.equal(res.usage.attempted_providers?.[0]?.error_category, 'quota_exceeded');
  });

  it('does NOT fallback on HTTP 400 invalid_request malformed user input', async () => {
    let openaiCalls = 0;

    const adapters = makeMockAdapters({
      gemini: {
        isConfigured: () => true,
        generateText: async () => {
          throw classifyHttpProviderError({
            provider: 'gemini',
            model: 'gemini-2.5-flash',
            status: 400,
            bodyText: '{"error":{"message":"Invalid request payload parameter"}}',
          });
        },
      },
      openai: {
        isConfigured: () => true,
        generateText: async () => {
          openaiCalls += 1;
          return { text: 'Should not run' };
        },
      },
    });

    await assert.rejects(
      () =>
        generateText(
          {
            systemInstruction: 'Test',
            prompt: 'Bad input',
            preferredProvider: 'gemini',
          },
          adapters,
          5
        ),
      (err: unknown) => {
        const e = err as { category?: string; eligibleForFallback?: boolean };
        return e.category === 'invalid_request' && e.eligibleForFallback === false;
      }
    );

    assert.equal(openaiCalls, 0);
  });

  it('repairs malformed structured JSON output once using schema validation feedback', async () => {
    let callCount = 0;
    const adapters = makeMockAdapters({
      gemini: {
        isConfigured: () => true,
        generateText: async () => {
          callCount += 1;
          if (callCount === 1) {
            return { text: '{"wrong_field": 123}' };
          }
          return { text: '{"title": "Valid Strategy"}' };
        },
      },
    });

    const schema = z.object({ title: z.string() });
    const res = await generateStructuredOutput(
      {
        systemInstruction: 'Return JSON',
        prompt: 'Generate strategy',
        schema,
        schemaDescription: '{"title":"string"}',
      },
      adapters,
      5
    );

    assert.equal(callCount, 2);
    assert.equal(res.data.title, 'Valid Strategy');
  });

  it('redacts API keys from any error message before persistence', () => {
    const dirty =
      'Failed calling key AIzaSyB1234567890abcdefghijklmnop and Bearer sk-proj-1234567890abcdefghij';
    const clean = redactSecrets(dirty);
    assert.equal(clean.includes('AIzaSyB'), false);
    assert.equal(clean.includes('sk-proj-'), false);
    assert.equal(clean.includes('[REDACTED'), true);
  });
});

describe('Workflow DAG & Company Brain Selective Retrieval', () => {
  it('sanitizes task dependencies into a strict acyclic topological order', () => {
    const tasks = sanitizeTaskDependencies([
      {
        step_key: 'step_1',
        agent_role: 'research',
        title: 'Market Research',
        description: 'Research Pakistan SME market',
        deliverable_type: 'research_report',
        requires_approval: false,
        depends_on_steps: ['step_2', 'step_1', 'missing_step'],
        knowledge_query: 'Pakistan SME digital marketing',
      },
      {
        step_key: 'step_2',
        agent_role: 'marketing',
        title: '7-Day LinkedIn Campaign',
        description: 'Draft 7 LinkedIn posts',
        deliverable_type: 'social_posts',
        requires_approval: false,
        depends_on_steps: ['step_1'],
        knowledge_query: 'brand voice linkedin',
      },
    ]);

    assert.deepEqual(tasks[0].depends_on_steps, []);
    assert.deepEqual(tasks[1].depends_on_steps, ['step_1']);
    assert.equal(tasks[1].requires_approval, true);
  });

  it('chunks documents deterministically and prioritizes verified facts in keyword retrieval', () => {
    const text = 'Pakistan SME digital agency retainer tiers.\n\n'.repeat(40);
    const chunks = splitIntoChunks(text, 500, 80);
    assert.ok(chunks.length > 2);
    assert.equal(computeContentHash('abc'), computeContentHash('abc\r\n'));

    const kws = extractQueryKeywords('Pakistan SME retainer pricing tiers');
    const verifiedScore = scoreChunkKeywordRelevance({
      queryKeywords: kws,
      title: 'Pakistan SME Pricing',
      content: 'Our retainer tiers start at PKR 85,000 per month.',
      trustStatus: 'approved_fact',
    });
    const suggestionScore = scoreChunkKeywordRelevance({
      queryKeywords: kws,
      title: 'Pakistan SME Pricing',
      content: 'Our retainer tiers start at PKR 85,000 per month.',
      trustStatus: 'ai_suggestion',
    });

    assert.ok(verifiedScore > suggestionScore);
  });

  it('reports partial workflow failures honestly in executive summary', () => {
    const summary = buildAccurateWorkflowSummary({
      objectiveSummary: 'Launch agency in Pakistan',
      tasks: [
        {
          title: 'Market Research',
          agent_role: 'research',
          status: 'completed',
          executiveSummary: 'Identified 3 underserved SME verticals.',
        },
        {
          title: 'LinkedIn Campaign',
          agent_role: 'marketing',
          status: 'failed',
          errorMessage: 'Provider quota exhausted',
        },
      ],
    });

    assert.ok(summary.includes('1/2 specialist tasks produced deliverables'));
    assert.ok(summary.includes('1 failed'));
    assert.ok(summary.includes('FAILED: Provider quota exhausted'));
  });
});
