ROLE
You are a senior React engineer who builds clean, accessible, offline-first web apps.

INSTRUCTIONS
Build "JobPilot", a local-first job application tracker, inside the folder AI_Job_Tracker/job_tracker_implementation. Create all source files, package.json and config there. Do not create files in AI_Job_Tracker/prompts or anywhere outside job_tracker_implementation. Run every command (npm install, npm run build) from inside that folder. 

CONTEXT
- Users track job applications on a Kanban board. All data lives in the browser (IndexedDB via the `idb` package). Drag-and-drop uses `@dnd-kit/core`.
- Job fields: id, company*, role*, url, source, resume, applied, salary, location, notes, status, priority, followUp, tags[], history[{status, at}], rounds[] (empty for now), jdText "".
- IndexedDB: db "jobpilot", version 1, store "jobs", keyPath "id".
- Columns: Wishlist, Applied, Follow-up, Interview, Offer, Rejected. Each scrolls independently and shows a count. Moving a card logs an entry in `history`.
- Card shows: company, role, resume tag, source tag, priority badge, days since applied, a link icon (opens the job URL in a new tab, rel="noopener"), and a "Follow-up due" badge when followUp <= today.
- Views: Board, Table (sortable) and Insights (response, interview and offer rates, funnel, resume performance, interviews by source, applications this week vs goal of 10).

EXAMPLES
- Typing "https://www.naukri.com/job-listings-xyz" in Job URL auto-selects Source = Naukri. The user can still change it.
- A date stored as 2026-12-04 displays as 04/12/2026. Typing 31/02/2026 shows "Enter a valid date".
- A job applied 12 days ago shows "12d ago".

PARAMETERS
- Field label "Job URL", placeholder "Paste a LinkedIn, Naukri, Indeed or company career link". Must start with http/https.
- Source options: LinkedIn, Naukri, Indeed, Wellfound, Instahyre, Company site, Referral, Recruiter email, Other (auto-detected from hostname).
- Dates: store YYYY-MM-DD, display and input as dd/mm/yyyy through formatDate() and parseDate() in src/utils/dates.js. Text input with a calendar picker button. CSV uses dd/mm/yyyy. JSON keeps YYYY-MM-DD. Import accepts both.
- Priority: low | medium (default) | high, with a badge, form dropdown, filter and sort option.
- Add/edit modal validates company and role (required) with inline errors.
- Delete uses a confirmation dialog, then a 5-second Undo toast.
- Resume field autocompletes from previously used names.
- Search by company, role, tag or resume. Sort by date (newest/oldest) or priority. Filters: priority, source, resume.
- Dark/light toggle (saved). Export JSON ({version:1, jobs}), import JSON with validation and a clear error for bad files, CSV export.
- "Load demo data" button (7 realistic jobs) and friendly empty states.
- Shortcuts: N = new job, / = search, Esc = close modal.
- Responsive for laptop and tablet. Accessible: labels, focus rings, aria-labels on icon buttons.
- Components: Board, Column, JobCard, JobModal, Insights, TableView, Toast, ConfirmDialog. Modules: src/db.js, src/utils/dates.js, src/utils/source.js.

OUTPUT
1. The working project. 
2. A README with run and deploy steps (Vercel root directory AI-Agent-Basics/AI_Job_Tracker/job_tracker_implementation, framework Vite).

GUARDRAILS (anti-hallucination)
- Use only the libraries named in this prompt. Before adding any other npm package, say so and explain why. Never invent package names, functions or API methods. If unsure an API exists, check node_modules or the package's type definitions first.
- Do not claim something works unless you ran it. Say exactly what you ran (for example `npm run build`) and what you saw.
- If a requirement is ambiguous or missing, state your assumption in the report instead of guessing silently. Do not add features that are not requested.
- Do not change files unrelated to this task. Do not delete or rewrite existing working code.
- Never fabricate data, test results, screenshots or citations. Demo data must be labelled as demo.
- If something cannot be done, say "not completed" and why. A partial, honest result is better than a confident, wrong one.
- Work only inside AI_Job_Tracker/job_tracker_implementation. Never modify the prompts folder or any file outside it.