const assert = require("node:assert/strict");
const { test } = require("node:test");
const { getPlanIssues, getPlanText } = require("./planValidation");

const headings = [
  "## 1. Scope & Objectives",
  "## 2. Confirmed Boundaries & Implemented Controls",
  "## 3. Gaps & Questions for the Author",
  "## 4. Test Scenarios",
  "## 5. Test Data & Environment",
  "## 6. Risks & Assumptions",
  "## 7. Entry / Exit Criteria",
  "## 8. Resource Allocation",
  "## 9. Timelines, Sprint Details",
  "## HUMAN REVIEW GATE",
];

test("accepts a complete plan with a numbered scenario row", () => {
  const plan = headings.join("\n\n").replace(
    "## 4. Test Scenarios",
    "## 4. Test Scenarios\n| ID | Priority |\n|---|---|\n| TS-1 | P0 |"
  ) + "\n\nApprove, or edit, before I write test cases / automation.";
  assert.deepEqual(getPlanIssues(plan), []);
});

test("rejects a plan that skips the scenarios table", () => {
  const plan = headings.join("\n\n");
  assert.ok(getPlanIssues(plan).some((issue) => issue.includes("TS-numbered scenario")));
});

test("accepts bold or typographic-hyphen scenario IDs in table rows", () => {
  const plan = headings.join("\n\n").replace(
    "## 4. Test Scenarios",
    "## 4. Test Scenarios\n| ID | Priority |\n|---|---|\n  | **TS\u20111** | P0 |"
  ) + "\n\nApprove, or edit, before I write test cases / automation.";
  assert.deepEqual(getPlanIssues(plan), []);
});

test("rejects output truncated at the model token limit", () => {
  const plan = headings.join("\n") + "\nApprove, or edit, before I write test cases / automation.";
  assert.ok(getPlanIssues(plan, "length").some((issue) => issue.includes("token limit")));
});

test("rejects a plan missing the final human-review instruction", () => {
  const plan = headings.join("\n");
  assert.ok(getPlanIssues(plan).some((issue) => issue.includes("Human Review Gate")));
});

test("reports missing required template sections", () => {
  const plan = headings.filter((heading) => heading !== "## 8. Resource Allocation").join("\n");
  assert.ok(getPlanIssues(plan).some((issue) => issue.includes("## 8. Resource Allocation")));
});

test("extracts plain and multipart model content", () => {
  assert.equal(getPlanText({ choices: [{ message: { content: " plan " } }] }), "plan");
  assert.equal(
    getPlanText({ choices: [{ message: { content: [{ text: "part 1" }, { text: "part 2" }] } }] }),
    "part 1\npart 2"
  );
});
