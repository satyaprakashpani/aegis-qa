import assert from "node:assert/strict";
import test from "node:test";
import {
  addDaysISO,
  daysSince,
  formatDate,
  isFollowUpDue,
  parseDate,
} from "./dates.js";

test("formats and parses stored and displayed dates", () => {
  assert.equal(formatDate("2026-12-04"), "04/12/2026");
  assert.equal(parseDate("04/12/2026"), "2026-12-04");
  assert.equal(parseDate("2026-12-04"), "2026-12-04");
});

test("rejects impossible dates instead of normalizing them", () => {
  assert.equal(parseDate("31/02/2026"), null);
  assert.equal(parseDate("29/02/2024"), "2024-02-29");
  assert.equal(formatDate("2026-02-31"), "");
});

test("calculates elapsed days and follow-up due dates by calendar date", () => {
  assert.equal(daysSince("2026-11-22", "2026-12-04"), 12);
  assert.equal(daysSince("2026-12-05", "2026-12-04"), -1);
  assert.equal(isFollowUpDue("2026-12-04", "2026-12-04"), true);
  assert.equal(isFollowUpDue("2026-12-05", "2026-12-04"), false);
});

test("adds calendar days across month and year boundaries", () => {
  assert.equal(addDaysISO("2026-12-31", 1), "2027-01-01");
  assert.equal(addDaysISO("31/12/2026", -1), "2026-12-30");
  assert.equal(addDaysISO("invalid", 1), null);
});
