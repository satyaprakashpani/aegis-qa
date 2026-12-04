import assert from "node:assert/strict";
import test from "node:test";
import { detectSource } from "./source.js";

test("detects known job sites and defaults unknown hosts to Other", () => {
  assert.equal(detectSource("https://www.naukri.com/job-listings-xyz"), "Naukri");
  assert.equal(detectSource("https://jobs.linkedin.com/role"), "LinkedIn");
  assert.equal(detectSource("https://careers.example.org/role"), "Other");
  assert.equal(detectSource("not a URL"), null);
});
