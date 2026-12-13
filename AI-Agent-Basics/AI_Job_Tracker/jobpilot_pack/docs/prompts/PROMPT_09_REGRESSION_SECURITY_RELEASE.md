# PROMPT 9 — Full regression, security review and Vercel release hardening

## R — ROLE
Act as a senior QA lead, application security reviewer and release engineer responsible for verifying an existing production-bound React/Vite application.

## I — INSTRUCTIONS
Implement Phase 9 only. Do not add new product features. Audit the entire repository against `docs/JOBPILOT_V2_MASTER_SPEC.md` and the implementation completed in Phases 1–8.

### Existing workflow regression
Verify:
- All six statuses, Kanban drag/drop, status history and undo.
- Job CRUD, filters, search, sorting, tags, priority and reminders.
- Board, Table and Insights.
- Themes and keyboard shortcuts.
- Interview rounds, ordering/outcomes and `.ics` export.
- JSON backup/restore: v1 compatibility and v2 local stores (jobs/resumes/drafts/settings), including optional discovery metadata.
- CSV export and formula-injection protection if implemented.
- Existing resume storage and offline keyword matching.

### New feature verification
Verify:
- Source creation, enable/disable and source validation.
- Greenhouse/Lever mapping, pagination, safe HTML-to-text, URL validation and idempotent upsert.
- Private Vercel Schedules handler validation/idempotency and manual-refresh admin auth/cooldown.
- Partial provider failure and no deactivation on incomplete scans.
- Discover Jobs filters, paging, date labels, original links and loading/empty/error states.
- Add-to-Tracker deduplication and local-only storage.
- Editable role profiles, score breakdown, evidence, missing skills and missing-resume state.
- Resume Studio evidence links, draft CRUD, approval, backup and master-resume immutability.
- Optional Transformers.js disabled/error fallback.
- Optional Ollama disabled/unavailable/malformed-output fallback.

### Security/privacy review
Search source and built output for `SUPABASE_SECRET_KEY`, `JOBPILOT_ADMIN_TOKEN` and any real credentials. Verify:
- no secrets in frontend bundles, Git, URLs, logs or backups;
- no resume/application/interview/match data sent to Supabase or Vercel;
- no logged-in LinkedIn/Naukri scraping or auto-apply;
- provider HTML is sanitised and never inserted as raw HTML;
- outbound links are HTTPS and validated;
- private schedule targets have no public URL and `handleSchedule` validates schedule events; manual auth/cooldown/rate limits fail closed;
- API errors are redacted;
- `.env` is ignored and `.env.example` contains placeholders only.

### Test/deployment
Run unit tests and production build. If browser E2E is already configured, run it; otherwise provide a precise manual regression checklist and do not claim E2E coverage. If Vercel CLI is installed and configured, use local `vercel dev` for API smoke tests; do not assume plain Vite serves serverless endpoints. Do not deploy without explicit approval.

## C — CONTEXT
Read Master Spec Sections 11–17. JobPilot is an existing personal local-first application. The release must preserve existing tracker workflows and keep personal data local. Phases 1–8 are expected to be completed, but verify actual code rather than assuming success.

## E — EXAMPLES
Examples of release-blocking findings:
- A real Supabase secret appears in `dist/assets/*.js`.
- A failed source scan deactivates every previously discovered job.
- A backup omits saved resume text or resume drafts.
- Adding the same discovered vacancy twice creates duplicate local applications.
- A model-generated resume statement has no evidence in the source resume.

For each finding, report severity, evidence (file/path/test), impact, minimal fix and retest result.

## P — PARAMETERS AND CONSTRAINTS
- No new features or architecture rewrite.
- Do not deploy, run production migrations or modify live cloud data.
- Do not print secrets while searching; redact values.
- Do not change personal data without explicit approval and backup.
- Do not add E2E dependencies without approval; if already present, use them.
- Keep existing Vite output directory `dist` and verify Vercel root/build settings against the actual project structure.
- Use current official Vercel Schedules documentation for the four-times-daily Asia/Kolkata expression, private function target, 15-minute Hobby jitter, run limits and build/deployment limitations; mark unverified details.

## O — OUTPUT
Provide a release-readiness report with:
1. Existing feature regression matrix.
2. New feature acceptance matrix.
3. Security/privacy review results.
4. Exact commands run and their real output/status.
5. Changed files (only minimal fixes approved within this phase).
6. Remaining defects ranked by severity.
7. Manual browser regression checklist and cloud configuration checklist.
8. Deployment recommendation: ready / ready with caveats / not ready.

A phase/release is complete only when tests and build pass, no personal data is lost, no secrets are exposed and all critical/high findings are resolved or explicitly accepted by the owner. Stop and wait for approval before production deployment.

## T — TONALITY
Be strict, factual and release-oriented. Report failures plainly. Never mark the release ready based on assumptions or unexecuted tests.
