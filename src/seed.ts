import type { AppState } from "./types";

export const DEMO_NOW = "2026-04-15T15:30:00.000Z";

export const seedState: AppState = {
  workspace: {
    name: "Northstar Operations Lab",
    team: "Customer Operations",
    timezone: "America/Los_Angeles",
    operatingMode: "assisted",
    approvalPolicy: "Require approval before customer-facing replies or billing changes.",
    onboarded: false
  },
  customers: [
    {
      id: "cust-arcade",
      name: "Arcade Supply Co.",
      segment: "Growth",
      plan: "Scale",
      owner: "Mina Patel",
      health: 62,
      arr: 54000
    },
    {
      id: "cust-summit",
      name: "Summit Robotics",
      segment: "Enterprise",
      plan: "Enterprise",
      owner: "Leo Grant",
      health: 84,
      arr: 188000
    },
    {
      id: "cust-olive",
      name: "Olive Street Labs",
      segment: "Startup",
      plan: "Launch",
      owner: "Priya Rao",
      health: 47,
      arr: 18000
    },
    {
      id: "cust-ridge",
      name: "Ridgeway Health",
      segment: "Enterprise",
      plan: "Enterprise",
      owner: "Mina Patel",
      health: 73,
      arr: 232000
    }
  ],
  queue: [
    {
      id: "queue-101",
      customerId: "cust-arcade",
      channel: "Slack",
      subject: "Shipment webhook failures after warehouse migration",
      summary: "Customer reports failed outbound events for two regional warehouses and needs an update before their daily standup.",
      sentiment: "urgent",
      status: "open",
      priority: 5,
      createdAt: "2026-04-15T13:05:00.000Z",
      dueAt: "2026-04-15T15:00:00.000Z",
      tags: ["webhooks", "sla-risk", "operations"]
    },
    {
      id: "queue-102",
      customerId: "cust-summit",
      channel: "Email",
      subject: "Quarterly business review prep",
      summary: "Executive sponsor asked for adoption highlights, unresolved risks, and renewal expansion options.",
      sentiment: "neutral",
      status: "triaged",
      priority: 3,
      createdAt: "2026-04-15T11:35:00.000Z",
      dueAt: "2026-04-16T00:00:00.000Z",
      tags: ["qbr", "renewal"]
    },
    {
      id: "queue-103",
      customerId: "cust-olive",
      channel: "Portal",
      subject: "Confusing invoice line item",
      summary: "Founder believes usage-based charges are duplicated and has paused rollout until finance receives a clear explanation.",
      sentiment: "at-risk",
      status: "open",
      priority: 4,
      createdAt: "2026-04-15T12:20:00.000Z",
      dueAt: "2026-04-15T18:30:00.000Z",
      tags: ["billing", "adoption-risk"]
    },
    {
      id: "queue-104",
      customerId: "cust-ridge",
      channel: "Voice",
      subject: "Need status-page language for clinical team",
      summary: "Operations lead wants approved language for a minor incident before sending internal notice to clinicians.",
      sentiment: "neutral",
      status: "waiting",
      priority: 2,
      createdAt: "2026-04-14T20:15:00.000Z",
      dueAt: "2026-04-15T22:00:00.000Z",
      tags: ["incident-comms", "status-page"]
    }
  ],
  suggestions: [
    {
      id: "suggestion-201",
      customerId: "cust-arcade",
      queueItemId: "queue-101",
      title: "Draft an SLA-safe webhook recovery update",
      rationale: "The queue item is overdue, urgent, and tied to operational blockers. A concise recovery note should reduce customer uncertainty.",
      impact: "high",
      confidence: 88,
      nextStep: "Prepare customer-facing update with incident timeline, workaround, and next checkpoint.",
      status: "pending",
      createdAt: "2026-04-15T15:10:00.000Z"
    },
    {
      id: "suggestion-202",
      customerId: "cust-olive",
      queueItemId: "queue-103",
      title: "Open a billing review task before adoption stalls",
      rationale: "Low account health plus billing confusion indicates a preventable churn risk.",
      impact: "high",
      confidence: 82,
      nextStep: "Compare invoice usage rows against contract terms and send a plain-language explanation.",
      status: "pending",
      createdAt: "2026-04-15T15:12:00.000Z"
    }
  ],
  tasks: [
    {
      id: "task-301",
      customerId: "cust-summit",
      title: "Assemble QBR adoption highlights",
      source: "Manual kickoff",
      status: "in-progress",
      dueAt: "2026-04-16T18:00:00.000Z",
      owner: "Leo Grant"
    },
    {
      id: "task-302",
      customerId: "cust-ridge",
      title: "Approve incident communication snippet",
      source: "Mock status integration",
      status: "queued",
      dueAt: "2026-04-15T23:30:00.000Z",
      owner: "Mina Patel"
    }
  ],
  integrations: [
    {
      id: "int-crm",
      name: "Mock CRM",
      category: "CRM",
      status: "connected",
      lastSync: "2026-04-15T15:00:00.000Z",
      coverage: 96
    },
    {
      id: "int-helpdesk",
      name: "Mock Helpdesk",
      category: "Helpdesk",
      status: "connected",
      lastSync: "2026-04-15T15:05:00.000Z",
      coverage: 91
    },
    {
      id: "int-billing",
      name: "Mock Billing",
      category: "Billing",
      status: "needs-review",
      lastSync: "2026-04-14T23:45:00.000Z",
      coverage: 68
    },
    {
      id: "int-status",
      name: "Mock Status Page",
      category: "Status",
      status: "connected",
      lastSync: "2026-04-15T14:40:00.000Z",
      coverage: 88
    },
    {
      id: "int-warehouse",
      name: "Mock Warehouse",
      category: "Warehouse",
      status: "disabled",
      lastSync: "2026-04-12T09:00:00.000Z",
      coverage: 0
    }
  ],
  auditLog: [
    {
      id: "audit-401",
      actor: "Mock Integration",
      action: "Synced queue context",
      detail: "Imported 4 synthetic queue items from mocked helpdesk and Slack sources.",
      createdAt: "2026-04-15T15:05:00.000Z"
    },
    {
      id: "audit-402",
      actor: "Autonomous Agent",
      action: "Generated suggestions",
      detail: "Created 2 pending action suggestions using priority, SLA, sentiment, and health signals.",
      createdAt: "2026-04-15T15:12:00.000Z"
    }
  ]
};

export function createSeedState(): AppState {
  return structuredClone(seedState);
}
