import { z } from 'zod';
import type {
  AIProviderName,
  AgentRecord,
  DeliverableType,
  ExecutionMode,
  KnowledgeSourceRef,
  TokenUsageMetadata,
} from '@/types/database';

export const DeliverableTypeEnum = z.enum([
  'research_report',
  'business_strategy',
  'project_brief',
  'prd',
  'srs',
  'user_stories',
  'marketing_strategy',
  'social_posts',
  'content_calendar',
  'decision_summary',
]);

export const SpecialistRoleEnum = z.enum(['research', 'product', 'marketing']);

export const PlannedTaskSchema = z.object({
  step_key: z
    .string()
    .min(2)
    .max(32)
    .regex(/^[a-z0-9_-]+$/i, 'step_key must be alphanumeric/slug'),
  agent_role: SpecialistRoleEnum,
  title: z.string().min(4).max(140),
  description: z.string().min(10).max(700),
  deliverable_type: DeliverableTypeEnum,
  requires_approval: z.boolean().default(false),
  approval_action_type: z.string().max(64).optional(),
  depends_on_steps: z.array(z.string()).max(4).default([]),
  knowledge_query: z.string().min(3).max(240),
});

export const CoordinatorOutputSchema = z.object({
  workflow_title: z.string().min(4).max(120),
  objective_summary: z.string().min(10).max(500),
  tasks: z.array(PlannedTaskSchema).min(1).max(5),
});

export const SpecialistInputSchema = z.object({
  workflowTitle: z.string(),
  userObjective: z.string(),
  taskTitle: z.string(),
  taskDescription: z.string(),
  deliverableType: DeliverableTypeEnum,
  compactCompanySummary: z.string(),
  projectSummary: z.string().optional(),
  retrievedKnowledgeContext: z.string(),
  upstreamSummaries: z
    .array(
      z.object({
        stepTitle: z.string(),
        agentRole: z.string(),
        summary: z.string(),
      })
    )
    .default([]),
  executionMode: z.enum(['economical', 'quality']).default('economical'),
});

export type SpecialistInput = z.infer<typeof SpecialistInputSchema>;

export const SpecialistOutputSchema = z.object({
  deliverable_title: z.string().min(4).max(160),
  executive_summary: z.string().min(20).max(900),
  content_markdown: z.string().min(80),
  key_decisions: z.array(z.string().min(4).max(280)).max(6).default([]),
  assumptions_and_unknowns: z.array(z.string().min(4).max(280)).max(8).default([]),
  proposed_external_draft: z
    .object({
      action_type: z.string().min(3).max(64),
      summary: z.string().min(5).max(300),
      channels: z.array(z.string()).max(5).default([]),
    })
    .optional(),
});

export type SpecialistOutput = z.infer<typeof SpecialistOutputSchema>;

export interface SpecialistExecutionResult {
  output: SpecialistOutput;
  deliverableType: DeliverableType;
  provider: AIProviderName;
  model: string;
  usage: TokenUsageMetadata;
  sourcesUsed: KnowledgeSourceRef[];
}

export interface AgentRuntimeConfig {
  agentRecord?: AgentRecord | null;
  executionMode: ExecutionMode;
  simulateFailureForProvider?: AIProviderName;
}
