import { generateStructuredOutput, type AIProviderAdapter } from '@/lib/ai';
import type { AIProviderName, DeliverableType, KnowledgeSourceRef } from '@/types/database';
import {
  SpecialistInputSchema,
  SpecialistOutputSchema,
  type AgentRuntimeConfig,
  type SpecialistExecutionResult,
  type SpecialistInput,
} from './schemas';

function getProductBlueprint(deliverableType: DeliverableType): string {
  switch (deliverableType) {
    case 'prd':
      return 'Include Markdown sections: ## Product Goal & Scope, ## User Personas, ## Functional Requirements, ## Non-Functional Requirements, ## User Stories & Acceptance Criteria, ## Prioritized Development Tasks, ## Open Questions';
    case 'srs':
      return 'Include Markdown sections: ## System Overview, ## Architecture & Data Model, ## API & Integration Contracts, ## Security & Access Controls, ## Performance & Reliability Requirements, ## Verification Checklist';
    case 'user_stories':
      return 'Include Markdown sections: ## Sprint Objective, ## Epics & User Stories (with Given/When/Then Acceptance Criteria), ## Sequenced Engineering Tasks, ## Dependencies & Risks';
    case 'project_brief':
      return 'Include Markdown sections: ## Project Summary, ## Problem & Opportunity, ## Deliverables & Milestones, ## Success Metrics, ## Constraints & Assumptions';
    case 'business_strategy':
    default:
      return 'Include Markdown sections: ## Strategic Thesis, ## Offer & Service Architecture, ## Pricing & Unit Economics Model, ## 30-60-90 Day Execution Plan, ## Key Metrics & Risk Mitigations';
  }
}

export async function runProductAgent(
  rawInput: SpecialistInput,
  sourcesUsed: KnowledgeSourceRef[],
  runtime: AgentRuntimeConfig,
  customAdapters?: Record<AIProviderName, AIProviderAdapter>
): Promise<SpecialistExecutionResult> {
  const input = SpecialistInputSchema.parse(rawInput);
  const record = runtime.agentRecord;
  const blueprint = getProductBlueprint(input.deliverableType);

  const customGuidance = record?.instructions?.trim()
    ? `\nWorkspace Product & Strategy Instructions:\n${record.instructions.trim()}`
    : '';

  const systemInstruction = `You are the Product & Strategy Lead Agent in AGENCY OS.
Your responsibility is to transform founder objectives, Company Brain context, and upstream research summaries into actionable, structured product, engineering, or business strategy documents.

QUALITY & EFFICIENCY RULES:
1. Build directly on upstream research summaries instead of repeating generic market background.
2. Make requirements, milestones, acceptance criteria, and strategic choices concrete and testable.
3. Reference Company Brain sources by title (e.g., [Source 1]) wherever internal context informs decisions.
4. ${blueprint}.${customGuidance}`;

  const upstreamBlock =
    input.upstreamSummaries.length > 0
      ? `\nCompleted Upstream Agent Summaries:\n${input.upstreamSummaries
          .map((u) => `- ${u.stepTitle} (${u.agentRole}): ${u.summary}`)
          .join('\n')}`
      : '';

  const prompt = `Workflow: ${input.workflowTitle}
Overall Founder Objective: ${input.userObjective}

Assigned Product/Strategy Task: ${input.taskTitle}
Task Scope: ${input.taskDescription}
Deliverable Type: ${input.deliverableType}

Company Profile Summary:
${input.compactCompanySummary}
${input.projectSummary ? `\nProject Context:\n${input.projectSummary}` : ''}

Retrieved Company Brain Sources:
${input.retrievedKnowledgeContext}${upstreamBlock}`;

  const schemaDescription = `{
  "deliverable_title": "Clear, professional title for this ${input.deliverableType.replace(/_/g, ' ')}",
  "executive_summary": "Concise 2-4 sentence summary of core architecture/strategy decisions for downstream agents",
  "content_markdown": "Complete Markdown deliverable following: ${blueprint}",
  "key_decisions": ["2-5 concrete product or strategy decisions that can be saved to Company Brain"],
  "assumptions_and_unknowns": ["Explicit dependencies, scope boundaries, or unverified assumptions"]
}`;

  const result = await generateStructuredOutput(
    {
      systemInstruction,
      prompt,
      schema: SpecialistOutputSchema,
      schemaDescription,
      executionMode: runtime.executionMode,
      preferredProvider:
        record?.provider && record.provider !== 'auto' ? record.provider : 'auto',
      preferredModel: record?.model && record.model !== 'auto' ? record.model : undefined,
      maxOutputTokens: Math.min(record?.max_output_tokens ?? 2400, 3600),
      temperature: 0.25,
      simulateFailureForProvider: runtime.simulateFailureForProvider,
    },
    customAdapters
  );

  return {
    output: result.data,
    deliverableType: input.deliverableType,
    provider: result.provider,
    model: result.model,
    usage: result.usage,
    sourcesUsed,
  };
}
