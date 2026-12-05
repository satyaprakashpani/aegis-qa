import assert from "node:assert/strict";
import test from "node:test";
import {
  getNextScheduledRound,
  getUpcomingInterviews,
  normalizeRounds,
} from "./rounds.js";

const scheduled = {
  id: "round-1",
  type: "Technical",
  date: "2026-12-06",
  time: "15:00",
  interviewer: "",
  mode: "Video",
  outcome: "Scheduled",
  notes: "",
};

test("normalizes and validates interview round data", () => {
  assert.deepEqual(normalizeRounds([scheduled], 1), [scheduled]);
  assert.deepEqual(normalizeRounds(undefined, 1), []);
  assert.throws(
    () => normalizeRounds([{ ...scheduled, date: "31/02/2026" }], 1),
    /invalid date/,
  );
  assert.throws(
    () => normalizeRounds([{ ...scheduled, time: "3:00 PM" }], 1),
    /valid 24-hour time/,
  );
  assert.throws(
    () => normalizeRounds([scheduled, scheduled], 1),
    /repeats an ID/,
  );
});

test("returns the nearest scheduled round and excludes completed or past rounds", () => {
  const rounds = [
    { ...scheduled, id: "passed", date: "2026-12-05", outcome: "Passed" },
    { ...scheduled, id: "past", date: "2026-12-04" },
    { ...scheduled, id: "later", date: "2026-12-07" },
    { ...scheduled, id: "next", date: "2026-12-06" },
  ];
  assert.deepEqual(getNextScheduledRound(rounds, "2026-12-05"), {
    round: rounds[3],
    index: 3,
  });
});

test("lists upcoming interviews by date and time, including today", () => {
  const jobs = [
    { id: "job-b", company: "Beta", role: "SDET", rounds: [scheduled] },
    {
      id: "job-a",
      company: "Alpha",
      role: "QA Lead",
      rounds: [
        { ...scheduled, id: "today", date: "2026-12-05", time: "09:00" },
        { ...scheduled, id: "passed", outcome: "Passed" },
      ],
    },
  ];
  const interviews = getUpcomingInterviews(jobs, "2026-12-05");
  assert.deepEqual(
    interviews.map(({ company, date, time }) => ({ company, date, time })),
    [
      { company: "Alpha", date: "2026-12-05", time: "09:00" },
      { company: "Beta", date: "2026-12-06", time: "15:00" },
    ],
  );
});
