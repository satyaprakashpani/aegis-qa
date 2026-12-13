# PROMPT 5 — Deterministic weighted JD-to-resume matching

## R — ROLE
Act as a senior QA/SDET domain specialist and frontend algorithm engineer. You understand resume evidence, technical skill taxonomies, explainable scoring and false-positive prevention.

## I — INSTRUCTIONS
Implement Phase 5 only. Evolve the current offline keyword matcher into an explainable, profile-based deterministic matching engine. Do not remove existing offline matching or break demo data.

1. Create/organise browser-only modules under `src/utils/matching/`: role profiles, skill aliases/extraction, requirement classification, scoring and result validation.
2. Seed three editable profiles:
   - Senior QA Automation / SDET — Playwright + TypeScript (primary).
   - Senior Automation QA — Selenium + Java.
   - AI / GenAI QA Engineer — Python + LLM testing (stretch; distinguish learning/unverified skills).
3. Each profile has target job titles/aliases, must-have skills, preferred skills, experience range, domain terms, preferred location/work mode and weights. Store editable profile settings in IndexedDB `settings`.
4. Implement the default weighted score from Master Spec Section 8.2: must-have technical coverage 40, framework/language fit 25, experience/seniority 15, domain relevance 10, preferred skills 10.
5. Validate weights. If a category cannot be evaluated, mark it not evaluated and proportionally redistribute weight among evaluated categories. Do not award points for unknown data.
6. Identify mandatory/preferred/unclassified requirements using section headings and phrases in the master spec. Display uncertain classifications and allow user correction.
7. Use token/word boundaries and aliases to avoid false positives. In particular `Java` must not match `JavaScript`.
8. Display matched skills, missing must-haves, missing preferred skills, unclassified skills, evidence snippets, score breakdown, warnings, algorithm version and computed timestamp.
9. Missing/empty selected resume must return `resume_missing`, not a 0% score.
10. Keep missing critical must-have skills visible regardless of overall score; allow a transparent configurable warning/cap but document its logic.
11. Add best-match sorting to Discover Jobs without changing existing application-table sorting.
12. Do not send resume text, match result or personal profile to Supabase. Compute locally and optionally cache only in local IndexedDB with resume/profile IDs and algorithm version.
13. Describe score as a relevance estimate, never an ATS score, hiring probability or interview guarantee.

## C — CONTEXT
Read Master Spec Sections 8 and 12. Existing generic offline matching lives under `src/utils/match.js`; inspect before refactoring. The user's verified background includes Playwright + TypeScript, POM, fixtures, helpers, Excel test-data integration, Playwright API automation for loan booking/RPS, PostgreSQL validation, Selenium + Java, Postman and fintech loan/collection/LMS workflows. Do not assume additional skills such as Jenkins, parallel execution or Python production experience. User-editable profile values must not hard-code years of experience.

## E — EXAMPLES
Use these fixture categories:
1. Playwright SDET JD: Playwright, TypeScript, API testing, SQL, CI/CD.
2. Selenium Java JD: Selenium, Java, TestNG, Maven, REST Assured.
3. AI QA JD: Python, Pytest, LLM, RAG, hallucination, evaluation datasets.
4. Negative example: non-QA JavaScript frontend developer role.

Example result shape is defined in Master Spec Section 8.4. An illustrative result may show `score: 84`, matched skills and missing mandatory skills, but test assertions must derive from deterministic fixtures.

## P — PARAMETERS AND CONSTRAINTS
- No paid AI API or semantic model in this phase.
- Preserve existing JS/JSX and offline behaviour.
- Use editable aliases and profile settings; do not mutate source resume text.
- `Java` and `JavaScript` must be distinct tokens.
- Do not claim skills merely because they appear in a JD; match against selected resume evidence or user-verified skills.
- Do not include personal data in server requests or Supabase tables.
- Do not change existing job status or application sort semantics.

## O — OUTPUT
Implement matching engine, editable profile model/UI, score breakdown, skill-gap view and best-match sorting. Add unit tests for aliases, false positives, requirement classification, editable profile, weight validation/redistribution, evidence extraction, missing resume, missing mandatory skills and profile switching. Keep old tests/demo data working. Run tests/build and report actual results, changed files and known scoring limitations. Stop after Phase 5.

## T — TONALITY
Explain scores in plain, honest language. Prefer transparent evidence and visible gaps over inflated percentages. Avoid marketing language or claims that a score predicts hiring outcomes.
