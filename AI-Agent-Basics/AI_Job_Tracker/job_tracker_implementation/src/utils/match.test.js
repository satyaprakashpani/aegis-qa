import assert from "node:assert/strict";
import test from "node:test";
import { computeMatch, extractKeywords } from "./match.js";

test("matches the prompt's JD example exactly, including aliases", () => {
  const jd = "Looking for a React dev with AWS and k8s experience";
  const resume = "React, JavaScript, Docker";
  assert.deepEqual(extractKeywords(jd), ["react", "aws", "kubernetes"]);
  assert.deepEqual(computeMatch(jd, resume), {
    score: 33,
    matched: ["react"],
    missing: ["aws", "kubernetes"],
  });
  assert.deepEqual(extractKeywords("js, k8s, node"), [
    "javascript",
    "kubernetes",
    "node.js",
  ]);
  assert.deepEqual(extractKeywords("Build services with node.js."), ["node.js"]);
});

test("ignores a leading demo label when extracting JD keywords", () => {
  assert.deepEqual(extractKeywords("[DEMO] React and AWS"), ["react", "aws"]);
});

test("extracts frequent multiword skills while ignoring stop words", () => {
  assert.deepEqual(
    extractKeywords("Looking for Agile team leadership and problem solving"),
    ["agile", "team leadership", "problem solving"],
  );
});

test("returns zero when a job description contains no recognized keywords", () => {
  assert.deepEqual(computeMatch("Seeking a talented teammate", "React"), {
    score: 0,
    matched: [],
    missing: [],
  });
});

test("demo resumes exercise low, medium, and high match ranges", () => {
  const high = computeMatch(
    "[DEMO] QA Lead with Selenium, Playwright, SQL, Agile, leadership, and API testing.",
    "[DEMO] QA Lead with Selenium, Playwright, SQL, Agile, leadership, API testing, CI/CD.",
  );
  const medium = computeMatch(
    "[DEMO] SDET role requiring Java, Selenium, AWS, Kubernetes, Python, CI/CD, SQL, and Playwright.",
    "[DEMO] SDET with Java, Selenium, Python, SQL, API testing, and test automation.",
  );
  const low = computeMatch(
    "[DEMO] QA automation engineer experienced in Selenium, Playwright, Cypress, API testing, SQL, Java, Python, AWS, Docker, and Kubernetes.",
    "[DEMO] QA automation with Selenium, API testing, and Java.",
  );
  assert.ok(high.score > 70, `Expected high score, got ${high.score}`);
  assert.ok(medium.score >= 40 && medium.score <= 70, `Expected medium score, got ${medium.score}`);
  assert.ok(low.score < 40, `Expected low score, got ${low.score}`);
});
