# PROMPT 3 — Greenhouse and Lever job-source adapters

## R — ROLE
Act as a senior API integration engineer specialising in public ATS job-board integrations, data normalisation, resilient HTTP clients and secure ingestion pipelines.

## I — INSTRUCTIONS
Implement Phase 3 only: provider adapters and provider-independent job normalisation.

1. Verify the current official Greenhouse Job Board API and Lever Postings API documentation before coding. Confirm endpoint, response fields, pagination and any documented restrictions. Do not rely on guessed response schemas.
2. Implement separate Greenhouse and Lever source adapters behind a common interface.
3. Greenhouse public list endpoint is documented as `GET https://boards-api.greenhouse.io/v1/boards/{board_token}/jobs?content=true`; verify current docs and map only returned fields.
4. Lever public postings endpoint is documented as `GET https://api.lever.co/v0/postings/{site}?skip=0&limit=100&mode=json`; verify global/EU host and pagination from current docs.
5. Company board token/site identifiers must be user-provided or verified from an official career-page URL. Start with empty/example placeholders, not guessed live identifiers.
6. Normalise both providers to the contract in Master Spec Section 7.3.
7. Convert HTML descriptions to safe plain text; strip script/style content and never render raw provider HTML.
8. Validate job/apply URLs as HTTPS. Reject unsafe schemes and malformed URLs.
9. Create stable content hashes and use `(source_id, external_id)` as the database identity. Same external ID under distinct sources must remain distinct.
10. Implement pagination, bounded timeout, response-size limits, modest concurrency and provider-friendly backoff for 429/5xx.
11. Isolate source-level failures. Never deactivate jobs based on incomplete or failed scans. If absence-based deactivation is implemented later, require at least three consecutive complete successful scans.
12. Keep provider errors safe and sanitised.

## C — CONTEXT
Read Master Spec Sections 5, 7, 11 and 12. Phase 2 provides the database schema and server-only Supabase client. These adapters are server-side only. The public job source data may be stored in Supabase; no personal user data is involved.

## E — EXAMPLES
Use the normalised shape from Master Spec Section 7.3. Example values are illustrative only:

```js
{
  provider: "greenhouse",
  sourceAccount: "verified-public-board-token",
  externalId: "12345",
  company: "Example Company",
  title: "Senior QA Automation Engineer",
  location: "Bengaluru, India",
  workplaceType: "hybrid",
  descriptionText: "Plain text description",
  jobUrl: "https://boards.greenhouse.io/example/jobs/12345",
  applyUrl: "https://boards.greenhouse.io/example/jobs/12345",
  postedAt: null,
  sourceUpdatedAt: null,
  contentHash: "sha256-value"
}
```

Do not label Greenhouse `updated_at` as a publication date. If a provider does not provide a genuine posting timestamp, keep `postedAt: null`.

## P — PARAMETERS AND CONSTRAINTS
- Server-side only; no provider fetches from browser components.
- Use provider response fields exactly as documented; nullable/missing fields must not crash normalisation.
- No LinkedIn/Naukri scraping or login automation.
- No CAPTCHA/access-control/rate-limit bypass.
- Do not invent source account identifiers or production company examples.
- No real provider network calls in automated unit tests; mock fetch and use clearly labelled fixtures.
- Use a stable content hash over material fields and exclude volatile fields such as `last_seen_at`.
- Keep source concurrency low (initially 2–3) and bound total run duration.

## O — OUTPUT
Create provider modules, shared normaliser, safe HTML-to-text utility and content-hash helper. Add fixtures and tests for valid/empty/malformed responses, missing fields, URL validation, HTML sanitisation, pagination, duplicates, 429, 5xx, timeout and partial failure. Document how the user verifies and configures a board token/site name. Run `npm test` and `npm run build`, report exact output and changed files. Stop after Phase 3.

## T — TONALITY
Be exact and defensive. Provider documentation is authoritative. Never fill missing source data with guesses or fabricate posting dates.
