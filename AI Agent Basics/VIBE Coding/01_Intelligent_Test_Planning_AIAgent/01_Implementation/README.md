# AI-Powered Jira Test Plan Generator

This application lives in the project's `01_Implementation` folder. The existing
`TestPlan_Creator_Prompt.md` is retained alongside the app.

## Prerequisites

- Node.js 18 or later
- Jira credentials with issue read access
- A Groq API key

## Configuration

The backend reads `.env` from the repository root. Set these values there:

```text
JIRA_BASE_URL=
JIRA_EMAIL=
JIRA_TOKEN=
GROQ_API_KEY=
PORT=3001
```

Keep credentials in the root `.env`; do not commit them.

## Install, build, and run

From the repository root, run these commands in PowerShell:

```powershell
cd "AI Agent Basics\VIBE Coding\01_Intelligent_Test_Planning_AIAgent\01_Implementation"
npm install
npm install --prefix src/frontend
npm run build --prefix src/frontend
npm start
```

Keep the terminal open while the service runs, then open
[http://localhost:3001](http://localhost:3001). Press **Ctrl+C** to stop it.

## Use

1. Enter a Jira issue ID on the Main page.
2. Select **Generate Test Plan**.
3. Review the formatted Markdown plan, which follows the template in `../01_Plan`.
4. Open Settings to test Jira and Groq connectivity.

## Verification

Run `npm test` from `01_Implementation` to check the plan-structure validation.
The backend retries once when required sections, scenario rows, or the final
review instruction are missing, and rejects output stopped by the model token
limit. Jira retrieval and plan generation require working Jira and Groq
credentials and network access.
