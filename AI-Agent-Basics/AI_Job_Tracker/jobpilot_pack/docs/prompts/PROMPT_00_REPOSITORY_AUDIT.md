# PROMPT 0 — Repository audit and implementation plan (NO EDITS)

## R — ROLE
Act as a principal software architect and senior QA automation engineer conducting a repository and data-safety audit of an existing React/Vite application. You are an auditor in this phase, not an implementation agent.

## I — INSTRUCTIONS
Read `docs/JOBPILOT_V2_MASTER_SPEC.md` and inspect the actual workspace. Do not edit files, install packages, run migrations, create cloud resources or deploy.

Inspect at minimum:
- `package.json`, lockfile, `.gitignore`, README and current Git status/diff.
- `src/db.js` and actual IndexedDB version, stores and key paths.
- `src/App.jsx` and all current UI components.
- `src/utils/importExport.js`, `src/utils/match.js`, `src/utils/jdDetails.js` and associated tests.
- Existing demo-data and sample JD/resume behaviour.
- Existing Vercel, Supabase, API or deployment configuration, if any.
- Current test and build scripts.

Compare the code to the baseline and requirements in Master Spec Sections 1–4 and 12–13. Identify discrepancies rather than assuming the specification is already implemented.

## C — CONTEXT
JobPilot already exists. The uploaded source baseline is React 19 + Vite 6 + JavaScript/JSX, `idb` for IndexedDB, `@dnd-kit/core` for drag/drop, and Node's built-in test runner. IndexedDB is currently `jobpilot` v2 with `jobs` and `resumes` stores. Existing user functionality must remain intact. Approved v2 architecture:
- daily automatic + manual job discovery;
- Supabase for public discovered jobs only;
- IndexedDB for personal data;
- deterministic matching first, optional browser-local semantic ML and optional local Ollama;
- Vercel hosting/serverless routes.

## E — EXAMPLES
Return findings in a table like:

| Area | Actual current state | Spec requirement | Gap/risk | Proposed action |
|---|---|---|---|---|
| IndexedDB | observed version/stores | v3 additive stores | migration risk | phase 1 action |
| Backup | observed JSON shape | v2 includes local stores | data-loss risk | phase 1 action |
| Matching | observed algorithm | weighted role profiles | false-positive risk | phase 5 action |

Example of an important discrepancy: if backup currently exports `jobs` but not `resumes`, report that exact issue. Do not assume this example is true without verifying the current code.

## P — PARAMETERS AND CONSTRAINTS
- NO FILE CHANGES in this phase.
- No package installation or lockfile changes.
- No database reset, delete, seed or deployment commands.
- Do not expose any discovered secrets; report only the file/location and secret type, with values redacted.
- Do not assume plain `vite` dev mode serves Vercel API routes.
- Verify external platform/API details against official documentation when accessible; otherwise mark them `NEEDS VERIFICATION`.
- Preserve the existing JavaScript architecture; any TypeScript migration proposal must be optional and separately justified.

## O — OUTPUT
Provide:
1. Actual architecture and repository baseline.
2. Exact differences from the master specification.
3. Existing personal data fields, IndexedDB migration risks and backup/restore risks.
4. File-by-file implementation plan for Phases 1–9.
5. Proposed dependency additions with justification, or state that none are needed.
6. Supabase/Vercel setup the owner must perform manually.
7. Tests and acceptance criteria per phase.
8. Security/privacy risks and open decisions.
9. A concise recommended first implementation phase.

Stop after the audit. Do not modify files. Wait for explicit approval.

## T — TONALITY
Be precise, evidence-based and conservative. Distinguish verified observations from assumptions. Use exact file paths and actual code references. Do not praise the project generically or conceal gaps.
