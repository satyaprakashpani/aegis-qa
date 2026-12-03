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
cd "AI-Agent-Basics\VIBE-Coding\01_Intelligent_Test_Planning_AIAgent\01_Implementation"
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

## Deploy to Vercel

The app includes Vercel configuration. In Vercel, import this Git repository
and set **Root Directory** to:

```text
AI-Agent-Basics/VIBE-Coding/01_Intelligent_Test_Planning_AIAgent/01_Implementation
```

The Express app is exported from `src/server.js` through `api/index.js`.
`vercel.json` rewrites `/api/...` requests to that function, includes the
bundled test-plan template, installs both dependency sets, and builds the
frontend. The frontend build writes static assets to `public/`, which Vercel
serves separately from the function. The deployed app bundles
`src/backend/Test_Plan_Template.md` because the canonical template in
`../01_Plan` is outside the Vercel project root.

**Protect the deployment before adding credentials.** In Vercel Project
Settings → Deployment Protection, select **All Deployments** and enable
**Vercel Authentication**. The app has no separate user login, so deploying it
without access protection would expose Jira-backed and Groq-backed API
operations to anyone who can reach the URL.

Add these environment variables in the Vercel project settings for each
environment where you intend to use the app:

- `JIRA_BASE_URL`
- `JIRA_EMAIL`
- `JIRA_TOKEN`
- `GROQ_API_KEY`

Do not put credentials in the repository or paste them into chat. Rotate any
Vercel token that has been shared outside your local environment.

Alternatively, deploy from a terminal authenticated locally with Vercel CLI:

```powershell
cd "AI-Agent-Basics\VIBE-Coding\01_Intelligent_Test_Planning_AIAgent\01_Implementation"
vercel login
vercel link
vercel deploy --prod
```

Complete the Vercel login in the terminal/browser and add secrets through the
Vercel dashboard. Do not pass tokens on the command line.
