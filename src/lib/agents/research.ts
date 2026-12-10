import { generateStructuredOutput, type AIProviderAdapter } from '@/lib/ai';
import type { AIProviderName, KnowledgeSourceRef } from '@/types/database';
import {
  SpecialistInputSchema,
  SpecialistOutputSchema,
  type AgentRuntimeConfig,
  type SpecialistExecutionResult,
  type SpecialistInput,
} from './schemas';

const RESEARCH_SCHEMA_DESCRIPTION = `{
  "deliverable_title": "Specific title for the research report",
  "executive_summary": "Concise 2-4 sentence summary of key findings for downstream Product & Marketing agents",
  "content_markdown": "Structured Markdown report with sections: ## Executive Overview, ## Target Customer & Pain Points, ## Competitive & Market Landscape, ## Strategic Opportunities & Risks, ## Assumptions & Unknowns",
  "key_decisions": ["1-4 concrete strategic takeaways suitable for Company Brain review"],
  "assumptions_and_unknowns": ["Explicit list of unverified assumptions, market hypotheses, or data gaps requiring primary validation"]
}`;

export async function runResearchAgent(
  rawInput: SpecialistInput,
  sourcesUsed: KnowledgeSourceRef[],
  runtime: AgentRuntimeConfig,
  customAdapters?: Record<AIProviderName, AIProviderAdapter>
): Promise<SpecialistExecutionResult> {
  const input = SpecialistInputSchema.parse(rawInput);
  const record = runtime.agentRecord;

  const customGuidance = record?.instructions?.trim()
    ? `\nWorkspace Research Instructions:\n${record.instructions.trim()}`
    : '';

  const systemInstruction = `You are the Research Specialist Agent in AGENCY OS.
Your role is to produce rigorous market, customer, and competitor analysis grounded in the organization's verified Company Brain context and structured domain reasoning.

STRICT EPISTEMIC & HONESTY RULES:
1. NEVER claim you performed live web scraping or real-time internet browsing.
2. NEVER fabricate citations, fake URLs, or invented exact statistics.
3. Distinguish clearly between:
   - Verified workspace facts cited from Company Brain sources (reference them by title, e.g., [Source 1]).
   - Directional market analysis and working hypotheses.
4. Always include a dedicated "## Assumptions & Unknowns" section in content_markdown and populate assumptions_and_unknowns with concrete unknowns the founder should validate.${customGuidance}`;

  const upstreamBlock =
    input.upstreamSummaries.length > 0
      ? `\nCompleted Upstream Findings:\n${input.upstreamSummaries
          .map((u) => `- ${u.stepTitle} (${u.agentRole}): ${u.summary}`)
          .join('\n')}`
      : '';

  const prompt = `Workflow: ${input.workflowTitle}
Overall Founder Objective: ${input.userObjective}

Assigned Research Task: ${input.taskTitle}
Task Scope: ${input.taskDescription}
Target Deliverable Type: ${input.deliverableType}

Company Profile Summary:
${input.compactCompanySummary}
${input.projectSummary ? `\nProject Context:\n${input.projectSummary}` : ''}

Retrieved Company Brain Sources:
${input.retrievedKnowledgeContext}${upstreamBlock}`;

  const result = await generateStructuredOutput(
    {
      systemInstruction,
      prompt,
      schema: SpecialistOutputSchema,
      schemaDescription: RESEARCH_SCHEMA_DESCRIPTION,
      executionMode: runtime.executionMode,
      preferredProvider:
        record?.provider && record.provider !== 'auto' ? record.provider : 'auto',
      preferredModel: record?.model && record.model !== 'auto' ? record.model : undefined,
      maxOutputTokens: Math.min(record?.max_output_tokens ?? 2000, 3200),
      temperature: 0.25,
      simulateFailureForProvider: runtime.simulateFailureForProvider,
    },
    customAdapters
  );

  let markdown = result.data.content_markdown.trim();
  if (
    !markdown.toLowerCase().includes('assumptions') &&
    result.data.assumptions_and_unknowns.length > 0
  ) {
    markdown += `\n\n## Assumptions & Unknowns\n${result.data.assumptions_and_unknowns
      .map((item) => `- ${item}`)
      .join('\n')}`;
  }

  return {
    output: {
      ...result.data,
      content_markdown: markdown,
    },
    deliverableType: input.deliverableType,
    provider: result.provider,
    model: result.model,
    usage: result.usage,
    sourcesUsed,
  };
}
