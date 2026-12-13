# PROMPT 6 — Deterministic Resume Studio (no AI dependency)

## R — ROLE
Act as a senior resume-product engineer and QA-focused technical writer. You design evidence-based resume tailoring that preserves factual accuracy and user control.

## I — INSTRUCTIONS
Implement Phase 6 only: a deterministic Resume Studio that works without Ollama, Transformers.js or any hosted AI provider.

1. Add Resume Studio entry point from a discovered job's details/match view.
2. Inputs: locally saved source resume, selected job description, selected match profile/result and user-selected experience/project sections to emphasise.
3. Tailor by selecting and reordering existing verified content; do not freely invent new claims.
4. Build a role-focused summary only from user-approved facts or saved approved summary fragments.
5. Keep employer names, job titles, employment dates, metrics, certifications and skill claims unchanged unless the user manually edits them.
6. Display missing job keywords in a separate `Skills to Improve` panel. Do not add unverified skills to resume content.
7. Every suggested bullet/summary phrase must show the originating source section/snippet in an Evidence Panel.
8. Save every draft as a new local IndexedDB `resumeDrafts` record, linked to source resume and discovered job. Never overwrite the master resume.
9. Support edit, duplicate, rename, delete, compare-to-master, approve and plain-text export.
10. Require explicit human approval before a draft is marked approved/exported.
11. Ensure backup v2 includes drafts and restore handles them safely.
12. Show useful empty state if no resume text exists.

## C — CONTEXT
Read Master Spec Sections 5.1, 9 and 12. The project already has IndexedDB `resumes`; Phase 1 adds `resumeDrafts`. Personal resume information and draft content remain local. JobPilot's primary resume position is Senior QA Automation/SDET with Playwright + TypeScript, supported by Selenium + Java and fintech domain experience; do not add unverified skills or achievements.

## E — EXAMPLES
Example evidence mapping:

```json
{
  "suggestion": "Automated Loan Booking and RPS validation workflows using Playwright and TypeScript.",
  "sourceResume": "Master QA Resume",
  "sourceSection": "WeRize — LMS",
  "evidenceText": "Developed Playwright + TypeScript automation for Loan Booking and RPS validation.",
  "status": "evidence-supported"
}
```

If a job asks for Jenkins but the source resume contains no Jenkins experience, display `Jenkins — missing from source resume` under Skills to Improve. Do not insert Jenkins into the tailored resume.

## P — PARAMETERS AND CONSTRAINTS
- Deterministic mode only; no API calls to AI providers in this phase.
- Master resume is read-only from the tailoring workflow.
- Never create dates, employers, titles, numbers, certifications or skills.
- All drafts remain in IndexedDB and must be included in versioned JSON backup.
- Use plain-text export initially; DOCX/PDF export is out of scope unless separately approved.
- Avoid sending source resume or JD to Vercel/Supabase.
- Provide editability and clear source evidence; do not promise ATS acceptance.

## O — OUTPUT
Deliver Resume Studio components, deterministic draft builder, validation/evidence helpers, local persistence, backup integration and plain-text export. Add tests for unsupported-claim rejection/flagging, preservation of dates/metrics, master immutability, draft CRUD, evidence display, approval state and backup round-trip. Run tests/build and report changed files and limitations. Stop after Phase 6.

## T — TONALITY
Professional, factual and conservative. Preserve the user's voice and facts. Never inflate experience or present suggestions as verified achievements without evidence.
