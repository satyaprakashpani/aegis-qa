# JobPilot v2 — GitHub Copilot RICEPOT Implementation Pack

This pack is for the existing JobPilot repository and GitHub Copilot Chat in VS Code. It is not a greenfield rebuild.

## Contents

- `.github/copilot-instructions.md` — persistent project-wide Copilot guardrails.
- `docs/JOBPILOT_V2_MASTER_SPEC.md` — complete product, architecture, schema, API, privacy, testing and deployment specification.
- `docs/prompts/PROMPT_00_...md` through `PROMPT_09_...md` — ten detailed implementation prompts. Every prompt explicitly follows RICEPOT: Role, Instructions, Context, Examples, Parameters, Output and Tonality.

## Recommended use in VS Code

1. Extract this pack into the root of a working copy of the existing JobPilot repository. Review the paths before overwriting any existing docs.
2. Create a Git branch named `feature/jobpilot-v2`. Make sure the working tree is clean and create a backup of your current JobPilot JSON data.
3. Open the repository root in VS Code. GitHub Copilot should load `.github/copilot-instructions.md` as repository instructions when supported by your Copilot configuration.
4. Use Copilot Chat **Agent mode**. Open and paste `PROMPT_00_REPOSITORY_AUDIT.md`. It must not edit anything.
5. Review the audit and approve the plan.
6. Paste one prompt at a time, in order: Prompt 1, then 2, and so on. Do not paste the whole pack as one implementation request.
7. After each phase, review the proposed file changes, run the stated tests/build, inspect `git diff`, and commit only after approval.
8. Do not configure production secrets or deploy until the relevant phase and manual checklist have been reviewed.

## RICEPOT is not a short-form template

Each phase prompt contains all seven RICEPOT headings. The detailed technical requirements, examples, constraints, test cases and acceptance criteria remain inside those sections. RICEPOT organises the full prompt; it does not replace or shorten the specification.

## Important execution rules

- Keep the existing React/Vite JavaScript application; no rewrite.
- Preserve all existing tracker features and local data.
- Supabase stores public discovered jobs and minimal safe operational logs only.
- IndexedDB stores personal applications, resumes, interview notes, matching outputs and resume drafts.
- Four-times-daily discovery (08:00, 12:00, 16:00 and 20:00 Asia/Kolkata) plus manual refresh; Vercel Hobby Schedules may run within a 15-minute jitter window. No logged-in LinkedIn/Naukri scraping or auto-apply.
- Deterministic matching and resume tailoring work without any paid AI subscription. Transformers.js and Ollama are optional.
- Do not paste real credentials into prompts or commit secrets.
- If Copilot proposes destructive migrations, broad refactors, or unrequested dependency changes, stop and request a safer plan.

## Execution order

| Prompt | Phase | Main gate |
|---|---|---|
| 00 | Repository audit | No edits; owner approves plan |
| 01 | IndexedDB v3 and backup v2 | Existing data preserved; v1 backup compatible |
| 02 | Supabase schema/backend | RLS, server-only secrets, API tests |
| 03 | Greenhouse/Lever adapters | Official schemas, safe mapping, resilience |
| 04 | Discovery orchestration/UI/cron | Daily + manual discovery, no duplicate jobs |
| 05 | Weighted matching | Explainable scores and evidence |
| 06 | Resume Studio | Evidence-based drafts; master untouched |
| 07 | Transformers.js | Optional local semantic model and fallback |
| 08 | Ollama | Optional local generation and validation |
| 09 | Regression/security/release | Existing and new workflows verified |

**Recommended first useful milestone:** finish Phases 1–5. This delivers protected data, job discovery and explainable matching without requiring a paid AI API.

## Vercel Schedules (four runs per day)

The approved discovery schedule uses Vercel Schedules (static private function target), not legacy Cron Jobs or a public path. Nominal runs: 08:00, 12:00, 16:00 and 20:00 Asia/Kolkata using `0 8,12,16,20 * * *`. On Hobby, expect a 15-minute jitter window. The private function is wrapped with `handleSchedule` from `@vercel/schedules`; it has no public URL and does not require `CRON_SECRET`. Manual refresh remains protected by `JOBPILOT_ADMIN_TOKEN`. See the official [Schedules overview](https://vercel.com/docs/schedules), [run handling](https://vercel.com/docs/schedules/handle-runs), [configuration](https://vercel.com/docs/schedules/configuration) and [limits](https://vercel.com/docs/schedules/limits).
