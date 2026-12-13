# PROMPT 4 — Discovery orchestration, API routes, four-times-daily Vercel Schedules and UI

## R — ROLE
Act as a senior full-stack engineer experienced in serverless job ingestion, REST API design, React UI state management, Supabase Postgres and the current Vercel Schedules feature. You are modifying the existing JobPilot application, not creating a new product.

## I — INSTRUCTIONS
Implement Phase 4 only. Make public job discovery usable from JobPilot and schedule it four times per day, while preserving every existing tracker workflow.

### A. Discovery orchestration
1. Inspect the existing Phase 2 backend, Phase 3 Greenhouse/Lever adapters, current migrations, `discovery_runs` schema, route handlers, package configuration and actual Vercel build output before editing.
2. Implement/review `server/discovery/runDiscovery.js` and `server/discovery/upsertJobs.js` so manual and scheduled discovery share the same core service.
3. Read enabled sources from Supabase `job_sources`.
4. Run the Phase 3 Greenhouse/Lever adapters; normalise, validate, hash and idempotently upsert results into `discovered_jobs`.
5. Record one `discovery_runs` row per logical run, with counts, status, actual start/completion times and a safe error summary.
6. Isolate provider failures. Mark overall run `partial` when some sources fail and others succeed; use `failed` only when appropriate.
7. Do not deactivate a job when a source scan failed, timed out, was rate-limited or was incomplete.
8. Prevent overlapping discovery runs using a server-side concurrency/lock mechanism appropriate to the existing schema. Do not rely only on in-memory variables because Vercel functions are stateless and may run concurrently.
9. Keep the existing manual refresh cooldown at no more than two manual refresh runs per ten minutes. Scheduled runs must not be blocked by the manual cooldown.
10. Ensure all writes are idempotent. A repeated scheduled delivery with the same Vercel `metadata.executionId` must not repeat side effects.

### B. API routes and contracts
Implement the Master Spec Section 6 public API contracts:
- `GET /api/jobs`
- `GET /api/sources`
- `POST /api/sources`
- `PATCH /api/sources`
- `POST /api/discovery/refresh`
- `GET /api/discovery/status`

Do **not** create a public `GET /api/cron/discover` route for the approved design. `api/cron/discover.js` is a private Vercel Function target with no public URL.

Manual refresh must require `Authorization: Bearer <JOBPILOT_ADMIN_TOKEN>`. Keep the existing source-management protection consistent with the Master Spec. The browser admin token is only a lightweight personal-app access gate; it is not multi-user authentication.

### C. Four-times-daily Vercel Schedules — current feature, not legacy Cron Jobs
Use the current Vercel Schedules static schedule feature and verify the latest official documentation before implementation:
- Overview: `https://vercel.com/docs/schedules`
- Handling runs: `https://vercel.com/docs/schedules/handle-runs`
- Configuration: `https://vercel.com/docs/schedules/configuration`
- Limits: `https://vercel.com/docs/schedules/limits`

Configure one static schedule using the five-field expression:

`0 8,12,16,20 * * *`

with timezone:

`Asia/Kolkata`

This means nominal daily runs at 08:00, 12:00, 16:00 and 20:00 India Standard Time. Hobby Schedules currently use a 15-minute jitter window; do not promise exact-minute execution. Four runs/day are approximately 120 scheduled runs in a 30-day month. Verify current limits because Vercel Schedules remains beta and limits may change.

