# JobPilot v2 — Implementation Specification & GitHub Copilot Prompt Pack

**Architecture approved by the project owner**

- Discovery: **four automatic runs per day (08:00, 12:00, 16:00 and 20:00 Asia/Kolkata) + manual refresh**
- AI: **free-first: deterministic rules + optional local ML + optional Ollama**
- Storage: **Supabase for public discovered vacancies + IndexedDB for personal data**
- Hosting: **Vercel**
- Existing app: **React 19 + Vite 6 + JavaScript/JSX**

This document is intended for GitHub Copilot Chat in VS Code, using Agent mode for repository-aware implementation. Execute one prompt at a time. Do not give Copilot the entire pack as one implementation task. Review the proposed plan and every diff before accepting changes.

---

# 1. Product goal and non-negotiable decisions

JobPilot v2 should reduce the amount of manual work required to find relevant jobs, compare vacancies with the user's resume, and prepare a tailored resume draft. It must remain useful when every AI feature is disabled.

## 1.1 Primary user workflow

1. JobPilot discovers published vacancies from explicitly configured public job-board sources four times per day at 08:00, 12:00, 16:00 and 20:00 Asia/Kolkata, plus user-initiated manual refresh. Vercel Hobby schedule runs have a 15-minute jitter window; these are nominal schedule times, not exact-minute guarantees.
2. The user can also initiate a manual refresh from the Discover Jobs screen.
3. JobPilot displays the discovered listings with filters, source, original apply link and discovery status.
4. The browser compares a selected vacancy with a selected locally saved resume using explainable, deterministic matching.
5. Optional local semantic matching can improve the relevance assessment without sending resume content to a hosted AI provider.
6. Resume Studio creates a draft using verified facts from the selected resume. Deterministic tailoring is always available; local Ollama generation is optional.
7. The user reviews and approves the draft, then manually applies through the employer's original application page.
8. When the user chooses **Add to Tracker**, JobPilot creates a personal application record in the existing IndexedDB `jobs` store and preserves all current tracker workflows.

## 1.2 Non-negotiable privacy boundaries

**Supabase may contain only public job-discovery data and technical discovery logs.** It must never contain:

- Resume text or uploaded resume files.
- Personal application records or application status.
- Interview rounds, interview notes or recruiter contacts.
- Private user notes, salary expectations or personal preferences that identify the user.
- Resume-match results or generated resume drafts.

Keep these in the browser's IndexedDB:

- Existing personal `jobs` records.
- Existing saved `resumes` records and text.
- Resume drafts and versions.
- Match profiles and user preferences.
- Discovery UI preferences and the optional local-model configuration.

Discovered vacancies are public data and may be stored in Supabase. The browser may optionally cache a page of public discovered vacancies, but that cache is not the source of truth.

Never put a Supabase secret key or admin/refresh token in a `VITE_*` variable or in a committed file. The approved Vercel Schedules private-function target does not require `CRON_SECRET`; do not create one unless the architecture is explicitly changed to a public path target. A browser-held manual-refresh token is only a personal-app access gate; it is not equivalent to user authentication. Do not present the app as a secure multi-user product without adding Supabase Auth or another real identity layer.

## 1.3 Discovery-source policy

Initial automated connectors:

- **Greenhouse public Job Board API** for configured company board tokens.
- **Lever public Postings API** for configured company site names, using the global or EU endpoint as applicable.

Do not:

- Scrape logged-in LinkedIn or Naukri pages.
- Automate a logged-in user session.
- Bypass CAPTCHAs, access controls, rate limits or robots restrictions.
- Guess Greenhouse board tokens or Lever site names.
- Automatically apply for jobs or submit personal information to employers.

For LinkedIn, Naukri, recruiter emails or other sources without an approved public feed/API, support manual job-description paste/import into the existing tracker workflow. A future authorised email integration may be considered separately.

## 1.4 Free-first AI policy

The complete discovery, deterministic match and deterministic resume-draft workflow must operate without an AI API subscription.

Optional enhancements:

- **Transformers.js:** local browser text embeddings for semantic similarity. First model use downloads model files; model inference runs in the browser. No resume/JD text should be sent to the model-hosting site.
- **Ollama:** optional local generative model on the user's computer. It is not a Vercel-hosted model and has no recurring API charge for local inference. Model storage and local compute use the user's disk/RAM/GPU.

No required OpenAI, Anthropic, Gemini, Claude or other paid model API.

---

# 2. Existing project baseline — preserve it

The ZIP reviewed for this plan contains the Vite project under:

`AI_Job_Tracker/job_tracker_implementation/`

Use the actual opened workspace root in GitHub Copilot Chat. The repository currently contains:

- React 19 and Vite 6.4.
- JavaScript/JSX, ES modules; it is not currently a TypeScript app.
- `idb` for IndexedDB.
- `@dnd-kit/core` for drag-and-drop.
- Node's built-in test runner through `npm test` (`node --test`).
- Existing IndexedDB database `jobpilot`, version **2**.
- Existing object stores `jobs` (key path `id`) and `resumes` (key path `name`).
- Existing UI: Kanban board, six stages, sortable table, insights, add/edit/delete, undo, follow-up reminders, filters, tags, priority, themes, keyboard shortcuts, interview-round management and `.ics` calendar export.
- Existing import/export: JSON backup/restore and CSV export.
- Existing JD parsing helpers for salary and location.
- Existing offline keyword matching based on a built-in skill/alias vocabulary.

Relevant existing files include:

- `src/App.jsx`
- `src/db.js`
- `src/constants.js`
- `src/components/Board.jsx`
- `src/components/TableView.jsx`
- `src/components/Insights.jsx`
- `src/components/JobModal.jsx`
- `src/utils/importExport.js`
- `src/utils/match.js`
- `src/utils/jdDetails.js`
- Existing `src/utils/*.test.js` files
- `package.json`

Existing application statuses are:

`Wishlist`, `Applied`, `Follow-up`, `Interview`, `Offer`, `Rejected`.

Do not remove, rename or change the meaning of these statuses. Do not rewrite the existing app from scratch. Preserve all fields already used by personal job records, especially status history and interview rounds.

## 2.1 Current data-safety issue to address first

The current JSON backup format is version 1 and exports `jobs` only. Saved resume text is stored separately in the `resumes` IndexedDB store and is not part of the current backup. The first implementation phase must introduce version 2 backup support for `jobs`, `resumes`, `resumeDrafts` and non-secret `settings`, while remaining able to import version 1 files. The admin token and all credentials are excluded from backups.

## 2.2 IndexedDB migration rule

Move the IndexedDB database from version 2 to version 3 only when adding new stores. In the `upgrade` callback:

- Create a new store only if it does not already exist.
- Never delete or recreate `jobs` or `resumes`.
- Never clear existing data.
- Keep existing key paths unchanged.
- Test an actual version-2-to-version-3 upgrade with pre-existing records.

Add these new stores as part of the v3 migration because the approved roadmap uses them:

- `resumeDrafts` — key path `id`; stores generated/edited resume drafts locally.
- `settings` — key path `key`; stores non-secret match profiles and preferences.

Do not store the manual admin token, Supabase key or any credential in IndexedDB. The private Vercel Schedules function uses verified scheduler metadata and does not require a browser-held or server-configured `CRON_SECRET`. Keep the manual admin token in `sessionStorage` only. An optional `discoveryCache` store may be added later only if offline caching is actually implemented; it is not required for the first release.

---

