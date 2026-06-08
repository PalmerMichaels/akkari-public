import "./styles.css";
import {
  computeDashboardMetrics,
  createTaskFromSuggestion,
  findCustomer,
  generateActionSuggestions,
  isOverdue,
  nextIntegrationStatus,
  rankQueueItems,
  taskStatusLabel
} from "./domain";
import { createSeedState, DEMO_NOW } from "./seed";
import type { AppState, AuditEvent, IntegrationStatus, QueueStatus, TaskStatus } from "./types";

const storageKey = "akkari-public-state-v1";
const root = document.querySelector<HTMLDivElement>("#app");
let state = loadState();

if (!root) {
  throw new Error("App root not found");
}

const app = root;

function loadState(): AppState {
  const stored = window.localStorage.getItem(storageKey);
  if (!stored) {
    return createSeedState();
  }

  try {
    return JSON.parse(stored) as AppState;
  } catch {
    return createSeedState();
  }
}

function saveState(): void {
  window.localStorage.setItem(storageKey, JSON.stringify(state));
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => {
    const replacements: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;"
    };
    return replacements[character];
  });
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function addAudit(actor: AuditEvent["actor"], action: string, detail: string): void {
  state.auditLog.unshift({
    id: `audit-${Date.now()}`,
    actor,
    action,
    detail,
    createdAt: new Date().toISOString()
  });
}

function render(): void {
  const metrics = computeDashboardMetrics(state, new Date(DEMO_NOW));
  app.innerHTML = `
    <header class="hero">
      <nav class="topbar" aria-label="Primary">
        <div>
          <span class="eyebrow">Clean-room demo</span>
          <h1>Autonomous customer operations workspace</h1>
        </div>
        <div class="mode-pill">${escapeHtml(state.workspace.operatingMode)} mode</div>
      </nav>
      <p class="hero-copy">Coordinate synthetic customer queues, approve autonomous recommendations, manage follow-up tasks, and inspect a transparent operations audit trail.</p>
      <div class="notice" role="note">
        This public implementation uses original UI, synthetic data, and mocked integrations only. It is not affiliated with or copied from any proprietary product.
      </div>
    </header>

    <main>
      <section class="panel onboarding" aria-labelledby="onboarding-title">
        <div class="section-heading">
          <div>
            <span class="eyebrow">Step 1</span>
            <h2 id="onboarding-title">Workspace setup</h2>
          </div>
          <span class="status-chip ${state.workspace.onboarded ? "good" : "warn"}">${state.workspace.onboarded ? "Onboarded" : "Needs setup"}</span>
        </div>
        ${renderOnboardingForm()}
      </section>

      <section class="dashboard-grid" aria-label="Operations dashboard">
        ${renderMetricCard("Open queue", String(metrics.openQueue), `${metrics.overdueQueue} overdue`)}
        ${renderMetricCard("Pending suggestions", String(metrics.pendingSuggestions), "Awaiting approval")}
        ${renderMetricCard("Connected integrations", String(metrics.connectedIntegrations), `${state.integrations.length} configured`)}
        ${renderMetricCard("Task completion", `${metrics.taskCompletionRate}%`, "Current workstream")}
        ${renderMetricCard("Average health", String(metrics.averageHealth), `${metrics.atRiskCustomers} accounts at risk`)}
      </section>

      <section class="workspace-grid">
        <div class="panel queue-panel" aria-labelledby="queue-title">
          <div class="section-heading">
            <div>
              <span class="eyebrow">Live desk</span>
              <h2 id="queue-title">Customer queue</h2>
            </div>
            <button class="secondary" data-action="generate-suggestions">Regenerate suggestions</button>
          </div>
          <div class="stack">${renderQueueItems()}</div>
        </div>

        <aside class="panel" aria-labelledby="suggestions-title">
          <div class="section-heading">
            <div>
              <span class="eyebrow">Autonomy layer</span>
              <h2 id="suggestions-title">Action suggestions</h2>
            </div>
          </div>
          <div class="stack">${renderSuggestions()}</div>
        </aside>
      </section>

      <section class="workspace-grid lower">
        <div class="panel" aria-labelledby="tasks-title">
          <div class="section-heading">
            <div>
              <span class="eyebrow">Execution</span>
              <h2 id="tasks-title">Tasks and status</h2>
            </div>
          </div>
          <div class="stack">${renderTasks()}</div>
        </div>

        <div class="panel" aria-labelledby="integrations-title">
          <div class="section-heading">
            <div>
              <span class="eyebrow">Mock sources</span>
              <h2 id="integrations-title">Integrations</h2>
            </div>
          </div>
          <div class="integration-grid">${renderIntegrations()}</div>
        </div>
      </section>

      <section class="panel" aria-labelledby="audit-title">
        <div class="section-heading">
          <div>
            <span class="eyebrow">Governance</span>
            <h2 id="audit-title">Audit history</h2>
          </div>
        </div>
        <div class="timeline">${renderAudit()}</div>
      </section>
    </main>

    <footer>
      <span>State is stored locally for this demo.</span>
      <button class="ghost" data-action="reset-state">Reset seed data</button>
    </footer>
  `;
}

