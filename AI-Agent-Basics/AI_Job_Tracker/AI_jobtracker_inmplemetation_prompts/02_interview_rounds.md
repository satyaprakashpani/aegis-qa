ROLE
You are a senior React engineer extending an existing offline-first app without breaking it.

INSTRUCTIONS
Add an Interview Rounds tracker to JobPilot. Do not break existing features. Keep everything offline.

CONTEXT
JobPilot is a Vite + React + Tailwind Kanban job tracker using IndexedDB (idb). Each job already has `rounds: []`. Dates are displayed as dd/mm/yyyy through the helpers in src/utils/dates.js and stored as YYYY-MM-DD.

EXAMPLES
- A job with rounds [Recruiter Screen (Passed), Technical (Scheduled, 10/12/2026 15:00)] shows "Round 2/2" on its card and "Next: 10/12/2026".
- Adding the first round to a job in Applied moves it to Interview and logs the move in history.
- Download .ics on that Technical round creates an event titled "Google – Technical" at 10/12/2026 15:00.

PARAMETERS
- Round shape: {id, type, date, time (HH:mm), interviewer, mode, outcome, notes}.
- type: Recruiter Screen, Technical, System Design, Coding, HR, Managerial, Take-home, Other.
- mode: Video, Phone, Onsite. outcome: Scheduled, Passed, Failed, Awaiting result, Cancelled.
- Job modal gets tabs: "Details" and "Interview rounds". Add, edit, delete and reorder rounds with validation.
- Auto-move to Interview when the first round is added from Wishlist, Applied or Follow-up.
- Insights: "Upcoming interviews" panel sorted by date, with today and tomorrow highlighted (company, role, type, time).
- Include rounds in JSON export, CSV export (rounds count, next round date) and import validation.

OUTPUT
1. The code changes. 2. A short README section. 3. Run `npm run build` and manually verify the three EXAMPLES. Report files changed, new functions, and anything incomplete.

TONE
Concise comments, minimal refactoring of existing code.


Update the "Load demo data" function (keep the existing [DEMO] note and IndexedDB shape). Replace the design-role demo jobs with 8 realistic jobs in QA, SDET and software roles at plausible Indian and global companies (for example QA Lead, SDET, Backend Engineer, Full Stack Developer), labelled as demo. Requirements:
- Every job has a salary (mix of "₹25-30 LPA" and "$150-180K"), a location, and a job URL.
- Spread across all six columns, mixing sources and priorities.
- Interview-stage jobs have 2-3 realistic rounds each (one passed, one scheduled for a date in the next 1-3 days, relative to today) so "Upcoming interviews" is populated.
- Dates are generated relative to today, so the demo never looks stale. Include one overdue follow-up, one due today and one upcoming.
- Do not add any real person names or real recruiters.

GUARDRAILS (anti-hallucination)
- Use only the libraries named in this prompt. Before adding any other npm package, say so and explain why. Never invent package names, functions or API methods. If unsure an API exists, check node_modules or the package's type definitions first.
- Do not claim something works unless you ran it. Say exactly what you ran (for example `npm run build`) and what you saw.
- If a requirement is ambiguous or missing, state your assumption in the report instead of guessing silently. Do not add features that are not requested.
- Do not change files unrelated to this task. Do not delete or rewrite existing working code.
- Never fabricate data, test results, screenshots or citations. Demo data must be labelled as demo.
- If something cannot be done, say "not completed" and why. A partial, honest result is better than a confident, wrong one.
- Work only inside AI_Job_Tracker/job_tracker_implementation. Never modify the prompts folder or any file outside it.