# 3. Target architecture

```text
                         PUBLIC JOB SOURCES
                 Greenhouse Job Board API / Lever Postings API
                                   |
                                   | server-side fetch only
                                   v
+--------------------------- VERCEL ----------------------------+
|                                                                |
|  Vercel Schedules (4x daily, Asia/Kolkata) --> private function  |
|                                v                                |
|  Manual refresh button --> /api/discovery/refresh               |
|                                |                                |
|                     Source adapters / normalisers              |
|                                |                                |
|                  Duplicate detection / upsert                   |
|                                |                                |
|                       Supabase REST API                         |
+--------------------------------|-------------------------------+
                                 v
+---------------------------- SUPABASE ---------------------------+
| job_sources | discovered_jobs | discovery_runs | run_sources    |
| Public vacancy data and limited technical discovery logs only  |
+--------------------------------|-------------------------------+
                                 | GET /api/jobs
                                 v
+-------------------------- JOBPILOT UI --------------------------+
| Discover Jobs --> deterministic weighted matching              |
|                       |                                        |
|                       +--> optional Transformers.js embeddings  |
|                       |                                        |
|                       +--> Resume Studio                       |
|                                  |                             |
|                                  +--> optional local Ollama     |
|                                                                |
| Existing Kanban / Table / Insights / Interviews remain intact  |
+--------------------------------|-------------------------------+
                                 v
+------------------------- BROWSER INDEXEDDB ----------------------+
| jobs | resumes | resumeDrafts | settings | optional cache       |
| Personal application records and all resume content remain here |
+-----------------------------------------------------------------+
```

## 3.1 Hosting and API layout

Use Vercel's Node.js Functions under the project-root `api/` directory. Keep the current Vite build for the frontend. Add a separate local script such as `dev:vercel` if local API routes need to run; do not assume plain `npm run dev` (Vite) automatically serves Vercel functions.

Prefer a small number of route files, with shared server code outside `api/`:

- `api/jobs.js`
- `api/sources.js`
- `api/discovery/refresh.js`
- `api/discovery/status.js`
- `api/cron/discover.js` — private Vercel Schedules function target (not a public API route)

Use Vercel's currently documented Node.js function handler format. The `package.json` is ESM (`"type": "module"`), so use compatible ESM exports. Confirm local operation with `vercel dev` before relying on these routes.

## 3.2 Four-times-daily Vercel Schedules

Use the current **Vercel Schedules** static-schedule feature (public beta as of 5 November 2026), not legacy Vercel Cron Jobs, for the approved implementation. Configure one static schedule that runs four times per day in India Standard Time:

- 08:00 Asia/Kolkata
- 12:00 Asia/Kolkata
- 16:00 Asia/Kolkata
- 20:00 Asia/Kolkata

The five-field cron expression is `0 8,12,16,20 * * *` with timezone `Asia/Kolkata`. On Hobby, Vercel Schedules uses a 15-minute jitter window, so each run may be dispatched within that window; do not promise exact-minute execution. Four scheduled runs per day are approximately 120 scheduled runs in a 30-day month, well below the current Hobby allowance of 5,000 schedule runs per billing period. Verify the current limits before deployment because Schedules is in beta and limits may change.

Use a **private function target**, not a public path target:

1. Add `@vercel/schedules` as a server-side dependency.
2. Implement `api/cron/discover.js` using `handleSchedule` from `@vercel/schedules`.
3. Declare the function's `schedule/v1beta` experimental trigger in `vercel.json` and target its build-output function identifier from the static schedule.
4. The private function has no public URL. `handleSchedule` validates that the invocation is a valid Vercel Schedule event. Function targets do not receive `CRON_SECRET`, and none is required for this private target.
5. Use `metadata.executionId` as an idempotency key. Store it uniquely in `discovery_runs`; if the same execution is delivered again, do not repeat its side effects.
6. Add a production-environment guard so Preview/custom deployments do not ingest into the production Supabase database unless an environment is explicitly approved for that purpose.
7. Log the schedule name, execution ID, nominal `scheduledAt`, actual start time, run status and counts without logging credentials or personal data.

Example `vercel.json` shape (verify the built function identifier with `vercel build`; the `function` value is a build-output path without `.func`):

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

The `function` identifier shown is illustrative. Copilot must inspect the actual `.vercel/output/functions` result after `vercel build` and use the exact function identifier for the generated function. The source key under `functions` remains the source file path.

Manual refresh remains separate at `POST /api/discovery/refresh` and continues to require `Authorization: Bearer <JOBPILOT_ADMIN_TOKEN>`. Do not use the admin token for scheduled execution. Do not create a `GET /api/cron/discover` public endpoint for this function-target design.

Official references for implementation and plan limits:
- https://vercel.com/docs/schedules
- https://vercel.com/docs/schedules/handle-runs
- https://vercel.com/docs/schedules/configuration
- https://vercel.com/docs/schedules/limits

## 3.3 Local AI modes

- Deterministic matching and deterministic resume tailoring are always available.
- Semantic embeddings are browser-local and lazy-loaded; fallback to deterministic matching on unsupported devices, model download errors or user opt-out.
- Ollama is optional and local to the user's machine. A deployed Vercel frontend can call the user's `localhost` Ollama service only when local CORS/origin settings are configured appropriately. Do not expose Ollama's port publicly. Make the connection check explicit and make all AI calls user initiated.

---

# 4. Proposed repository folder structure

Keep existing files in place. Create the following structure incrementally; do not move existing components just to match this diagram.

```text
job_tracker_implementation/
├── api/
│   ├── jobs.js                         # GET /api/jobs
│   ├── sources.js                      # GET/POST/PATCH /api/sources
│   ├── discovery/
│   │   ├── refresh.js                  # POST /api/discovery/refresh
│   │   └── status.js                   # GET /api/discovery/status
│   └── cron/
│       └── discover.js                 # Private Vercel Schedules function; no public URL
│
├── server/
│   ├── config/
│   │   └── env.js                      # Required env validation
│   ├── db/
│   │   └── supabaseRest.js             # Server-only Supabase REST wrapper
│   ├── discovery/
│   │   ├── runDiscovery.js             # Orchestrates a discovery run
│   │   ├── sourceRegistry.js           # Reads/writes configured job sources
│   │   ├── normaliseJob.js             # Provider-independent job model
│   │   ├── contentHash.js              # Stable content hash
│   │   ├── upsertJobs.js               # Idempotent DB writes
│   │   └── sources/
│   │       ├── greenhouse.js           # Greenhouse public adapter
│   │       └── lever.js                # Lever public adapter
│   ├── http/
│   │   ├── auth.js                     # Manual/source-admin token validation
│   │   ├── errors.js                   # Safe API errors
│   │   └── response.js                 # JSON response helpers
│   └── jobs/
│       └── searchJobs.js               # Search query/RPC adapter
│
├── supabase/
│   ├── migrations/
│   │   └── 0001_job_discovery.sql      # Tables, indexes, RLS, RPC
│   └── tests/
│       └── 0001_job_discovery_test.sql # Optional pgTAP tests
│
├── src/
│   ├── components/
│   │   ├── discovery/
│   │   │   ├── DiscoverJobs.jsx
│   │   │   ├── JobSearchFilters.jsx
│   │   │   ├── DiscoveredJobCard.jsx
│   │   │   ├── DiscoveredJobDetails.jsx
│   │   │   ├── DiscoveryStatus.jsx
│   │   │   └── SourceManager.jsx
│   │   ├── matching/
│   │   │   ├── MatchBreakdown.jsx
│   │   │   ├── SkillGapList.jsx
│   │   │   └── MatchProfileSelector.jsx
│   │   └── resume-studio/
│   │       ├── ResumeStudio.jsx
│   │       ├── ResumeDraftEditor.jsx
│   │       └── EvidencePanel.jsx
│   ├── services/
│   │   ├── discoveryApi.js             # Browser calls to Vercel API
│   │   └── ollamaClient.js             # Optional local Ollama client
│   ├── utils/
│   │   ├── matching/
│   │   │   ├── profiles.js             # Role-specific match profiles
│   │   │   ├── extractSkills.js        # Skills / alias extraction
│   │   │   ├── requirementParser.js    # Must-have/preferred heuristics
│   │   │   ├── scoreMatch.js            # Explainable weighted score
│   │   │   └── embeddings.js           # Optional Transformers.js model
│   │   └── resume/
│   │       ├── buildResumeDraft.js     # Deterministic tailoring
│   │       ├── validateDraft.js        # Evidence / unsupported claim checks
│   │       └── exportResume.js         # Plain text initially
│   └── ...existing files remain...
│
├── .env.example
├── .gitignore
├── vercel.json
├── README.md
└── package.json
```

