# Akkari Public Clean-Room Reimplementation

This repository contains an original TypeScript web app for an autonomous customer-operations workspace. It was built from public descriptions and the requested product concept only.

## Clean-Room Notice

This is not the Akkari product, does not use Akkari source code, and does not include proprietary data, trademarks, logos, marketing copy, visual design, or private integrations. All customer records, queues, automations, and integrations are synthetic or mocked for demonstration.

## Features

- Workspace onboarding and customer-operations setup.
- Synthetic customer queue with priority, SLA, sentiment, and owner context.
- Autonomous action suggestions with approve and dismiss flows.
- Task/status management for approved automation work.
- Mock CRM, helpdesk, billing, status page, and warehouse integrations.
- Operations dashboard with queue, SLA, completion, integration, and churn-risk metrics.
- Audit/history log for setup changes, approvals, dismissals, syncs, and queue transitions.
- Seed data with local persistence and reset controls.

## Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Validate

```bash
npm run build
npm run test
```

Use `npm run validate` to run both commands in sequence.

## Notes

- The app stores demo state in `localStorage` under `akkari-public-state-v1`.
- Use the reset button in the footer to restore deterministic seed data.
- Integration actions are simulated and do not call external APIs.
