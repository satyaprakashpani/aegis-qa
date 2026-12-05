import assert from "node:assert/strict";
import test from "node:test";
import { jobsToCSV, parseBackup } from "./importExport.js";

const validJob = {
  id: "job-1",
  company: "Example, Inc.",
  role: "Designer",
  url: "https://example.com/careers",
  source: "Other",
  resume: "Product design",
  applied: "04/12/2026",
  salary: "",
  location: "",
  notes: 'Line one, "quoted"',
  status: "Applied",
  priority: "medium",
  followUp: "",
  tags: ["product", "design"],
  history: [{ status: "Applied", at: "2026-12-04T10:00:00.000Z" }],
  rounds: [],
  jdText: "",
};

test("imports version 1 JSON and normalizes dates to ISO", () => {
  const jobs = parseBackup(JSON.stringify({ version: 1, jobs: [validJob] }));
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].applied, "2026-12-04");
  assert.deepEqual(jobs[0].tags, ["product", "design"]);
});

test("validates and normalizes imported interview rounds", () => {
  const jobs = parseBackup(
    JSON.stringify({
      version: 1,
      jobs: [
        {
          ...validJob,
          rounds: [
            {
              id: "round-1",
              type: "Technical",
              date: "10/12/2026",
              time: "15:00",
              interviewer: "",
              mode: "Video",
              outcome: "Scheduled",
              notes: "",
            },
          ],
        },
      ],
    }),
  );
  assert.equal(jobs[0].rounds[0].date, "2026-12-10");
  assert.throws(
    () =>
      parseBackup(
        JSON.stringify({
          version: 1,
          jobs: [
            {
              ...validJob,
              rounds: [{ id: "round-1", type: "Unknown", date: "2026-12-10" }],
            },
          ],
        }),
      ),
    /unsupported type/,
  );
});

test("rejects malformed, unsupported, or duplicate job data", () => {
  assert.throws(() => parseBackup("not json"), /valid JSON/);
  assert.throws(() => parseBackup(JSON.stringify({ version: 2, jobs: [] })), /version 1/);
  assert.throws(
    () => parseBackup(JSON.stringify({ version: 1, jobs: [validJob, validJob] })),
    /repeats an ID/,
  );
  assert.throws(
    () =>
      parseBackup(
        JSON.stringify({
          version: 1,
          jobs: [{ ...validJob, applied: "31/02/2026" }],
        }),
      ),
    /not a valid date/,
  );
});

test("exports CSV with display dates and escaped quotes", () => {
  const jobs = parseBackup(JSON.stringify({ version: 1, jobs: [validJob] }));
  const csv = jobsToCSV(jobs, (date) => (date ? `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}` : ""));
  assert.match(csv, /"Example, Inc\."/);
  assert.match(csv, /"04\/12\/2026"/);
  assert.match(csv, /"Line one, ""quoted"""/);
  assert.match(csv, /"Rounds","Next round date"/);
  assert.match(csv, /"0",""/);
});

test("exports interview round count and the next scheduled date", () => {
  const csv = jobsToCSV(
    [
      {
        ...validJob,
        rounds: [
          {
            id: "round-1",
            type: "Recruiter Screen",
            date: "2026-12-04",
            time: "09:00",
            interviewer: "",
            mode: "Phone",
            outcome: "Passed",
            notes: "",
          },
          {
            id: "round-2",
            type: "Technical",
            date: "2026-12-10",
            time: "15:00",
            interviewer: "",
            mode: "Video",
            outcome: "Scheduled",
            notes: "",
          },
        ],
      },
    ],
    (date) => (date ? `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}` : ""),
    "2026-12-05",
  );
  assert.match(csv, /"2","10\/12\/2026"/);
});