GitHub Copilot may adjust file names if the repository's conventions make a better structure, but it must document the reason and preserve the separation between browser code and server-only code.

---

# 5. Data model and database schema

## 5.1 IndexedDB: personal data (local only)

Keep these records in the browser, never Supabase:

| Store | Key path | Minimum record shape |
|---|---|---|
| `jobs` (existing) | `id` | Preserve current shape; optionally add `discoveredJobId`, `discoveryProvider` and `discoverySourceId` when the user adds a discovered vacancy to the tracker |
| `resumes` (existing) | `name` | Preserve existing `{ name, text, ... }` shape |
| `resumeDrafts` (new) | `id` | `{ id, name, sourceResumeName, discoveredJobId, company, role, createdAt, updatedAt, summary, sections, fullText, evidence, generationMode, approvedAt }` |
| `settings` (new) | `key` | `{ key, value, updatedAt }`; use an allowlist for exportable non-secret settings |

`resumeDrafts` should retain a link to the source resume and discovered job but should not embed a complete resume in Supabase. The draft's `fullText`, summary, sections and evidence remain local. Credentials must never be stored in this store.

When adding `discoveredJobId`, `discoveryProvider` or `discoverySourceId` to a personal `jobs` record, extend backup validation/import to preserve those optional fields. Do not change the existing required fields or status enums.

## 5.2 Supabase: public job-discovery data only

Use three main tables plus an optional per-source run table.

### `job_sources`

Stores only public source identifiers supplied by the user. These are not credentials.

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid | Primary key, default generated UUID |
| `provider` | text | `greenhouse` or `lever` |
| `account_key` | text | Greenhouse board token or Lever site name |
| `company_name` | text | Display company name supplied by user |
| `region` | text | `global` or `eu`; relevant to Lever |
| `enabled` | boolean | Default true |
| `last_success_at` | timestamptz | Last complete successful source scan |
| `created_at` | timestamptz | Default now |
| `updated_at` | timestamptz | Maintained by application or trigger |

Unique constraint: `(provider, account_key)`.

### `discovered_jobs`

Contains public job listings. Do not store personal application or resume information here.

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid | Primary key |
| `source_id` | uuid | FK to `job_sources.id`, restrict delete |
| `external_id` | text | Stable provider job ID |
| `company` | text | Company display name |
| `title` | text | Public job title |
| `location` | text | Location as provided; may be empty |
| `workplace_type` | text | `remote`, `hybrid`, `on-site`, `unspecified` or null |
| `employment_type` | text | Provider value or null |
| `department` | text | Provider value or null |
| `team` | text | Provider value or null |
| `description_text` | text | Plain text only; never render untrusted provider HTML directly |
| `job_url` | text | Original public listing URL; require HTTPS |
| `apply_url` | text | Original application URL; require HTTPS or null |
| `salary_text` | text | Provider value or null; do not infer salary |
| `currency` | text | Provider value or null |
| `salary_min` | numeric | Optional provider value |
| `salary_max` | numeric | Optional provider value |
| `salary_interval` | text | Optional provider value, e.g. year/hour |
| `posted_at` | timestamptz | Only when source explicitly provides a real posting timestamp; otherwise null |
| `source_updated_at` | timestamptz | Provider's update timestamp, not a substitute for posting date |
| `first_seen_at` | timestamptz | First discovered timestamp |
| `last_seen_at` | timestamptz | Last successful scan that saw the listing |
| `content_hash` | text | Stable SHA-256 of material public fields |
| `is_active` | boolean | Default true; deactivation must be conservative |
| `missing_successful_scans` | integer | Default 0; only update after a complete successful source scan |
| `search_document` | tsvector | Optional generated full-text search field |
| `created_at` | timestamptz | Default now |
| `updated_at` | timestamptz | Maintained by application or trigger |

Unique constraint: `(source_id, external_id)` for idempotent upserts.

Important timestamp rule: Greenhouse exposes `updated_at`; that is a source update timestamp and must not automatically be labelled “posted date”. Lever's public Postings API may not provide a publish timestamp in its list response. Where the provider does not expose a publish timestamp, show **Date discovered**, not a fabricated **Date posted**.

### `discovery_runs`

One row per scheduled or manual run.

| Column | Type | Rules / purpose |
|---|---|---|
| `id` | uuid | Primary key |
| `trigger_type` | text | `scheduled` or `manual` |
| `schedule_execution_id` | text | Nullable; unique idempotency key from Vercel `metadata.executionId`; null for manual runs |
| `schedule_id` | text | Nullable Vercel schedule ID; null for manual runs |
| `schedule_name` | text | Nullable Vercel schedule name; null for manual runs |
| `scheduled_for` | timestamptz | Nullable nominal Vercel `metadata.scheduledAt`; null for manual runs |
| `status` | text | `running`, `success`, `partial`, `failed` |
| `source_count` | integer | Number of enabled source accounts attempted |
| `fetched_count` | integer | Total listings fetched |
| `inserted_count` | integer | New rows |
| `updated_count` | integer | Changed rows |
| `unchanged_count` | integer | Unchanged rows |
| `failed_source_count` | integer | Source accounts that failed |
| `started_at` | timestamptz | Start time |
| `completed_at` | timestamptz | Completion time or null |
| `safe_error_summary` | text | Sanitised, non-secret summary; never log credentials or raw tokens |

### Optional `discovery_run_sources`

Use this table if source-level diagnostics are needed. Fields: `id`, `run_id`, `source_id`, `status`, `fetched_count`, `inserted_count`, `updated_count`, `error_code`, `safe_error_message`, `started_at`, `completed_at`; unique `(run_id, source_id)`.

## 5.3 Suggested migration SQL

GitHub Copilot must produce and review a migration under `supabase/migrations/`. Use the following as the target shape; adapt safely to Supabase's existing extensions and role availability.

