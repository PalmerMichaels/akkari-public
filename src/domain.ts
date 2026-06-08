import type {
  ActionSuggestion,
  AppState,
  AuditEvent,
  Customer,
  DashboardMetrics,
  Integration,
  OperationTask,
  QueueItem,
  TaskStatus
} from "./types";

const highRiskSentiments = new Set(["urgent", "at-risk"]);

export function findCustomer(state: AppState, customerId: string): Customer | undefined {
  return state.customers.find((customer) => customer.id === customerId);
}

export function isOverdue(dueAt: string, now = new Date()): boolean {
  return new Date(dueAt).getTime() < now.getTime();
}

export function computeDashboardMetrics(state: AppState, now = new Date()): DashboardMetrics {
  const openQueueItems = state.queue.filter((item) => item.status !== "closed");
  const completedTasks = state.tasks.filter((task) => task.status === "done").length;
  const healthTotal = state.customers.reduce((total, customer) => total + customer.health, 0);

  return {
    openQueue: openQueueItems.length,
    overdueQueue: openQueueItems.filter((item) => isOverdue(item.dueAt, now)).length,
    pendingSuggestions: state.suggestions.filter((suggestion) => suggestion.status === "pending").length,
    connectedIntegrations: state.integrations.filter((integration) => integration.status === "connected").length,
    taskCompletionRate: state.tasks.length === 0 ? 0 : Math.round((completedTasks / state.tasks.length) * 100),
    averageHealth: state.customers.length === 0 ? 0 : Math.round(healthTotal / state.customers.length),
    atRiskCustomers: state.customers.filter((customer) => customer.health < 60).length
  };
}

export function scoreQueueItem(item: QueueItem, customer: Customer | undefined, now = new Date()): number {
  const sentimentBoost = item.sentiment === "urgent" ? 30 : item.sentiment === "at-risk" ? 20 : 0;
  const overdueBoost = isOverdue(item.dueAt, now) ? 25 : 0;
  const healthBoost = customer && customer.health < 60 ? 15 : 0;
  return item.priority * 10 + sentimentBoost + overdueBoost + healthBoost;
}

export function rankQueueItems(state: AppState, now = new Date()): QueueItem[] {
  return [...state.queue]
    .filter((item) => item.status !== "closed")
    .sort((left, right) => {
      const leftScore = scoreQueueItem(left, findCustomer(state, left.customerId), now);
      const rightScore = scoreQueueItem(right, findCustomer(state, right.customerId), now);
      return rightScore - leftScore;
    });
}

export function generateActionSuggestions(state: AppState, now = new Date()): ActionSuggestion[] {
  const existingOpenSuggestionKeys = new Set(
    state.suggestions
      .filter((suggestion) => suggestion.status === "pending")
      .map((suggestion) => `${suggestion.customerId}:${suggestion.queueItemId ?? "account"}`)
  );

  return rankQueueItems(state, now).flatMap((item, index): ActionSuggestion[] => {
    const customer = findCustomer(state, item.customerId);
    if (!customer) {
      return [];
    }

    const key = `${customer.id}:${item.id}`;
    if (existingOpenSuggestionKeys.has(key)) {
      return [];
    }

    const risky = highRiskSentiments.has(item.sentiment) || customer.health < 60 || isOverdue(item.dueAt, now);
    if (!risky && item.priority < 4) {
      return [];
    }

    const billingReviewNeeded = item.tags.includes("billing") || item.summary.toLowerCase().includes("invoice");
    const integrationGap = state.integrations.some(
      (integration) => integration.category === "Billing" && integration.status !== "connected" && billingReviewNeeded
    );
    const impact = item.priority >= 4 || customer.health < 60 ? "high" : "medium";
    const confidence = Math.min(95, 68 + item.priority * 4 + (isOverdue(item.dueAt, now) ? 8 : 0) + (customer.health < 60 ? 7 : 0));

    return [
      {
        id: `suggestion-auto-${item.id}-${index + 1}`,
        customerId: customer.id,
        queueItemId: item.id,
        title: billingReviewNeeded ? "Prepare a billing-safe response plan" : "Prepare the next customer update",
        rationale: integrationGap
          ? "The account is waiting on a billing answer while the mock billing integration needs review, so a human-approved task should reconcile the source data."
          : "Queue priority, customer health, sentiment, and SLA timing indicate this item should receive a proactive response.",
        impact,
        confidence,
        nextStep: billingReviewNeeded
          ? "Create a task to compare usage details, draft the explanation, and flag any credit request for approval."
          : "Create a task to draft the customer update, identify owner follow-up, and set the next checkpoint.",
        status: "pending",
        createdAt: now.toISOString()
      }
    ];
  });
}

export function createTaskFromSuggestion(
  state: AppState,
  suggestionId: string,
  now = new Date()
): { task: OperationTask; auditEvent: AuditEvent } | undefined {
  const suggestion = state.suggestions.find((item) => item.id === suggestionId);
  if (!suggestion || suggestion.status !== "pending") {
    return undefined;
  }

  const customer = findCustomer(state, suggestion.customerId);
  const dueAt = new Date(now.getTime() + 1000 * 60 * 60 * 6).toISOString();
  const task: OperationTask = {
    id: `task-${suggestion.id}`,
    customerId: suggestion.customerId,
    title: suggestion.nextStep,
    source: suggestion.title,
    status: "queued",
    dueAt,
    owner: customer?.owner ?? "Customer Operations"
  };

  return {
    task,
    auditEvent: {
      id: `audit-${suggestion.id}`,
      actor: "Workspace Admin",
      action: "Approved autonomous suggestion",
      detail: `${suggestion.title} became a queued task${customer ? ` for ${customer.name}` : ""}.`,
      createdAt: now.toISOString()
    }
  };
}

export function nextIntegrationStatus(integration: Integration): Integration["status"] {
  if (integration.status === "connected") {
    return "needs-review";
  }
  if (integration.status === "needs-review") {
    return "connected";
  }
  return "connected";
}

export function taskStatusLabel(status: TaskStatus): string {
  return status
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
