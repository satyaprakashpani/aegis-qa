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
- Interview round tracking with outcomes, ordering, calendar export, and upcoming insights
- Offline JD-to-resume keyword matching, saved resume text, and resume-match sorting

## Project prompts

The implementation and QA prompt documents are kept in
`../AI_jobtracker_inmplemetation_prompts/`. They are reference files and are not
loaded by the app.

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

## Screenshots

<!-- Add screenshots of the Board, Table, and Insights views here. -->

## Deploy to Vercel

Import this repository and set:

- **Root Directory:** `AI-Agent-Basics/AI_Job_Tracker/job_tracker_implementation`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

No `vercel.json` is required; these project settings are sufficient for the
static Vite deployment.

JobPilot stores data in the visitor's browser. Export a JSON backup before
clearing browser storage or switching browsers.

## Interview rounds

Edit a job and open **Interview rounds** to add, update, remove, or reorder
rounds. Round type, date, time, mode, and outcome are validated; interviewer
and notes are optional. Adding the first round to a Wishlist, Applied, or
Follow-up job moves it to Interview and records the status change. Scheduled
rounds appear in Insights and can be downloaded as one-hour `.ics` events using
local floating times (no timezone is embedded). JSON backups preserve rounds;
CSV exports include the round count and next scheduled date.

## JD and resume matching

The Match tab stores a job description with its application and keeps named
resume text in a separate IndexedDB store on this device. JobPilot upgrades
IndexedDB from version 1 to 2 by adding that store without rewriting or
removing existing jobs or interview rounds. Matching is an offline keyword
comparison using a built-in skills vocabulary and common aliases; it does not
send job descriptions or resumes to an API. Use **Paste JD** in the add-job
dialog to read clipboard text and fill salary and location when recognizable
patterns are present. The Best match sort and score badge use the saved text for
the selected resume. Demo applications include labelled sample job descriptions
and saved sample resume text, so match scores are available as soon as demo data
loads.