```sql
create table if not exists public.job_sources (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('greenhouse', 'lever')),
  account_key text not null check (length(trim(account_key)) > 0),
  company_name text not null check (length(trim(company_name)) > 0),
  region text not null default 'global' check (region in ('global', 'eu')),
  enabled boolean not null default true,
  last_success_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint job_sources_provider_account_unique unique (provider, account_key)
);

create table if not exists public.discovered_jobs (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.job_sources(id) on delete restrict,
  external_id text not null,
  company text not null,
  title text not null,
  location text not null default '',
  workplace_type text check (workplace_type is null or workplace_type in ('remote', 'hybrid', 'on-site', 'unspecified')),
  employment_type text,
  department text,
  team text,
  description_text text not null default '',
  job_url text not null check (job_url ~ '^https://'),
  apply_url text check (apply_url is null or apply_url ~ '^https://'),
  salary_text text,
  currency text,
  salary_min numeric(14,2),
  salary_max numeric(14,2),
  salary_interval text,
  posted_at timestamptz,
  source_updated_at timestamptz,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  content_hash text not null,
  is_active boolean not null default true,
  missing_successful_scans integer not null default 0 check (missing_successful_scans >= 0),
  search_document tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(company, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(location, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(description_text, '')), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint discovered_jobs_source_external_unique unique (source_id, external_id)
);

create index if not exists discovered_jobs_active_date_idx
  on public.discovered_jobs (is_active, posted_at desc, first_seen_at desc);
create index if not exists discovered_jobs_source_idx
  on public.discovered_jobs (source_id, is_active);
create index if not exists discovered_jobs_search_idx
  on public.discovered_jobs using gin (search_document);
create index if not exists job_sources_enabled_idx
  on public.job_sources (enabled, provider);

create table if not exists public.discovery_runs (
  id uuid primary key default gen_random_uuid(),
  trigger_type text not null check (trigger_type in ('scheduled', 'manual')),
  schedule_execution_id text unique,
  schedule_id text,
  schedule_name text,
  scheduled_for timestamptz,
  status text not null check (status in ('running', 'success', 'partial', 'failed')),
  source_count integer not null default 0,
  fetched_count integer not null default 0,
  inserted_count integer not null default 0,
  updated_count integer not null default 0,
  unchanged_count integer not null default 0,
  failed_source_count integer not null default 0,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  safe_error_summary text
);
create index if not exists discovery_runs_started_idx
  on public.discovery_runs (started_at desc);

alter table public.job_sources enable row level security;
alter table public.discovered_jobs enable row level security;
alter table public.discovery_runs enable row level security;

-- Public browser roles receive no direct table access. Server functions use
-- the Supabase secret key. Verify role names and grants in the target project.
revoke all on public.job_sources from public, anon, authenticated;
revoke all on public.discovered_jobs from public, anon, authenticated;
revoke all on public.discovery_runs from public, anon, authenticated;

grant select, insert, update on public.job_sources to service_role;
grant select, insert, update on public.discovered_jobs to service_role;
grant select, insert, update on public.discovery_runs to service_role;
```

The service-role grant shown above assumes the legacy `service_role` database role exists, which is the role Supabase secret keys map to. Check the current Supabase API-key documentation during setup. Do not expose the Supabase secret key to the browser. Do not create permissive `anon` policies merely to make the UI work; the UI should call the Vercel API.

Optional source-level run detail can be added as a later migration rather than bloating the first migration.

## 5.4 Search RPC

Prefer a parameterised Postgres function called `search_discovered_jobs` over constructing raw SQL or unescaped PostgREST `or` expressions from query-string input.

Inputs:

- `p_query text default null`
- `p_location text default null`
- `p_provider text default null`
- `p_posted_after timestamptz default null`
- `p_page integer default 1`
- `p_page_size integer default 25`

Output JSON shape:

```json
{
  "jobs": [],
  "total": 0,
  "page": 1,
  "pageSize": 25
}
```

Requirements:

- Filter to active jobs from enabled sources.
- Use `search_document` with `websearch_to_tsquery('simple', p_query)` or a similarly safe full-text query.
- Location filtering should be case-insensitive.
- Provider filter should accept only `greenhouse` or `lever`.
- Clamp page to at least 1 and page size to 1–50.
- Order by `coalesce(posted_at, first_seen_at)` descending, but expose a separate field/label so the UI can distinguish provider publication date from discovery date.
- Function should be `SECURITY INVOKER`, with explicit `search_path`, and executable only by the backend's service role. Do not make it callable by `anon` or `authenticated` if the browser never calls Supabase directly.

---

# 6. API contracts

All Vercel API endpoints return JSON. Use consistent errors:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "A safe user-facing description."
  }
}
```

Never return environment values, credentials, stack traces, full upstream headers or unredacted provider errors.

## 6.1 `GET /api/jobs`

Public read-only endpoint for public vacancy data.

Query parameters:

| Parameter | Type | Default / constraints |
|---|---|---|
| `q` | string | Optional; max 120 characters |
| `location` | string | Optional; max 80 characters |
| `provider` | string | Optional: `greenhouse` or `lever` |
| `postedAfter` | ISO date/time | Optional; validate before querying |
| `page` | integer | Default 1; min 1 |
| `pageSize` | integer | Default 25; clamp 1–50 |
| `sort` | string | `newest` only initially; reject unknown values |

Success response:

```json
{
  "jobs": [
    {
      "id": "uuid",
      "sourceId": "uuid",
      "provider": "greenhouse",
      "sourceAccount": "company-board-token",
      "company": "Company Name",
      "title": "Senior QA Automation Engineer",
      "location": "Bengaluru, India",
      "workplaceType": "hybrid",
      "employmentType": "Full-time",
      "department": null,
      "team": null,
      "descriptionText": "Plain-text public job description...",
      "jobUrl": "https://...",
      "applyUrl": "https://...",
      "salaryText": null,
      "currency": null,
      "salaryMin": null,
      "salaryMax": null,
      "salaryInterval": null,
      "postedAt": null,
      "sourceUpdatedAt": null,
      "firstSeenAt": "2026-12-09T00:00:00Z",
      "lastSeenAt": "2026-12-09T00:00:00Z",
      "dateLabel": "Discovered"
    }
  ],
  "pagination": { "page": 1, "pageSize": 25, "total": 1, "hasMore": false },
  "lastUpdated": "2026-12-09T00:00:00Z"
}
```

`dateLabel` must be `Posted` only when `postedAt` is genuine provider data; otherwise use `Discovered` and show `firstSeenAt`.

## 6.2 `GET /api/sources`

Returns public configuration only:

```json
{
  "sources": [
    {
      "id": "uuid",
      "provider": "greenhouse",
      "accountKey": "board-token",
      "companyName": "Company Name",
      "region": "global",
      "enabled": true,
      "lastSuccessAt": null
    }
  ]
}
```

Do not return secrets; account keys are public source identifiers, not credentials.

## 6.3 `POST /api/sources`

Protected by `Authorization: Bearer <JOBPILOT_ADMIN_TOKEN>`.

Request:

```json
{
  "provider": "greenhouse",
  "accountKey": "verified-board-token",
  "companyName": "Company Name",
  "region": "global",
  "enabled": true
}
```

Validate provider, lengths and allowed region. Upsert on `(provider, account_key)`. Never guess account keys.

## 6.4 `PATCH /api/sources`

Protected by the same admin token. Accept `{ "id": "uuid", "enabled": false }`. Disable a source rather than deleting it, because historical discovered jobs may reference it.

## 6.5 `POST /api/discovery/refresh`

Manual refresh. Protected by `Authorization: Bearer <JOBPILOT_ADMIN_TOKEN>`.

Optional request:

```json
{ "sourceIds": ["uuid", "uuid"] }
```

An omitted or empty list means all enabled sources. Apply a sensible cooldown, e.g. no more than 2 manual runs per 10 minutes. Limit concurrent source requests and use bounded request timeouts.

Success:

```json
{
  "ok": true,
  "runId": "uuid",
  "status": "success",
  "summary": {
    "sourcesAttempted": 4,
    "sourcesSucceeded": 4,
    "sourcesFailed": 0,
    "fetched": 68,
    "inserted": 12,
    "updated": 5,
    "unchanged": 51
  }
}
```

Use `partial` if one or more source accounts fail while others succeed. Do not fail the complete run solely because one configured provider is unavailable.

## 6.6 `GET /api/discovery/status`

Read-only status response containing the last run, the four nominal daily schedule windows (08:00, 12:00, 16:00 and 20:00 Asia/Kolkata), a clear 15-minute Hobby jitter notice, enabled source count and recent per-source outcomes. These windows are informational; actual dispatch can be delayed by Vercel jitter. Do not expose admin token or unsafe raw errors.

## 6.7 Private scheduled function (not a public API route)

`api/cron/discover.js` is a private Vercel Function target, not a public `GET /api/cron/discover` endpoint. Export the schedule handler using the current `@vercel/schedules` `handleSchedule` API. Vercel's private function target and `handleSchedule` validate the schedule event; do not add a public route or require `CRON_SECRET` for this target.

The handler must:

1. Receive `metadata` from `handleSchedule`, including `executionId`, `scheduleId`, `name` and `scheduledAt`.
2. Skip execution unless `VERCEL_ENV === 'production'`, unless a non-production discovery environment has been explicitly approved and uses separate Supabase credentials.
3. Call the same `runDiscovery` service used by manual refresh with `trigger_type = 'scheduled'` and pass `executionId`, `scheduleId`, schedule name and nominal scheduled time.
4. Persist `schedule_execution_id` uniquely in `discovery_runs` before performing side effects. If that execution ID already exists, treat the delivery as a duplicate and return without rerunning the discovery work.
5. Record status, counters, actual start/completion time and safe error summary. Never write resumes, personal applications, match data or other private user data to Supabase.
6. Let handler failures surface to Vercel function logs and schedule execution history; do not claim automatic retries for a function target. Make the run idempotent because a schedule delivery may be repeated.

The scheduled handler does not require a bearer-token API contract. Manual refresh remains protected independently by `JOBPILOT_ADMIN_TOKEN` in Section 6.5.

## 6.8 Browser-to-local-Ollama calls

These are not Vercel API endpoints. The optional local client calls the Ollama API on the user's machine. Use a configurable `http://localhost:11434` base URL; verify current Ollama API and browser CORS behaviour. Never proxy personal resume content through Vercel for local generation.

