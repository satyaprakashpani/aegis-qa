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
});
