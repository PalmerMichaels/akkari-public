export type QueueStatus = "open" | "triaged" | "waiting" | "closed";
export type Sentiment = "positive" | "neutral" | "at-risk" | "urgent";
export type SuggestionStatus = "pending" | "approved" | "dismissed";
export type TaskStatus = "queued" | "in-progress" | "blocked" | "done";
export type IntegrationStatus = "connected" | "needs-review" | "disabled";

export interface Workspace {
  name: string;
  team: string;
  timezone: string;
  operatingMode: "assisted" | "autonomous" | "review-only";
  approvalPolicy: string;
  onboarded: boolean;
}

export interface Customer {
  id: string;
  name: string;
  segment: "Startup" | "Growth" | "Enterprise";
  plan: string;
  owner: string;
  health: number;
  arr: number;
}

export interface QueueItem {
  id: string;
  customerId: string;
  channel: "Email" | "Slack" | "Portal" | "Voice";
  subject: string;
  summary: string;
  sentiment: Sentiment;
  status: QueueStatus;
  priority: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
  dueAt: string;
  tags: string[];
}

export interface ActionSuggestion {
  id: string;
  customerId: string;
  queueItemId?: string;
  title: string;
  rationale: string;
  impact: "low" | "medium" | "high";
  confidence: number;
  nextStep: string;
  status: SuggestionStatus;
  createdAt: string;
}

export interface OperationTask {
  id: string;
  customerId: string;
  title: string;
  source: string;
  status: TaskStatus;
  dueAt: string;
  owner: string;
}

export interface Integration {
  id: string;
  name: string;
  category: "CRM" | "Helpdesk" | "Billing" | "Status" | "Warehouse";
  status: IntegrationStatus;
  lastSync: string;
  coverage: number;
}

export interface AuditEvent {
  id: string;
  actor: "Workspace Admin" | "Autonomous Agent" | "Mock Integration";
  action: string;
  detail: string;
  createdAt: string;
}

export interface AppState {
  workspace: Workspace;
  customers: Customer[];
  queue: QueueItem[];
  suggestions: ActionSuggestion[];
  tasks: OperationTask[];
  integrations: Integration[];
  auditLog: AuditEvent[];
}

export interface DashboardMetrics {
  openQueue: number;
  overdueQueue: number;
  pendingSuggestions: number;
  connectedIntegrations: number;
  taskCompletionRate: number;
  averageHealth: number;
  atRiskCustomers: number;
}