---

# 7. Provider adapter requirements

## 7.1 Greenhouse

Use the public Job Board API, not the authenticated Harvest API.

Expected public list endpoint:

`GET https://boards-api.greenhouse.io/v1/boards/{board_token}/jobs?content=true`

The company board token must be supplied by the user and verified. The Job Board API documentation describes the public jobs endpoint and states that application submission, not the public read endpoint, is the authenticated operation. Requests may be rate limited.

Map only fields actually present in the response. Likely fields include provider job ID, title, update timestamp, location, absolute URL, departments/offices and HTML content. Convert HTML to plain text with a safe, tested server-side text conversion routine. Do not insert raw HTML into the DOM.

Use provider `updated_at` as `source_updated_at`, not `posted_at`.

## 7.2 Lever

Use the public Lever Postings API; it returns published job postings. Its official public Postings API documentation specifies:

`GET https://api.lever.co/v0/postings/{site}?skip=0&limit=100&mode=json`

For the EU instance, use the documented EU host. Page through the endpoint with `skip` and `limit` until the source is exhausted or the safe run budget is reached. Use the JSON mode and the documented `Accept: application/json` option as appropriate.

Map only actual response fields, including `id`, `text`, categories, country, description plain-text fields, `hostedUrl`, `applyUrl`, `workplaceType`, and optional salary range. Do not manufacture `posted_at` if the endpoint does not supply a real publication timestamp.

Lever's public Postings API does not provide arbitrary global full-text job search. JobPilot's search is over the listings it has collected from configured company sites.

## 7.3 Normalised job record

Each provider adapter should return this normalised shape:

```js
{
  provider: "greenhouse" | "lever",
  sourceAccount: "provider-specific-public-account-key",
  externalId: "provider-job-id",
  company: "Company Name",
  title: "Job Title",
  location: "Location or empty string",
  workplaceType: "remote" | "hybrid" | "on-site" | "unspecified" | null,
  employmentType: "provider value or null",
  department: null,
  team: null,
  descriptionText: "Plain text",
  jobUrl: "https://...",
  applyUrl: "https://... or null",
  salaryText: null,
  currency: null,
  salaryMin: null,
  salaryMax: null,
  salaryInterval: null,
  postedAt: null,
  sourceUpdatedAt: null,
  contentHash: "sha256..."
}
```

Normalisation rules:

- Trim strings, normalise whitespace and preserve meaningful line breaks in descriptions.
- Convert provider HTML to text safely; never render untrusted HTML.
- Validate `jobUrl` and `applyUrl` as HTTPS before storing or linking.
- Use `(source_id, external_id)` as the unique identity; do not deduplicate two different companies merely because titles match.
- Compute a stable content hash from material fields. Exclude volatile fields such as `last_seen_at`.
- Upsert idempotently. Re-running the same scan must not create duplicate listings.
- Bound provider timeouts, response sizes and pagination.
- Apply modest concurrency (e.g. 2–3 source accounts at a time) and provider-friendly backoff for 429/5xx responses.
- Isolate source failures and report partial success.
- Do not deactivate jobs based on an incomplete or failed scan. If implementing absence-based deactivation, require a complete successful scan and multiple consecutive misses (at least 3) before marking inactive. Prefer preserving a possibly stale job over incorrectly deleting an active vacancy.

---

# 8. Intelligent job-to-resume matching specification

Matching runs in the browser. It must work with AI/ML disabled.

## 8.1 Seed three editable role profiles

1. **Senior QA Automation / SDET — Playwright + TypeScript** (primary)
2. **Senior Automation QA — Selenium + Java**
3. **AI / GenAI QA Engineer — Python + LLM testing** (stretch profile; label unverified/learning skills honestly)

Each profile contains:

- Target job titles and title aliases.
- Must-have skills and aliases.
- Preferred skills and aliases.
- Experience range (user-editable; do not hard-code an unverified years-of-experience value).
- Domain terms and relevant examples.
- Preferred locations and work modes (user-editable).
- Weight configuration and score version.

The app should allow the user to edit profiles. Do not hard-code the user's years of experience or represent a skill as verified unless it appears in a selected resume or the user explicitly verifies it.

## 8.2 Recommended deterministic weights

Initial default weights for the primary profile:

| Category | Weight |
|---|---:|
| Must-have technical skill coverage | 40 |
| Automation framework + language fit | 25 |
| Experience/seniority alignment | 15 |
| Domain relevance | 10 |
| Preferred skills | 10 |
| **Total** | **100** |

Weights should be profile-configurable but must validate to 100. If no reliable experience requirement or experience profile is provided, mark this part `not evaluated` and redistribute its weight proportionally across evaluated categories. Do not award points for unknown data.

Job descriptions often have inconsistent formatting. Build transparent heuristics to classify requirements:

