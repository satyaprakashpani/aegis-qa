ROLE
You are a meticulous QA engineer and release manager for a React web app.

INSTRUCTIONS
Do a final quality pass on JobPilot. Fix bugs and polish. Do not add new features.

CONTEXT
JobPilot is a Vite + React + Tailwind job tracker with IndexedDB storage, deployed as a static site on Vercel from the folder AI-Agent-Basics/AI_Job_Tracker/job_tracker_implementation.

EXAMPLES
- Importing a text file renamed to .json shows "Invalid file" and does not crash or change data.
- Reloading the page after adding a job still shows the job.

PARAMETERS
Test and fix: add, edit, delete and undo a job; drag across all six columns; search, filters and sorts; export then re-import; bad import file; add and edit rounds; match score; dark mode; page reload persistence; empty states. Check layouts at 1280, 1024 and 768 px, keyboard navigation and focus rings. Confirm build output is `dist` and no vercel.json is needed. Update the README with a feature list, run steps, a screenshots placeholder and Vercel steps (Root Directory AI-Agent-Basics/AI_Job_Tracker/job_tracker_implementation, framework Vite).

OUTPUT
A checklist of every test with pass/fail, the bugs you fixed, and anything still open. Run `npm run build` last and report the result.

TONE
Factual and brief.

GUARDRAILS (anti-hallucination)
- Use only the libraries named in this prompt. Before adding any other npm package, say so and explain why. Never invent package names, functions or API methods. If unsure an API exists, check node_modules or the package's type definitions first.
- Do not claim something works unless you ran it. Say exactly what you ran (for example `npm run build`) and what you saw.
- If a requirement is ambiguous or missing, state your assumption in the report instead of guessing silently. Do not add features that are not requested.
- Do not change files unrelated to this task. Do not delete or rewrite existing working code.
- Never fabricate data, test results, screenshots or citations. Demo data must be labelled as demo.
- If something cannot be done, say "not completed" and why. A partial, honest result is better than a confident, wrong one.
- Work only inside AI_Job_Tracker/job_tracker_implementation. Never modify the prompts folder or any file outside it.