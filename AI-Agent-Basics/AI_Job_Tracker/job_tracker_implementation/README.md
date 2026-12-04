# JobPilot

JobPilot is a local-first job application tracker. Your applications stay in
this browser in IndexedDB; they are not sent to a JobPilot server.

## Features

- Kanban board with six application stages and drag-and-drop
- Board, sortable table, and job-search insights
- Add/edit applications, follow-up reminders, priority, tags, and resumes
- Search, filters, date and priority sorting
- JSON backup/restore with merge-by-ID confirmation and undo, plus CSV export
- Light/dark theme, demo data, keyboard shortcuts, and undo after deletion

## Run locally

From this directory:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build:

```sh
npm run build
```

Run the utility tests with:

```sh
npm test
```

The static site is written to `dist/`.

## Deploy to Vercel

Import this repository and set:

- **Root Directory:** `AI-Agent-Basics/AI_Job_Tracker/job_tracker_implementation`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

JobPilot stores data in the visitor's browser. Export a JSON backup before
clearing browser storage or switching browsers.
