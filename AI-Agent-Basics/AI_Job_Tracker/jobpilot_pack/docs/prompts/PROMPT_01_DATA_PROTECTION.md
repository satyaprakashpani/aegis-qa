# PROMPT 1 — IndexedDB v3, complete backup and restore

## R — ROLE
Act as a senior React/JavaScript engineer specialising in IndexedDB migrations, browser persistence and data-safe import/export systems.

## I — INSTRUCTIONS
Implement Phase 1 only. First inspect the existing database helpers and backup/restore workflow. Then:
1. Upgrade IndexedDB `jobpilot` from version 2 to version 3, creating `resumeDrafts` (key path `id`) and `settings` (key path `key`) only when absent.
2. Never delete, recreate, clear or change the key paths of existing `jobs` and `resumes` stores.
3. Define backup format version 2 with `exportedAt`, `jobs`, `resumes`, `resumeDrafts` and allowlisted non-secret `settings`.
4. Preserve import compatibility for version-1 backups containing `jobs` only.
5. For version-2 import, tolerate absent optional arrays by defaulting them to empty arrays, while validating all provided records.
6. Validate the whole backup before any database write; invalid data must not result in partial updates.
7. Preserve current merge-by-ID behaviour for jobs, merge resumes by normalised name, drafts by ID and settings by key. Never silently delete unrelated records.
8. Preserve confirmation, merge/replace semantics and undo behaviour already present. If current semantics conflict with safe atomic restore, explain and propose the smallest compatible change before implementation.
9. Exclude all credentials, API keys, cron secrets, admin tokens and local connector tokens from exports.
10. Preserve optional discovery metadata later added to a job record (`discoveredJobId`, `discoveryProvider`, `discoverySourceId`) through validation and backup/restore.
11. Update README backup guidance and local-data warning.

## C — CONTEXT
Read Master Spec Sections 2.1–2.2, 5.1, 12.1 and the current `src/db.js`, `src/utils/importExport.js`, `src/App.jsx` and related tests. Existing IndexedDB v2 contains `jobs` and `resumes`. All personal application/resume data remains browser-local; Supabase is not part of this phase.

## E — EXAMPLES
Target version-2 export shape:

```json
{
  "version": 2,
  "exportedAt": "2026-12-09T08:00:00.000Z",
  "jobs": [],
  "resumes": [],
  "resumeDrafts": [],
  "settings": []
}
```

Legacy version-1 example:

```json
{ "version": 1, "jobs": [] }
```

A valid record may preserve interview rounds, status history and optional discovery metadata. A secret-like setting key/value must be rejected or excluded according to a documented allowlist; never export it.

## P — PARAMETERS AND CONSTRAINTS
- Keep React 19, Vite 6, JavaScript/JSX and current `idb` usage.
- Upgrade to database version 3 only for additive stores; create stores conditionally in `upgrade`.
- Do not add Supabase, Vercel routes, AI libraries or job connectors in this phase.
- Use one IndexedDB transaction for related writes where practical.
- Do not add unreviewed dependency packages.
- Preserve existing status enums: Wishlist, Applied, Follow-up, Interview, Offer, Rejected.
- Never hard-code user resume details or silently transform personal text.

## O — OUTPUT
Implement and report:
- Additive migration code.
- Versioned export/import implementation.
- Validation and safe merge logic.
- Updated tests for v1 compatibility, v2 round-trip, duplicate merge, missing arrays, invalid file/no writes, credential exclusion, migration preservation and interview/status metadata.
- README changes.
- Actual `npm test` and `npm run build` results.
- Files changed, risks and manual verification steps.

Acceptance gate: existing jobs/resumes/interviews must survive an actual v2-to-v3 migration and v1/v2 backup flows must behave as specified. Do not proceed to Phase 2.

## T — TONALITY
Be conservative with user data. Prefer explicit validation and clear errors over clever silent recovery. Explain any unavoidable behaviour change before making it.
