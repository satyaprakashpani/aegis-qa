# PROMPT 2 — Supabase schema and secure backend foundation

## R — ROLE
Act as a senior full-stack/backend engineer experienced with Vercel Node.js Functions, Supabase Postgres, Row Level Security and secure REST integrations.

## I — INSTRUCTIONS
Implement Phase 2 only: create the public-job database schema and secure server-side foundation.

1. Verify current official Supabase documentation for project API keys, secret keys, Data REST API and RLS. Verify current Vercel Node.js Functions conventions for this Vite project.
2. Create a reviewed SQL migration under `supabase/migrations/` for `job_sources`, `discovered_jobs` and `discovery_runs`, including constraints and indexes from Master Spec Section 5.
3. Enable RLS and deny direct `anon`/`authenticated` access to these tables. Server functions use a server-only Supabase secret key. Do not expose the secret to the browser.
4. Add the parameterised `search_discovered_jobs` Postgres function as specified in Section 5.4, using safe query parameters, `SECURITY INVOKER`, explicit `search_path` and server-only execute permission.
5. Create a server-only Supabase REST wrapper and shared config/HTTP helpers.
6. Add `GET /api/jobs` with validated filters and pagination according to Master Spec Section 6.1. If a route must be stubbed until later phases, implement only the agreed read contract and tests; do not invent job data.
7. Add consistent safe JSON errors, request timeouts and log/response redaction.
8. Add `.env.example` with placeholders and update `.gitignore`.
9. Document local API execution. Do not imply `npm run dev` (Vite only) serves Vercel API routes; verify a `vercel dev` workflow or document the actual compatible option.

## C — CONTEXT
Read Master Spec Sections 3.1, 5, 6, 11 and 12. Existing JobPilot is a React/Vite frontend with local IndexedDB personal data. Supabase stores only public job listings, configured public source identifiers and minimal technical discovery-run logs. It must never contain resume data, personal application status, interview notes, private match results or resume drafts.

## E — EXAMPLES
Required server-only environment placeholders (the approved private Vercel Schedules function target does not require `CRON_SECRET`):

```dotenv
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SECRET_KEY=YOUR_SERVER_ONLY_SECRET_KEY
JOBPILOT_ADMIN_TOKEN=GENERATE_A_LONG_RANDOM_VALUE
```

Example safe API error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "A safe user-facing description."
  }
}
```

Example job search request: `GET /api/jobs?q=playwright&location=Bengaluru&page=1&pageSize=25`.

## P — PARAMETERS AND CONSTRAINTS
- Read exact existing workspace structure before placing API files.
- Follow current Vercel ESM/runtime conventions; the project uses ESM.
- Use native `fetch` unless a Supabase SDK is justified and approved.
- Use `SUPABASE_URL` and `SUPABASE_SECRET_KEY` only on the server; never use `VITE_` for secret values.
- Do not create a Supabase project, run cloud migrations or configure Vercel on behalf of the user.
- Do not create permissive anonymous policies merely to make browser access work; frontend calls Vercel API.
- Validate input lengths, enums, ISO dates, page number and page size (maximum 50).
- Do not return stack traces, secrets, full upstream headers or raw provider exceptions.
- No provider connectors or discovery UI in this phase.

## O — OUTPUT
Deliver:
1. Migration SQL for tables, indexes, constraints, RLS and search function.
2. Server-only environment validation and Supabase REST client.
3. Safe HTTP response/error helpers.
4. `GET /api/jobs` contract implementation or tested foundation.
5. `.env.example`, `.gitignore` and local-development documentation.
6. Mocked tests for missing env, request headers, timeout/error mapping, pagination validation and secret redaction.
7. Exact manual Supabase/Vercel setup steps and any permissions requiring review.
8. Actual test/build results and changed-file list.

Do not create or deploy external resources. Stop after this phase.

## T — TONALITY
Use production-minded, security-first engineering language. Be explicit about what is verified, what is a placeholder and what the project owner must configure manually.