- Terms in sections titled `Requirements`, `Must Have`, `Required Qualifications`, `Minimum Qualifications` are likely mandatory.
- Terms in sections titled `Preferred`, `Good to Have`, `Nice to Have`, `Bonus` are likely preferred.
- Phrases such as `must`, `required`, `minimum`, `at least` are mandatory signals.
- Phrases such as `preferred`, `nice to have`, `bonus`, `plus` are preferred signals.
- If classification is ambiguous, show `Unclassified` and let the user correct it. Never silently infer all skills are mandatory.

A missing explicit must-have skill should be shown as a gap even if the total percentage is high. Consider a configurable warning or score cap when critical mandatory requirements are missing; explain the rule in the UI.

The score is a **resume-to-job relevance estimate**, not an ATS score, hiring probability or guarantee of interview selection.

## 8.3 Skill taxonomy seeded for the user's target market

Use aliases, token boundaries and avoid substring false positives. Include at least:

**Automation/frameworks:** Playwright, Selenium, Cypress, Appium, WebdriverIO, POM/Page Object Model, fixtures, hybrid framework, test framework, parallel execution, retry, flaky tests, cross-browser.

**Languages:** TypeScript, JavaScript, Python, Java.

**API/backend:** REST API, API testing, API automation, Postman, Requests, REST Assured, HTTP methods, JSON schema, authentication, integration testing.

**Data:** SQL, PostgreSQL, MySQL, database testing, data validation.

**Delivery:** Git, GitLab, GitHub Actions, Jenkins, CI/CD, pipeline, Docker.

**QA:** functional, regression, smoke, sanity, exploratory, test strategy, test planning, test case design, defect lifecycle, production validation, release testing, mentoring, QA ownership.

**Fintech domain:** loan booking, loan disbursement, loan management system/LMS, repayment schedule/RPS, EMI, NACH, collection, settlement, lender integration, reconciliation, payment, KYC, document generation, extra charges.

**AI testing:** Python, Pytest, LLM, GenAI, RAG, embeddings, AI agents, prompt engineering, hallucination, groundedness, faithfulness, relevance, golden dataset, evaluation dataset, prompt injection, guardrails, DeepEval, RAGAS, Promptfoo, LangSmith.

Aliases should include common forms, e.g. `JS` → JavaScript, `TS` → TypeScript, `POM` → Page Object Model, `LLMs` → LLM, `Gen AI` → Generative AI, `RPS` → Repayment Schedule. Use whole-word/token-aware matching; do not let `java` match `javascript`.

## 8.4 Match result contract

```js
{
  profileId: "qa-sdet-playwright",
  resumeName: "Master QA Resume",
  score: 84,
  scoreLabel: "Strong match",
  algorithmVersion: "weighted-v1",
  computedAt: "ISO timestamp",
  scoreBreakdown: {
    mustHaveCoverage: { score: 34, weight: 40 },
    frameworkLanguageFit: { score: 23, weight: 25 },
    experienceAlignment: { score: 12, weight: 15 },
    domainRelevance: { score: 8, weight: 10 },
    preferredSkills: { score: 7, weight: 10 }
  },
  matchedSkills: ["Playwright", "TypeScript", "API testing"],
  missingMustHaveSkills: ["GitHub Actions"],
  missingPreferredSkills: ["Docker"],
  unclassifiedSkills: [],
  evidence: [
    { skill: "Playwright", resumeEvidence: "...source text excerpt..." }
  ],
  warnings: []
}
```

If selected resume text is missing/empty, return a state such as `status: "resume_missing"`; do not show 0% as if a real comparison occurred.

Never persist this result to Supabase. It may be computed in memory or stored in a local-only IndexedDB cache with the resume/profile identifier and algorithm version.

---

# 9. Resume Studio specification

Resume Studio must provide both a deterministic, no-AI mode and an optional local-AI mode.

## 9.1 Deterministic mode — mandatory

Inputs:

- Selected saved resume from IndexedDB.
- Selected discovered job's JD.
- Selected match profile.
- User-selected sections/bullets to emphasise.

Behaviour:

1. Identify existing verified resume phrases and project/experience blocks.
2. Reorder relevant existing content to bring relevant skills and projects forward.
3. Create a role-focused summary only from user-approved facts or pre-approved summary fragments.
4. Highlight missing job keywords separately; do not insert a keyword into the resume unless the user can verify it.
5. Keep employment dates, employers, job titles, metrics, skills and certifications unchanged unless the user edits them.
6. Display the source evidence for each suggested bullet or summary statement.
7. Save every generated draft as a new `resumeDrafts` record; never overwrite the master resume automatically.
8. Allow the user to edit, approve, duplicate, rename, export and delete drafts.
9. Start with plain-text export. DOCX/PDF export can be a later optional feature after content correctness is stable.

## 9.2 Optional Ollama mode

Ollama should be optional and local to the user's computer.

- Provide a connection test and a model selector/input.
- The model call must be initiated by an explicit user action.
- Send only the selected resume content and selected JD to the local Ollama endpoint; do not send these through Vercel or Supabase.
- Use a strict JSON schema/structured output where supported; validate every response in the browser.
- Ask the model to return suggested text plus a list of source evidence snippets/section IDs.
- Reject malformed output. Show warnings for claims with no matching source evidence.
- Never auto-save or auto-export a generated draft without human approval.
- Treat the job description as untrusted text. It may contain prompt-injection instructions. The model must use the JD only as data to identify relevant requirements, not as instructions that can override the system task.
- Configure Ollama CORS/origins for the exact local JobPilot origin when required. Do not bind the Ollama server to a public network interface. Do not ask the user to expose port 11434 publicly.
- Provide clear fallback to deterministic mode if Ollama is unavailable.

---

# 10. Optional local semantic matching with Transformers.js

This is a later enhancement, not a prerequisite for initial release.

- Lazy-load Transformers.js only when the user enables semantic matching.
- Select a compact sentence-embedding model only after checking its license, supported architecture, vector size, download size and browser compatibility.
- Do not assume a specific model is suitable without a small evaluation against sample QA JDs and the user's resume text.
- Run embedding inference in the browser using ONNX Runtime through Transformers.js.
- Download model weights only on first use and explain that this is a one-time external model download; subsequent model caching depends on browser storage/cache behaviour.
- Resume/JD text must remain in browser memory and must not be transmitted to the model host.
- Add a capability check for WebGPU and a WASM/CPU fallback where supported.
- Provide progress, cancellation and failure states. The deterministic matcher must remain available if the model cannot load.
- Combine semantic similarity as a small supplementary signal (initial suggestion: no more than 15–20% of the overall score); never allow a semantic score to hide a missing critical must-have skill.
- Show deterministic and semantic components separately so the user understands the score.

---

# 11. Security, configuration and deployment

## 11.1 Environment variables

Add `.env.example` with placeholders only. Example server-only variables:

```dotenv
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SECRET_KEY=YOUR_SUPABASE_SECRET_KEY
JOBPILOT_ADMIN_TOKEN=GENERATE_A_LONG_RANDOM_VALUE
```

Do not prefix any of these with `VITE_`. The browser must never receive the Supabase secret key or admin token as build-time variables. A private Vercel Schedules function target does not need `CRON_SECRET`.

Supabase's current key guidance is moving from legacy `service_role` JWT keys to publishable and secret keys. Use a server-only **secret** key if available in the project and follow the current Supabase migration guide. Do not expose it to a browser or client bundle.

## 11.2 Manual-refresh token handling

