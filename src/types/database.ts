export type MemberRole = 'owner' | 'admin' | 'member';

export type WorkflowStatus =
  | 'queued'
  | 'running'
  | 'waiting_approval'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type TaskStatus =
  | 'queued'
  | 'running'
  | 'waiting_approval'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type AgentRoleKey = 'coordinator' | 'research' | 'product' | 'marketing';

export type AIProviderName = 'gemini' | 'openai' | 'anthropic';

export type ExecutionMode = 'economical' | 'quality';

export type KnowledgeItemType = 'note' | 'file' | 'decision' | 'url' | 'meeting';

export type KnowledgeTrustStatus =
  | 'approved_fact'
  | 'imported_source'
  | 'ai_suggestion'
  | 'archived';

export type DeliverableType =
  | 'research_report'
  | 'business_strategy'
  | 'project_brief'
  | 'prd'
  | 'srs'
  | 'user_stories'
  | 'marketing_strategy'
  | 'social_posts'
  | 'content_calendar'
  | 'decision_summary';

export type DeliverableStatus = 'draft' | 'in_review' | 'approved' | 'rejected';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type ProjectStatus = 'planning' | 'active' | 'paused' | 'completed' | 'archived';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  created_by: string;
  created_at: string;
  updated_at?: string;
}

export interface OrganizationMember {
  id: string;
  organization_id: string;
  user_id: string;
  role: MemberRole;
  created_at: string;
}

export interface CompanyProfile {
  id: string;
  organization_id: string;
  description: string;
  industry: string;
  services: string;
  target_audience: string;
  brand_voice: string;
  goals: string;
  compact_summary?: string | null;
  updated_at: string;
}

export interface Project {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  created_by: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AgentRecord {
  id: string;
  organization_id: string | null;
  role_key: AgentRoleKey;
  name: string;
  role: string;
  instructions: string;
  allowed_knowledge_scope: string[];
  provider: AIProviderName | 'auto';
  model: string;
  max_output_tokens: number;
  is_enabled: boolean;
  created_at: string;
  updated_at?: string;
}

export interface PlannedTaskSpec {
  step_key: string;
  agent_role: Exclude<AgentRoleKey, 'coordinator'>;
  title: string;
  description: string;
  deliverable_type: DeliverableType;
  requires_approval: boolean;
  approval_action_type?: string;
  depends_on_steps: string[];
  knowledge_query: string;
}

export interface WorkflowPlanJson {
  objective_summary: string;
  execution_mode: ExecutionMode;
  selected_specialists: Exclude<AgentRoleKey, 'coordinator'>[];
  tasks: PlannedTaskSpec[];
  coordinator_provider?: string;
  coordinator_model?: string;
  usage?: TokenUsageMetadata;
}

export interface TokenUsageMetadata {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  latency_ms?: number;
  fallback_used?: boolean;
  attempted_providers?: Array<{
    provider: string;
    model: string;
    outcome: 'success' | 'error';
    error_category?: string;
  }>;
}

export interface Workflow {
  id: string;
  organization_id: string;
  project_id: string | null;
  created_by: string | null;
  title: string;
  user_request: string;
  execution_mode: ExecutionMode;
  status: WorkflowStatus;
  plan_json: WorkflowPlanJson | null;
  summary: string | null;
  usage_metadata: TokenUsageMetadata | null;
  idempotency_key: string;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at?: string;
}

export interface KnowledgeSourceRef {
  knowledge_item_id: string;
  chunk_id?: string;
  title: string;
  item_type: KnowledgeItemType;
  trust_status: KnowledgeTrustStatus;
  snippet: string;
  score?: number;
}

export interface WorkflowTask {
  id: string;
  workflow_id: string;
  organization_id: string;
  agent_id: string | null;
  agent_role: Exclude<AgentRoleKey, 'coordinator'>;
  step_key: string;
  title: string;
  description: string;
  deliverable_type: DeliverableType;
  requires_approval: boolean;
  input_json: Record<string, unknown>;
  output_json: {
    deliverable_id?: string;
    approval_id?: string;
    executive_summary?: string;
    key_decisions?: string[];
    assumptions_and_unknowns?: string[];
    sources_used?: KnowledgeSourceRef[];
    usage?: TokenUsageMetadata;
  } | null;
  status: TaskStatus;
  depends_on: string[]; // UUIDs of prerequisite workflow_tasks
  attempt_count: number;
  provider: string | null;
  model: string | null;
  error_code: string | null;
  error_message: string | null;
  idempotency_key: string;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at?: string;
}

export interface KnowledgeItem {
  id: string;
  organization_id: string;
  project_id: string | null;
  title: string;
  item_type: KnowledgeItemType;
  source_name: string | null;
  storage_path: string | null;
  file_size_bytes: number | null;
  mime_type: string | null;
  content_text: string;
  content_hash: string;
  extraction_status: 'ready' | 'processing' | 'failed';
  status: KnowledgeTrustStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeChunk {
  id: string;
  knowledge_item_id: string;
  organization_id: string;
  chunk_index: number;
  content: string;
  content_hash: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
}

export interface Deliverable {
  id: string;
  organization_id: string;
  project_id: string | null;
  workflow_id: string | null;
  task_id: string | null;
  title: string;
  deliverable_type: DeliverableType;
  content_markdown: string;
  sources_json: KnowledgeSourceRef[];
  status: DeliverableStatus;
  created_at: string;
  updated_at: string;
}

export interface ApprovalItem {
  id: string;
  organization_id: string;
  workflow_id: string | null;
  task_id: string | null;
  deliverable_id: string | null;
  title: string;
  action_type: string;
  action_payload: Record<string, unknown>;
  status: ApprovalStatus;
  reviewer_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  organization_id: string;
  workflow_id: string | null;
  task_id: string | null;
  event_type: string;
  message: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
}

export interface Conversation {
  id: string;
  organization_id: string;
  project_id: string | null;
  created_by: string | null;
  title: string;
  rolling_summary: string | null;
  created_at: string;
  updated_at?: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  organization_id: string;
  role: 'user' | 'assistant' | 'system';
  agent_id: string | null;
  content: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
}
