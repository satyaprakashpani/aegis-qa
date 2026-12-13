Use Agent mode.

Read these two files fully before doing anything:
#file:Prompt-Engineering/RICEPOT/RICEPOT_PlayWright.md
#file:Prompt-Engineering/RICEPOT/reference/LoginPageElementReference.md

The first file is the instruction prompt. The second is the only source of truth for locators and asserted values. Follow the instruction prompt exactly.

Task: create the runnable Playwright + TypeScript project described in the prompt.

Steps, in this order:
1. First list the two files you read. Then scan Prompt-Engineering/RICEPOT/wingify-login-playwright-automation/ for existing files. If any .ts or config file exists, review it against every rule in the prompt. Leave correct files unchanged and modify wrong files with minimal edits. Report one status line per file (OK, or modified with the reason).
2. Create only the missing files, exactly in the project structure given in the prompt. Do not create any .ts file directly under Prompt-Engineering/RICEPOT/.
3. In the project folder, run npm install, then npx playwright install chromium.
4. Run npx tsc --noEmit and fix any compile errors.
5. Run npx playwright test --project=chromium and fix any failures caused by the code. If a failure is caused by the live page differing from the reference file, do not change the assertion. Report it.
6. Run npm run report:generate to confirm the Allure report builds. If it fails because Java is missing, report that instead of working around it.

Rules to enforce:
- Take locators and asserted values only from the reference file.
- Do not invent locators, messages, credentials, or scenarios. List anything missing under "Missing inputs".
- No comments in code, no page.waitForTimeout(), no hardcoded sleeps, no data-qa locators.
- Page Object Model, try/catch with rethrow, Allure integration, and SelfHealingLocator exactly as specified.

When finished, reply with:
1. Project tree
2. Status line per pre-existing file
3. Results of steps 4 to 6 (pass or fail, with details on any failure)
4. Missing inputs list