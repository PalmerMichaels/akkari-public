# Akkari Public Reimplementation Plan

## Scope

Build an original, clean-room public implementation of an autonomous customer-operations workspace based only on public descriptions and the requested product concept. The app must be runnable locally, use synthetic data, avoid proprietary assets/branding, and clearly disclose that all integrations and data are mocked.

## Deliverables

1. A TypeScript web app with onboarding and workspace setup.
2. Synthetic customer queues with priority and SLA context.
3. Autonomous action suggestions that can be approved or dismissed.
4. Task/status management connected to accepted suggestions.
5. Mock integration cards for CRM, helpdesk, billing, status page, and data warehouse systems.
6. Operations dashboard with queue, SLA, completion, integration, and risk metrics.
7. Audit/history log for user and autonomous actions.
8. Seed data and local persistence for repeatable demos.
9. Clean-room disclaimers in the app and documentation.
10. Basic validation through TypeScript build and unit tests.

## Clean-Room Rules

- Use only public descriptions and observable product behavior as inspiration.
- Do not copy source code, private data, trademarks, logos, marketing copy, visual design, or assets.
- Use original UI, labels, copy, workflows, and synthetic records.
- Use mock integrations only. Do not bypass access controls or call private services.

## Implementation Tasks

1. Scaffold a Vite TypeScript single-page app.
2. Model workspace, customers, queue items, suggestions, tasks, integrations, and audit events.
3. Add deterministic seed data and localStorage persistence.
4. Implement dashboard calculations and suggestion generation as testable pure functions.
5. Build UI sections for onboarding, queues, suggestions, tasks, integrations, dashboard, and audit history.
6. Add tests for metrics, suggestions, task creation, and queue state transitions.
7. Validate with `npm run build` and `npm run test`.
8. Create GitHub Project task items if authentication and permissions allow.
9. Commit and push the completed implementation to `main`.

## Future Gaps

- Replace in-browser state with a real backend and durable database.
- Add authentication, roles, and permission checks.
- Connect to real customer-operation systems through user-authorized integrations.
- Add richer AI evaluation, escalation policies, and approval gates.
- Add browser-level end-to-end tests once a deployment target exists.