Use a **private function target**, not a public path target:
1. Add `@vercel/schedules` as a server-side dependency if it is not already installed. Explain the dependency and use the current documented API.
2. Implement `api/cron/discover.js` with `import { handleSchedule } from '@vercel/schedules'` and export the scheduled handler using the documented `POST = handleSchedule(async (metadata, request) => { ... })` pattern.
3. Add `experimentalTriggers: [{ "type": "schedule/v1beta" }]` for the source function in `vercel.json`.
4. Add one `schedules` entry targeting the function. The schedule configuration must use the built function identifier, not the source filename. Run `vercel build`, inspect `.vercel/output/functions`, and set the correct `function` value without the `.func` suffix.
5. Example shape (verify the actual function identifier from the build output):

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "functions": {
    "api/cron/discover.js": {
      "experimentalTriggers": [{ "type": "schedule/v1beta" }]
    }
  },
  "schedules": {
    "job-discovery-four-times-daily": {
      "schedule": "0 8,12,16,20 * * *",
      "timezone": "Asia/Kolkata",
      "function": "api/cron/discover"
    }
  }
}
```

6. Use `metadata.executionId` as a unique idempotency key. Add/confirm nullable `schedule_execution_id`, `schedule_id`, `schedule_name` and `scheduled_for` fields in `discovery_runs` through a reviewed additive migration. Add a unique constraint/index on non-null `schedule_execution_id`. Reserve the execution ID before discovery side effects; if it already exists, return without repeating the run.
7. Use `metadata.scheduledAt` as the nominal scheduled time, not the actual start time. Store actual `started_at` separately.
8. Add a production-only guard: scheduled discovery must run against production Supabase only when `VERCEL_ENV === 'production'`. For Preview/custom environments, skip or use isolated environment-specific Supabase credentials only if explicitly configured and approved. Do not allow Preview deployments to ingest into the production database accidentally.
9. Function targets are private and do not have a public URL. `handleSchedule` validates the schedule event. Do not add `CRON_SECRET`, do not check a bearer token in the function target, and do not expose a public route. `CRON_SECRET` is only relevant if the architecture is deliberately changed to a public path target, which is not approved here.
10. Function targets do not automatically retry failed runs. Log safe status and let failures appear in Vercel function/schedule history. Make execution idempotent because Vercel documents that a run may be delivered more than once.
11. Ensure manual refresh uses the same `runDiscovery` core service but is independently authenticated with `JOBPILOT_ADMIN_TOKEN`.
12. Local development: document and verify the current `vercel dev` workflow and schedule testing approach. Plain `npm run dev` (Vite) does not automatically serve Vercel functions. Do not deploy or create cloud resources.

### D. Discover Jobs UI
1. Add a Discover Jobs tab without removing/replacing existing Board/Table/Insights views.
2. Add keyword, location, provider, date, sort and pagination filters using the API contract.
3. Show loading, empty, error, retry, last-updated, source and date-label states.
4. Show `Posted` only when a true source publication timestamp exists; otherwise display `Discovered` using `firstSeenAt`.
5. Add job details and an `Open Original Job`/`Apply` link to the validated source URL. Do not auto-apply.
6. Add Source Manager for creating/enabling/disabling only verified source identifiers.
7. Add manual refresh; prompt for admin token, keep it in `sessionStorage` only, send it only in the Authorization header, provide a clear-token action and never export it.
8. Keep the manual pasted-JD path working through the existing Add Job/Paste JD flow.
9. Add `Add to Tracker`: use existing save flow and existing status `Wishlist`; set the compatible source field to `Company site` and attach optional local-only `discoveredJobId`, `discoveryProvider`, `discoverySourceId` metadata. Repeated add must not create duplicates.
10. Ensure backup v2 preserves optional discovery metadata.
11. Show the four nominal scheduled times in Asia/Kolkata, latest run status, last successful run and a clear note that Hobby runs can be delayed within the 15-minute jitter window. Manual refresh remains available at any time, subject to server-side cooldown.

## C — CONTEXT
Read Master Spec Sections 3, 4, 5, 6, 7, 11–13 and the completed Phase 2/3 implementation. Existing JobPilot is React 19 + Vite 6 + JavaScript/JSX, with IndexedDB for personal data and Supabase for public discovered listings and minimal technical logs. Phases 1–3 should already be completed and reviewed. Preserve all existing application statuses, board/table/insights, interviews, keyboard shortcuts, export/import and resume matching. The Vercel Schedules private function target has no public URL; do not treat it as a REST endpoint.

## E — EXAMPLES

### Manual refresh request (remains public API with admin token)

```http
POST /api/discovery/refresh
Authorization: Bearer <JOBPILOT_ADMIN_TOKEN>
Content-Type: application/json

{ "sourceIds": ["verified-source-uuid"] }
```

### Private schedule handler shape (illustrative; verify SDK types and file/build path)

```js
import { handleSchedule } from '@vercel/schedules';
import { runDiscovery } from '../../server/discovery/runDiscovery.js';

