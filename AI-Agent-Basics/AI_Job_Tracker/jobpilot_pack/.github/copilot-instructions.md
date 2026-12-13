# JobPilot — GitHub Copilot repository instructions

You are modifying the EXISTING JobPilot application. Do not build a replacement or rewrite it from scratch. The approved source of truth is `docs/JOBPILOT_V2_MASTER_SPEC.md`; read the relevant sections before implementing a phase. The phase prompt being executed is the complete task scope.

## Preserve existing functionality
- Preserve all six existing application stages: Wishlist, Applied, Follow-up, Interview, Offer and Rejected.
- Preserve job CRUD, Kanban drag-and-drop, status history, undo, filters, sorting, tags, priority, follow-up reminders, themes, keyboard shortcuts, Board/Table/Insights, interview rounds, `.ics` calendar export, JSON backup/restore, CSV export, saved resume text and existing offline JD matching.
- Preserve the existing React 19 + Vite 6 + JavaScript/JSX architecture unless the project owner explicitly approves a change. Do not silently migrate to TypeScript or another framework.
- Preserve existing IndexedDB records, object-store key paths and user data. Migrations must be additive and tested against existing data.

## Privacy and security boundaries
- IndexedDB remains the home for personal application records, resumes, interview notes, match results, resume drafts and personal preferences.
- Supabase may contain public discovered-job data and minimal sanitised technical run logs only. Never send resume text/files, personal application status, interview notes, recruiter contacts, private notes, salary expectations, match results or resume drafts to Supabase.
- Never expose Supabase secret keys or admin tokens in `VITE_*` variables, frontend bundles, logs, URLs, Git or backups. The approved Vercel Schedules function target is private and uses `@vercel/schedules` `handleSchedule`; it does not require `CRON_SECRET`. Do not implement a public cron path unless the project owner explicitly approves an architecture change.
- Do not scrape logged-in LinkedIn/Naukri pages, automate logged-in sessions, bypass CAPTCHAs/access controls/rate limits, or auto-submit job applications. Support manual JD paste/import where no authorised feed exists.
- Treat all external job descriptions and provider responses as untrusted input. Convert HTML to safe plain text; do not render untrusted HTML. Validate outbound URLs as HTTPS.
- Resume customisation must use verified source-resume evidence. Never invent employers, dates, titles, skills, metrics, certifications or responsibilities. Human approval is required before approving/exporting a draft.

## Execution rules
- Work only on the phase requested. Do not implement future phases early.
- Before editing, inspect the relevant files and current Git status/diff. State the plan and files expected to change.
- Do not run destructive commands, clear IndexedDB, overwrite backups, create cloud resources or deploy without explicit user approval.
- Do not invent API schemas, provider identifiers, board tokens, credentials, test results or company data. Verify official documentation for external APIs and current platform limits; identify anything that still needs manual verification.
- Prefer existing dependencies and native `fetch`; explain any proposed package addition before installing it.
- Keep frontend and server-only code separate. Vercel API functions must not be assumed to run under plain Vite `npm run dev`; document and verify the local API workflow.
- Keep AI optional. Deterministic discovery/matching/resume-tailoring must work without a paid AI subscription. Transformers.js and Ollama are optional local enhancements. Job discovery is scheduled four times daily at 08:00, 12:00, 16:00 and 20:00 Asia/Kolkata, plus manual refresh. Vercel Hobby Schedules use a 15-minute jitter window; do not promise exact-minute runs.

## Required completion report for every phase
1. Summary of implementation.
2. Exact files changed and why.
3. Tests added/updated and commands actually run.
4. Exact test/build results; never claim unrun tests passed.
5. Manual setup still required.
6. Security/privacy review and known limitations.
7. Confirmation that existing workflows were preserved or a clear list of remaining regressions.
8. Stop at the end of the phase and wait for the user's review before proceeding.
