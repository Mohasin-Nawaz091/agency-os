import { generateStructuredOutput, type AIProviderAdapter } from '@/lib/ai';
import type { AIProviderName, DeliverableType, KnowledgeSourceRef } from '@/types/database';
import {
  SpecialistInputSchema,
  SpecialistOutputSchema,
  type AgentRuntimeConfig,
  type SpecialistExecutionResult,
  type SpecialistInput,
} from './schemas';

function getMarketingBlueprint(deliverableType: DeliverableType): string {
  switch (deliverableType) {
    case 'social_posts':
      return 'Include Markdown sections: ## Campaign Overview & Hook Strategy, ## Day-by-Day Ready-to-Publish Social Post Drafts (each post with Headline/Hook, Full Copy, Target Persona, and Call to Action), ## Review & Publishing Checklist';
    case 'content_calendar':
      return 'Include Markdown sections: ## Content Pillars & Cadence, ## Structured Content Calendar Table (Day/Date, Channel, Topic, Format, Primary CTA), ## Priority Post Drafts';
    case 'marketing_strategy':
    default:
      return 'Include Markdown sections: ## Brand Positioning Statement, ## Core Messaging Pillars, ## Audience Segments & Channels, ## Launch Campaign Playbook, ## Conversion Calls-to-Action & Metrics';
  }
}

export async function runMarketingAgent(
  rawInput: SpecialistInput,
  sourcesUsed: KnowledgeSourceRef[],
  runtime: AgentRuntimeConfig,
  customAdapters?: Record<AIProviderName, AIProviderAdapter>
): Promise<SpecialistExecutionResult> {
  const input = SpecialistInputSchema.parse(rawInput);
  const record = runtime.agentRecord;
  const blueprint = getMarketingBlueprint(input.deliverableType);

  const customGuidance = record?.instructions?.trim()
    ? `\nWorkspace Marketing Instructions:\n${record.instructions.trim()}`
    : '';

  const systemInstruction = `You are the Growth & Marketing Lead Agent in AGENCY OS.
Your responsibility is to craft differentiated brand positioning, messaging frameworks, content calendars, and high-converting social launch drafts aligned with the organization's brand voice and target audience.

SAFETY & QUALITY RULES:
1. Match the organization's Brand Voice and Target Audience from the Company Profile Summary.
2. Build directly on upstream Research and Product/Strategy summaries so messaging reflects real positioning and service offerings.
3. All external posts, emails, or campaigns are DRAFTS requiring founder approval — never state that posts have already been published externally.
4. Populate proposed_external_draft whenever generating social post drafts, content calendars, or public launch campaigns.
5. ${blueprint}.${customGuidance}`;

  const upstreamBlock =
    input.upstreamSummaries.length > 0
      ? `\nCompleted Upstream Agent Summaries:\n${input.upstreamSummaries
          .map((u) => `- ${u.stepTitle} (${u.agentRole}): ${u.summary}`)
          .join('\n')}`
      : '';

  const prompt = `Workflow: ${input.workflowTitle}
Overall Founder Objective: ${input.userObjective}

Assigned Marketing Task: ${input.taskTitle}
Task Scope: ${input.taskDescription}
Deliverable Type: ${input.deliverableType}

Company Profile Summary (including Brand Voice & Target Audience):
${input.compactCompanySummary}
${input.projectSummary ? `\nProject Context:\n${input.projectSummary}` : ''}

Retrieved Company Brain Sources:
${input.retrievedKnowledgeContext}${upstreamBlock}`;

  const schemaDescription = `{
  "deliverable_title": "Specific title for this marketing deliverable",
  "executive_summary": "Concise 2-4 sentence summary of positioning and campaign deliverables",
  "content_markdown": "Complete Markdown deliverable following: ${blueprint}",
  "key_decisions": ["1-4 brand positioning or messaging decisions suitable for Company Brain"],
  "assumptions_and_unknowns": ["Channel assumptions, audience hypotheses, or creative assets needed"],
  "proposed_external_draft": {
    "action_type": "social_campaign_draft | content_calendar_approval | positioning_signoff",
    "summary": "Brief description of the external campaign draft queued for founder sign-off",
    "channels": ["LinkedIn", "Website", "etc."]
  }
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
      temperature: 0.35,
      simulateFailureForProvider: runtime.simulateFailureForProvider,
    },
    customAdapters
  );

  // Ensure external social/campaign deliverables always carry a proposed_external_draft record
  const defaultDraft =
    !result.data.proposed_external_draft &&
    (input.deliverableType === 'social_posts' || input.deliverableType === 'content_calendar')
      ? {
          action_type: `${input.deliverableType}_draft`,
          summary: result.data.executive_summary.slice(0, 260),
          channels: ['Social / External Draft'],
        }
      : result.data.proposed_external_draft;

  return {
    output: {
      ...result.data,
      proposed_external_draft: defaultDraft,
    },
    deliverableType: input.deliverableType,
    provider: result.provider,
    model: result.model,
    usage: result.usage,
    sourcesUsed,
  };
}