export const POST = handleSchedule(async (metadata) => {
  if (process.env.VERCEL_ENV !== 'production') {
    return;
  }

  await runDiscovery({
    triggerType: 'scheduled',
    scheduleExecutionId: metadata.executionId,
    scheduleId: metadata.scheduleId,
    scheduleName: metadata.name,
    scheduledFor: metadata.scheduledAt.toISOString(),
  });
});
```

### Schedule configuration shape

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "functions": {
    "api/cron/discover.js": {
      "experimentalTriggers": [{ "type": "schedule/v1beta" }]
    }
  },
  "schedules": {
    "job-discovery-four-times-daily": {
      "schedule": "0 8,12,16,20 * * *",
      "timezone": "Asia/Kolkata",
      "function": "api/cron/discover"
    }
  }
}
```

The function identifier in the example must be verified against actual Vercel build output. Do not assume it if the build creates a different identifier.

### Example partial-run result

```json
{
  "ok": true,
  "runId": "uuid",
  "status": "partial",
  "summary": {
    "sourcesAttempted": 4,
    "sourcesSucceeded": 3,
    "sourcesFailed": 1,
    "fetched": 68,
    "inserted": 12,
    "updated": 5,
    "unchanged": 51
  }
}
```

### Duplicate schedule execution

If `metadata.executionId` has already been reserved/processed in `discovery_runs`, the function must not execute provider fetches or database upserts again. Record or return a safe duplicate-delivery outcome.

## P — PARAMETERS AND CONSTRAINTS
- Follow exact route request/response contracts from Master Spec Section 6. If an implementation requires a contract change, document it before changing it.
- Do not implement a public `/api/cron/discover` route for this function-target architecture.
- Do not add or require `CRON_SECRET` for the Vercel private function target. Keep `JOBPILOT_ADMIN_TOKEN` exclusively for protected manual/source-management actions.
- Vercel schedule expression must be exactly `0 8,12,16,20 * * *`, timezone exactly `Asia/Kolkata`, unless the project owner changes the approved times.
- Account for 15-minute Hobby jitter; never claim exact-minute execution.
- Confirm Hobby schedule limits from official documentation during implementation; do not rely on outdated legacy Cron limits.
- Verify function identifier from `.vercel/output/functions` after `vercel build`.
- Make run handling idempotent using unique `metadata.executionId`; safely handle duplicates and concurrent executions.
- Ensure the same source is not fetched concurrently by overlapping manual/scheduled runs where a distributed lock is supported.
- Manual cooldown is two runs per ten minutes; scheduled runs must not be throttled by that manual-only cooldown.
- Keep schedule and provider errors sanitised; never log credentials or personal information.
- Browser admin token is a lightweight single-user gate, not robust multi-user authentication; store in `sessionStorage` only, not IndexedDB/localStorage/URL/backup.
- Do not expose Supabase secret key to frontend.
- Validate filters, enums, links, pagination and body size.
- Do not add login scraping, auto-apply or paid AI dependencies.
- Preserve all existing tracker tabs, states, keyboard shortcuts and data.
- Do not deploy or create cloud resources.

## O — OUTPUT
Deliver orchestration, API routes, private schedule function, `vercel.json` configuration, Discover Jobs UI, Source Manager, manual refresh and Add to Tracker. Add tests for manual auth/cooldown, valid/invalid schedule event handling, schedule execution ID idempotency, production environment guard, API validation, source failure isolation, partial runs, idempotent upsert, pagination, empty/error/loading UI and duplicate Add to Tracker. Update README with local `vercel dev` workflow, manual configuration, four nominal IST run windows and the 15-minute Hobby jitter note. Run `npm test`, `npm run build` and `vercel build` when the CLI is available; report exact results. Confirm the build-output function identifier. Report changed files, manual setup and plan limitations. Stop after this phase.

## T — TONALITY
Use production-quality but minimal changes. Keep UI copy understandable to a job seeker. Be transparent about source coverage, stale listings, schedule jitter and any limitation of the Vercel beta feature. Never claim a schedule or test works unless it has been verified.