function renderOnboardingForm(): string {
  return `
    <form class="setup-form" data-action="workspace-form">
      <label>
        Workspace name
        <input name="name" value="${escapeHtml(state.workspace.name)}" required />
      </label>
      <label>
        Team
        <input name="team" value="${escapeHtml(state.workspace.team)}" required />
      </label>
      <label>
        Timezone
        <input name="timezone" value="${escapeHtml(state.workspace.timezone)}" required />
      </label>
      <label>
        Operating mode
        <select name="operatingMode">
          ${["assisted", "autonomous", "review-only"]
            .map(
              (mode) =>
                `<option value="${mode}" ${state.workspace.operatingMode === mode ? "selected" : ""}>${mode}</option>`
            )
            .join("")}
        </select>
      </label>
      <label class="wide">
        Approval policy
        <textarea name="approvalPolicy" rows="3">${escapeHtml(state.workspace.approvalPolicy)}</textarea>
      </label>
      <button type="submit">Save workspace setup</button>
    </form>
  `;
}

function renderMetricCard(label: string, value: string, detail: string): string {
  return `
    <article class="metric-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <small>${escapeHtml(detail)}</small>
    </article>
  `;
}

function renderQueueItems(): string {
  return rankQueueItems(state, new Date(DEMO_NOW))
    .map((item) => {
      const customer = findCustomer(state, item.customerId);
      const scoreClass = item.priority >= 4 || item.sentiment === "urgent" ? "hot" : "calm";
      return `
        <article class="queue-card ${scoreClass}">
          <div class="card-topline">
            <span class="status-chip ${scoreClass}">${escapeHtml(item.channel)}</span>
            <span>${escapeHtml(customer?.name ?? "Unknown customer")}</span>
          </div>
          <h3>${escapeHtml(item.subject)}</h3>
          <p>${escapeHtml(item.summary)}</p>
          <div class="card-meta">
            <span>Priority ${item.priority}</span>
            <span>${escapeHtml(item.sentiment)}</span>
            <span class="${isOverdue(item.dueAt, new Date(DEMO_NOW)) ? "danger-text" : ""}">Due ${formatDateTime(item.dueAt)}</span>
            <span>${escapeHtml(item.status)}</span>
          </div>
          <div class="tags">${item.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
          <div class="card-actions">
            ${renderQueueStatusButtons(item.id, item.status)}
          </div>
        </article>
      `;
    })
    .join("");
}

function renderQueueStatusButtons(id: string, status: QueueStatus): string {
  const statuses: QueueStatus[] = ["open", "triaged", "waiting", "closed"];
  return statuses
    .map(
      (nextStatus) =>
        `<button class="tiny ${status === nextStatus ? "active" : ""}" data-action="set-queue-status" data-id="${id}" data-status="${nextStatus}">${nextStatus}</button>`
    )
    .join("");
}