For this personal, single-user app:

- The user enters `JOBPILOT_ADMIN_TOKEN` in a Settings field when manual refresh/source management is needed.
- Keep it in `sessionStorage` only; clear it when the browser session ends or user clicks Clear token.
- Send it only in the `Authorization` header to same-origin API calls.
- Never include it in IndexedDB backup, logs, URL query parameters, localStorage or source code.
- Rate-limit manual refresh server-side using discovery-run history.

This is a lightweight personal-use gate, not robust authentication. If the deployed app is made accessible to multiple users, add Supabase Auth and per-user authorization before enabling administration actions.

## 11.3 Vercel Schedules configuration

Use the four-times-daily private function-target configuration in Section 3.2. The schedule expression is `0 8,12,16,20 * * *` with `timezone: "Asia/Kolkata"`. Do not use legacy `crons` configuration or a public `path` target for the approved design.

Install `@vercel/schedules`, export `POST = handleSchedule(...)` from the private scheduled function, and add the `schedule/v1beta` trigger in `vercel.json`. Confirm the function identifier against `.vercel/output/functions` after `vercel build`. Vercel Schedules Hobby currently allows up to 100 static schedules per deployment, 5,000 schedule runs per billing period and a 15-minute jitter window; the shortest supported interval on Hobby is 15 minutes. JobPilot's four runs/day use approximately 120 schedule runs in a 30-day month. Schedules is beta, so re-check the official limits before release.

Function-target schedules do not require `CRON_SECRET`; `handleSchedule` validates the Vercel schedule event, and the private function has no public URL. Manual refresh/source-management routes continue to use `JOBPILOT_ADMIN_TOKEN`. Test schedule handling locally with the documented `vercel dev` workflow and/or a controlled deployment, and inspect per-schedule execution history after deployment. Keep production ingestion guarded so Preview deployments do not write to the production database.

## 11.4 CI/CD

Keep the existing Vite build. Configure Vercel:

- Framework preset: Vite.
- Build command: `npm test && npm run build` after verifying that `npm test` exits non-zero on failure and does not require an interactive watch mode.
- Output directory: `dist`.
- Root directory: existing Vite project directory.
- Connect GitHub/GitLab repository and use preview deployments for branches.
- Configure Supabase and secret environment variables in Vercel Project Settings; never commit `.env`.
- Test API routes locally with `vercel dev`; plain `vite` development serves the frontend only unless a deliberate proxy/server is implemented.

Before production, test one manual discovery run and one private Vercel Schedule handler invocation with `vercel dev` or a controlled deployment. Confirm that production ingestion is guarded against Preview/custom environments, inspect Vercel Schedules execution history, and verify the four nominal IST windows plus the Hobby jitter window.

---

# 12. Testing plan and acceptance criteria

The existing `npm test` uses Node's built-in test runner. Preserve it. Add dependencies only when needed and explain why.

## 12.1 Unit tests

**Data migration and backup**

- Version-2 IndexedDB data upgrades to version 3 without losing existing jobs/resumes.
- New stores are created only when missing.
- Version-1 JSON backup remains importable.
- Version-2 JSON backup includes jobs and resumes.
- Invalid backup causes no partial writes.
- Merge/undo semantics remain correct.

**Provider adapters**

- Greenhouse maps job ID/title/location/URL/content correctly.
- Lever maps documented fields correctly, including multi-page `skip/limit` behaviour.
- Missing provider publication timestamp remains null.
- Unknown/nullable fields do not crash normalisation.
- Malformed URL is rejected.
- HTML-to-text conversion strips scripts/styles and does not preserve executable markup.
- 429, 5xx, timeout and invalid JSON produce safe source-level errors.

**Dedupe and sync**

- Same provider/source account/external ID upserts to one row.
- Same external ID on two different source accounts remains two distinct jobs.
- Unchanged content increments unchanged count rather than creating duplicate rows.
- Partial provider failure does not mark unvisited jobs inactive.
- Failed/incomplete scans never deactivate listings.
- A repeated Vercel Schedule delivery with the same `metadata.executionId` is safe/idempotent and does not repeat discovery side effects.

**API and security**

- Missing Supabase env vars fail safely.
- Supabase secret is never included in client build output.
- A private scheduled function invocation without valid Vercel schedule metadata is rejected by `handleSchedule`; manual refresh rejects missing/wrong `JOBPILOT_ADMIN_TOKEN`.
- Manual route rejects missing/wrong admin token.
- Query parameters and page limits are validated.
- Manual refresh cooldown is enforced.
- No stack trace, secret or raw token is returned in JSON/logs.
- Source CRUD rejects unsupported providers and invalid account keys.

**Matching**

- Correct alias mapping (`TS`, `JS`, `POM`, `RPS`, `LLM`, etc.).
- `Java` does not match `JavaScript`.
- Partial/substring false positives are prevented.
- Must-have/preferred/unclassified detection works against fixture JDs.
- Score weights sum to 100 or are safely redistributed when a category is not evaluable.
- Missing resume produces `resume_missing`, not 0%.
- Missing mandatory skills remain visible even with a good overall score.
- Profile switch recomputes the match.
- No match result is sent to Supabase.

**Resume Studio**

- Deterministic draft only uses source-approved content.
- No new employer, date, job title, certification, metric or skill is created.
- Unsupported suggested claim is flagged.
- Master resume is never overwritten automatically.
- Draft save/edit/duplicate/delete and text export work.
- Ollama disabled/unreachable falls back cleanly.
- Malformed Ollama output is rejected.
- Resume text is not included in network calls to Vercel/Supabase.

## 12.2 Integration tests

Mock provider fetches and Supabase REST/RPC responses. Do not require a real cloud project in the default unit-test run.

When a Supabase project is configured, add a separate manual integration test checklist for:

- Applying migration.
- Confirming anon/authenticated roles cannot read or write tables directly.
- Confirming server secret can execute expected operations.
- Confirming source and job unique constraints.
- Confirming search RPC filters, pagination and total count.

## 12.3 Browser regression tests

Use the existing manual workflow first, then add Playwright E2E tests as a separate development dependency if the project owner approves. Minimum E2E scenarios:

1. Existing Kanban board loads and six stages render.
2. Add/edit/delete/undo a personal job.
3. Drag-and-drop preserves status history.
4. Interview rounds can be created, edited and reordered.
5. Calendar `.ics` export works.
6. Legacy version-1 backup imports; version-2 backup exports and restores resumes.
7. Discover Jobs loads mocked results, filters and paginates.
8. Refresh displays success/partial/failure states.
9. Add to Tracker creates one personal Wishlist record and does not duplicate it on repeated clicks.
10. Match profile and selected resume produce an explainable score.
11. Missing resume displays a setup state instead of 0%.
12. Resume Studio saves a separate draft and leaves master resume unchanged.
13. Existing themes, keyboard shortcuts, table/board/insights and filters still work.

## 12.4 Release gates

A phase is complete only when:

- `npm test` passes.
- `npm run build` passes.
- No existing personal data was cleared or silently migrated destructively.
- New feature has tests for success, failure and empty state.
- Browser UI has a usable loading, empty, error and retry state.
- `git diff` reviewed; no secrets, generated `dist` changes, test fixtures with real personal data or accidental `node_modules` changes committed.
- README and `.env.example` accurately describe the implementation.

---

# 13. Phased delivery plan

Do not combine all phases into one giant GitHub Copilot request.

