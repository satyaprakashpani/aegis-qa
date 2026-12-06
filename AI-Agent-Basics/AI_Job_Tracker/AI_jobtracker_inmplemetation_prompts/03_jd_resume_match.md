ROLE
You are a senior React engineer who writes small, testable pure functions for text analysis.

INSTRUCTIONS
Add a JD-to-Resume Match Score to JobPilot. Do not break existing features. No API calls.

CONTEXT
JobPilot is a Vite + React + Tailwind job tracker using IndexedDB (idb, currently version 1 with a "jobs" store). Jobs already have `jdText`.

EXAMPLES
JD: "Looking for a React dev with AWS and k8s experience"
Resume: "React, JavaScript, Docker"
Expected: JD keywords [react, aws, kubernetes], matched [react], missing [aws, kubernetes], score 33%.
Aliases: "js" = javascript, "k8s" = kubernetes, "node" = node.js.

PARAMETERS
- Bump IndexedDB to version 2 with a migration that keeps every existing job. Add a "resumes" store (keyPath "name", value {name, text}).
- Job modal gets a "Match" tab with two textareas: "Job description" (saved to job.jdText) and "Resume text". Picking a resume name auto-fills its text. A "Save resume text" button stores it.
- src/utils/match.js with pure functions: extractKeywords(text), computeMatch(jd, resume) returning {score, matched, missing}. Use lowercase, stopword removal, a built-in dictionary of about 200 tech and soft skills (React, Python, AWS, SQL, Kubernetes, CI/CD, Selenium, Playwright, Agile, leadership and so on) with aliases, plus frequent 2-word phrases.
- Score = matched / JD keywords, 0-100%. Ring: red under 40, amber 40-70, green over 70. Show green "Matched" chips, red "Missing" chips, and "Top 5 things to add to your resume".
- Small score badge on the job card. New "Best match" sort option.
- "Paste JD" quick action in the Add Job modal that auto-fills salary (₹ LPA and $K patterns) and location when found.

OUTPUT
1. The code changes. 2. A short README section. 3. Verify the EXAMPLE returns exactly the expected result (add it as a comment or small test), confirm existing data survives the migration, and run `npm run build`. Report files changed and anything incomplete.

TONE
Concise comments. Keep matching logic readable.

Also extend the demo data: give at least 4 demo jobs a short realistic jdText and give each demo resume name a short sample resume text, so the match score and chips appear immediately after loading demo data. Make sure at least one job scores under 40%, one between 40-70% and one over 70%.

GUARDRAILS (anti-hallucination)
- Use only the libraries named in this prompt. Before adding any other npm package, say so and explain why. Never invent package names, functions or API methods. If unsure an API exists, check node_modules or the package's type definitions first.
- Do not claim something works unless you ran it. Say exactly what you ran (for example `npm run build`) and what you saw.
- If a requirement is ambiguous or missing, state your assumption in the report instead of guessing silently. Do not add features that are not requested.
- Do not change files unrelated to this task. Do not delete or rewrite existing working code.
- Never fabricate data, test results, screenshots or citations. Demo data must be labelled as demo.
- If something cannot be done, say "not completed" and why. A partial, honest result is better than a confident, wrong one.
- Work only inside AI_Job_Tracker/job_tracker_implementation. Never modify the prompts folder or any file outside it.