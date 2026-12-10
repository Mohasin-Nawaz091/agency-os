import type { AIProviderAdapter } from '@/lib/ai';
import type { AIProviderName, AgentRoleKey, KnowledgeSourceRef } from '@/types/database';
import { runCoordinatorAgent, buildAccurateWorkflowSummary, sanitizeTaskDependencies } from './coordinator';
import { runResearchAgent } from './research';
import { runProductAgent } from './product';
import { runMarketingAgent } from './marketing';
import type { AgentRuntimeConfig, SpecialistExecutionResult, SpecialistInput } from './schemas';

export {
  runCoordinatorAgent,
  buildAccurateWorkflowSummary,
  sanitizeTaskDependencies,
  runResearchAgent,
  runProductAgent,
  runMarketingAgent,
};
export * from './schemas';

export async function executeSpecialistByRole(params: {
  role: Exclude<AgentRoleKey, 'coordinator'>;
  input: SpecialistInput;
  sourcesUsed: KnowledgeSourceRef[];
  runtime: AgentRuntimeConfig;
  customAdapters?: Record<AIProviderName, AIProviderAdapter>;
}): Promise<SpecialistExecutionResult> {
  switch (params.role) {
    case 'research':
      return await runResearchAgent(
        params.input,
        params.sourcesUsed,
        params.runtime,
        params.customAdapters
      );
    case 'product':
      return await runProductAgent(
        params.input,
        params.sourcesUsed,
        params.runtime,
        params.customAdapters
      );
    case 'marketing':
      return await runMarketingAgent(
        params.input,
        params.sourcesUsed,
        params.runtime,
        params.customAdapters
      );
  }
}