function renderSuggestions(): string {
  const suggestions = state.suggestions.filter((suggestion) => suggestion.status === "pending");
  if (suggestions.length === 0) {
    return `<p class="empty-state">No pending suggestions. Regenerate after queue conditions change.</p>`;
  }

  return suggestions
    .map((suggestion) => {
      const customer = findCustomer(state, suggestion.customerId);
      return `
        <article class="suggestion-card">
          <div class="card-topline">
            <span class="status-chip ${suggestion.impact}">${escapeHtml(suggestion.impact)} impact</span>
            <span>${suggestion.confidence}% confidence</span>
          </div>
          <h3>${escapeHtml(suggestion.title)}</h3>
          <p>${escapeHtml(suggestion.rationale)}</p>
          <small>${escapeHtml(customer?.name ?? "Unknown customer")}</small>
          <div class="next-step">${escapeHtml(suggestion.nextStep)}</div>
          <div class="card-actions">
            <button data-action="approve-suggestion" data-id="${suggestion.id}">Approve</button>
            <button class="secondary" data-action="dismiss-suggestion" data-id="${suggestion.id}">Dismiss</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderTasks(): string {
  if (state.tasks.length === 0) {
    return `<p class="empty-state">No tasks yet. Approve a suggestion to create one.</p>`;
  }

  return state.tasks
    .map((task) => {
      const customer = findCustomer(state, task.customerId);
      const statuses: TaskStatus[] = ["queued", "in-progress", "blocked", "done"];
      return `
        <article class="task-row">
          <div>
            <h3>${escapeHtml(task.title)}</h3>
            <p>${escapeHtml(customer?.name ?? "Unknown customer")} • ${escapeHtml(task.source)} • ${escapeHtml(task.owner)}</p>
          </div>
          <label>
            Status
            <select data-action="set-task-status" data-id="${task.id}">
              ${statuses
                .map(
                  (status) =>
                    `<option value="${status}" ${status === task.status ? "selected" : ""}>${taskStatusLabel(status)}</option>`
                )
                .join("")}
            </select>
          </label>
        </article>
      `;
    })
    .join("");
}

function renderIntegrations(): string {
  return state.integrations
    .map(
      (integration) => `
        <article class="integration-card">
          <div class="card-topline">
            <span class="status-chip ${integration.status}">${escapeHtml(integration.status)}</span>
            <span>${escapeHtml(integration.category)}</span>
          </div>
          <h3>${escapeHtml(integration.name)}</h3>
          <p>Coverage ${integration.coverage}% • last sync ${formatDateTime(integration.lastSync)}</p>
          <div class="meter" aria-label="Coverage ${integration.coverage}%"><span style="width: ${integration.coverage}%"></span></div>
          <button class="secondary" data-action="toggle-integration" data-id="${integration.id}">Cycle status</button>
        </article>
      `
    )
    .join("");
}

function renderAudit(): string {
  return state.auditLog
    .slice(0, 10)
    .map(
      (event) => `
        <article class="audit-event">
          <span>${formatDateTime(event.createdAt)}</span>
          <div>
            <strong>${escapeHtml(event.action)}</strong>
            <p>${escapeHtml(event.detail)}</p>
            <small>${escapeHtml(event.actor)}</small>
          </div>
        </article>
      `
    )
    .join("");
}

app.addEventListener("submit", (event) => {
  const form = (event.target as HTMLElement).closest<HTMLFormElement>('form[data-action="workspace-form"]');
  if (!form) {
    return;
  }

  event.preventDefault();
  const formData = new FormData(form);
  state.workspace = {
    name: String(formData.get("name") ?? state.workspace.name),
    team: String(formData.get("team") ?? state.workspace.team),
    timezone: String(formData.get("timezone") ?? state.workspace.timezone),
    operatingMode: String(formData.get("operatingMode") ?? state.workspace.operatingMode) as AppState["workspace"]["operatingMode"],
    approvalPolicy: String(formData.get("approvalPolicy") ?? state.workspace.approvalPolicy),
    onboarded: true
  };
  addAudit("Workspace Admin", "Saved workspace setup", `${state.workspace.team} is running in ${state.workspace.operatingMode} mode.`);
  saveState();
  render();
});

app.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-action]");
  if (!button) {
    return;
  }

  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === "generate-suggestions") {
    const generated = generateActionSuggestions(state, new Date(DEMO_NOW));
    state.suggestions = [...generated, ...state.suggestions];
    addAudit("Autonomous Agent", "Regenerated suggestions", `Created ${generated.length} new suggestion${generated.length === 1 ? "" : "s"}.`);
  }

  if (action === "approve-suggestion" && id) {
    const result = createTaskFromSuggestion(state, id);
    const suggestion = state.suggestions.find((item) => item.id === id);
    if (result && suggestion) {
      suggestion.status = "approved";
      state.tasks.unshift(result.task);
      state.auditLog.unshift(result.auditEvent);
    }
  }

  if (action === "dismiss-suggestion" && id) {
    const suggestion = state.suggestions.find((item) => item.id === id);
    if (suggestion) {
      suggestion.status = "dismissed";
      addAudit("Workspace Admin", "Dismissed suggestion", suggestion.title);
    }
  }

  if (action === "set-queue-status" && id && button.dataset.status) {
    const item = state.queue.find((queueItem) => queueItem.id === id);
    if (item) {
      item.status = button.dataset.status as QueueStatus;
      addAudit("Workspace Admin", "Updated queue status", `${item.subject} is now ${item.status}.`);
    }
  }

  if (action === "toggle-integration" && id) {
    const integration = state.integrations.find((item) => item.id === id);
    if (integration) {
      integration.status = nextIntegrationStatus(integration) as IntegrationStatus;
      integration.coverage = integration.status === "connected" ? Math.max(integration.coverage, 84) : integration.status === "needs-review" ? 62 : 0;
      integration.lastSync = new Date().toISOString();
      addAudit("Mock Integration", "Changed integration status", `${integration.name} is now ${integration.status}.`);
    }
  }

  if (action === "reset-state") {
    state = createSeedState();
    window.localStorage.removeItem(storageKey);
  }

  saveState();
  render();
});

app.addEventListener("change", (event) => {
  const select = (event.target as HTMLElement).closest<HTMLSelectElement>('select[data-action="set-task-status"]');
  if (!select) {
    return;
  }

  const task = state.tasks.find((item) => item.id === select.dataset.id);
  if (!task) {
    return;
  }

  task.status = select.value as TaskStatus;
  addAudit("Workspace Admin", "Updated task status", `${task.title} is now ${taskStatusLabel(task.status)}.`);
  saveState();
  render();
});

render();
