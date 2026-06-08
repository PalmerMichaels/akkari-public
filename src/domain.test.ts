import { describe, expect, it } from "vitest";
import {
  computeDashboardMetrics,
  createTaskFromSuggestion,
  generateActionSuggestions,
  rankQueueItems
} from "./domain";
import { createSeedState, DEMO_NOW } from "./seed";

describe("operations domain", () => {
  it("computes dashboard metrics from seeded workspace state", () => {
    const state = createSeedState();
    const metrics = computeDashboardMetrics(state, new Date(DEMO_NOW));

    expect(metrics.openQueue).toBe(4);
    expect(metrics.overdueQueue).toBe(1);
    expect(metrics.pendingSuggestions).toBe(2);
    expect(metrics.connectedIntegrations).toBe(3);
    expect(metrics.atRiskCustomers).toBe(1);
  });

  it("ranks urgent overdue queue work first", () => {
    const state = createSeedState();
    const ranked = rankQueueItems(state, new Date(DEMO_NOW));

    expect(ranked[0]?.id).toBe("queue-101");
  });

  it("creates suggestions only for new risky queue items", () => {
    const state = createSeedState();
    state.suggestions = state.suggestions.filter((suggestion) => suggestion.queueItemId !== "queue-103");
    const suggestions = generateActionSuggestions(state, new Date(DEMO_NOW));

    expect(suggestions.some((suggestion) => suggestion.queueItemId === "queue-103")).toBe(true);
    expect(suggestions.every((suggestion) => suggestion.status === "pending")).toBe(true);
  });

  it("turns an approved suggestion into a queued task and audit event", () => {
    const state = createSeedState();
    const result = createTaskFromSuggestion(state, "suggestion-201", new Date(DEMO_NOW));

    expect(result?.task.status).toBe("queued");
    expect(result?.task.customerId).toBe("cust-arcade");
    expect(result?.auditEvent.action).toBe("Approved autonomous suggestion");
  });
});