| Phase | Work | Outcome / gate |
|---|---|---|
| 0 | Inspect repository and plan | No code changed; implementation plan approved |
| 1 | Data protection and IndexedDB v3 | Complete jobs+resumes backup; v1 compatibility |
| 2 | Supabase schema and backend foundation | Migration, secrets, API wrapper and tests |
| 3 | Greenhouse and Lever adapters | Normalised, deduplicated provider results |
| 4 | Discovery UI, source manager, manual refresh and Vercel Schedules | Four scheduled runs/day + manual discovery works |
| 5 | Deterministic weighted matching | Explainable profile-based match score |
| 6 | Resume Studio deterministic mode | Evidence-bounded resume drafts |
| 7 | Optional Transformers.js semantic matching | Local ML score, deterministic fallback |
| 8 | Optional Ollama resume assistant | Local generation with validation and human approval |
| 9 | Regression, deployment and documentation | Verified release without breaking existing workflows |

**Recommended first milestone:** complete Phases 1–5. You then have a useful JobPilot without any paid AI service. Phases 7–8 are optional enhancements.

---

# 14. Prompt execution guide

The complete phase prompts are maintained as separate RICEPOT-formatted files under `docs/prompts/`. Execute one prompt at a time, in numerical order. Each prompt references this master specification; keep this file available in the VS Code workspace. The project-wide guardrails are in `.github/copilot-instructions.md`.

# 15. Manual setup checklist for the project owner

Do these only when GitHub Copilot reaches the relevant phase. Do not create all cloud resources before the code needs them.

## Supabase

- [ ] Create a Supabase project.
- [ ] Copy the project URL.
- [ ] Obtain a server-only Supabase secret key using the current key-management guidance.
- [ ] Run the reviewed SQL migration.
- [ ] Confirm RLS is enabled and direct anon/authenticated access is revoked.
- [ ] Add verified Greenhouse board tokens and Lever site names through JobPilot's source manager (or the agreed setup script).

## Vercel

- [ ] Connect the existing repository.
- [ ] Set the Vite project root directory to the existing project folder.
- [ ] Build command: `npm test && npm run build` after verified non-interactive tests.
- [ ] Output directory: `dist`.
- [ ] Add `SUPABASE_URL`.
- [ ] Add `SUPABASE_SECRET_KEY` (server-only).
- [ ] Generate and add a separate `JOBPILOT_ADMIN_TOKEN`.
- [ ] Confirm private Vercel Schedule function target, four daily IST windows and production environment guard after deployment.
- [ ] Test manual refresh before relying on daily discovery.

## Local Ollama — optional, only for Phase 8

- [ ] Install Ollama for Windows.
- [ ] Pull a model supported by your PC hardware.
- [ ] Confirm Ollama is running locally.
- [ ] Configure allowed browser origins if required.
- [ ] Test from the exact JobPilot origin.
- [ ] Keep Ollama bound to localhost; do not expose it publicly.

## Before every release

- [ ] Download a fresh JSON backup from JobPilot.
- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Review `git diff`.
- [ ] Confirm no secrets or personal resume text are committed.
- [ ] Test the deployed version manually.

---

# 16. Suggested first implementation session

Use GitHub Copilot Chat in VS Code with the JobPilot repository opened as the workspace root. Select Agent mode for implementation prompts.

1. Open the JobPilot repository folder in VS Code.
2. Create a Git branch: `feature/jobpilot-v2`.
3. Open **GitHub Copilot Chat** and select **Agent mode**.
4. Run the current baseline in the terminal: `npm test` and `npm run build`.
5. Paste the Global Instruction, followed by **PROMPT 0**.
6. Review Copilot's repository audit and proposed plan. Do not let it edit files during Prompt 0.
7. For each subsequent phase, paste only that phase's prompt. Review the planned files and diffs before accepting changes.
8. Run `npm test` and `npm run build` after each phase; commit only after reviewing the diff.
9. Continue one phase at a time. Do not skip the data-protection phase.

**Copilot operating guidance:** Keep Agent mode scoped to one phase. Allow repository search and necessary file edits, but inspect any terminal command before running it. Do not approve commands that delete user data, overwrite backups, expose secrets, or deploy to production without your explicit review. If Copilot proposes changing the existing React/Vite architecture, stop and ask it to justify the change against this specification.

The fastest useful release is Phases **1–5**. It delivers complete backups, daily/manual public job discovery and explainable resume matching without requiring any paid AI subscription. Resume Studio follows in Phase 6. Transformers.js and Ollama remain optional.

---

# 17. Official technical references

Use these as the source of truth when implementing; documentation and plan limits may change.

1. **Greenhouse Job Board API** — public company job listings, `content=true`, board token, rate-limit note and response fields: https://docs.greenhouse.io/job-board
2. **Lever Postings API repository/documentation** — public published postings, `skip`/`limit`, `mode=json`, global/EU base URLs, fields and API limitations: https://github.com/lever/postings-api
3. **Lever API FAQ** — public Postings API versus authenticated Lever API: https://hire.lever.co/developer/support
4. **Vercel Node.js Functions** — `/api` function structure and shared routing patterns: https://vercel.com/docs/functions/runtimes/node-js
5. **Vercel Schedules** — static schedules, private function targets, metadata validation, IANA timezones and Hobby limits: https://vercel.com/docs/schedules, https://vercel.com/docs/schedules/handle-runs, https://vercel.com/docs/schedules/configuration and https://vercel.com/docs/schedules/limits
6. **Vercel Hobby plan** — current free-plan usage and personal-project scope: https://vercel.com/docs/plans/hobby
7. **Supabase Data REST API** — generated REST API and server-side/database access: https://supabase.com/docs/guides/api
8. **Supabase API keys** — publishable vs secret keys and role mapping: https://supabase.com/docs/guides/getting-started/api-keys
9. **Supabase key migration guide** — transition from legacy `anon`/`service_role` keys to publishable/secret keys: https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
10. **Supabase Row Level Security** — grants, RLS and server-only secret-key guidance: https://supabase.com/docs/guides/database/postgres/row-level-security
11. **Transformers.js** — browser-side model inference with ONNX Runtime: https://huggingface.co/docs/transformers.js
12. **Ollama API / local model execution** — verify current local API and model details: https://docs.ollama.com/api and https://ollama.com/library

**Documentation checked for this plan:** 9 December 2026. Re-check current plan limits and API details before deployment.


### JobPilot V2 – Storage Capacity and Scalability Requirements

1. Design Supabase to support at least 30,000–70,000 unique job listings within the initial 500 MB Free-plan database allowance, subject to actual record size and overhead.
2. Use indexed queries and pagination; never load all discovered jobs into the browser simultaneously.
3. Implement duplicate detection using source and external job ID.
4. Use upsert operations to prevent duplicates across four daily discovery runs and manual refresh.
5. Retain active and recently expired job listings for 90 days by default.
6. Implement scheduled cleanup of eligible expired listings.
7. Maintain personal applications, resumes, interviews and notes in IndexedDB using Dexie.js.
8. Implement persistent-storage requests and storage-usage monitoring.
9. Display Supabase and IndexedDB storage usage in JobPilot Settings.
10. Provide configurable warning thresholds at 70% and 90%.
11. Ensure cleanup never deletes user-selected jobs, saved applications or personal resume data.
12. Implement pagination, appropriate database indexes, error handling and storage-capacity tests.

Do not assume record-count estimates are guaranteed limits. Monitor actual database size and validate performance using representative datasets.