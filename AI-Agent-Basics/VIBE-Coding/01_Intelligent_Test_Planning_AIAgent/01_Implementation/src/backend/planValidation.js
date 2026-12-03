function getPlanText(response) {
  const content = response.choices?.[0]?.message?.content;
  if (Array.isArray(content)) {
    return content.map((item) => item?.text || item?.content || "").filter(Boolean).join("\n");
  }
  return typeof content === "string" ? content.trim() : "";
}

function getPlanIssues(plan, finishReason) {
  const requiredHeadings = [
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
  const missingHeadings = requiredHeadings.filter((heading) => !plan.includes(heading));
  const scenarioSection = plan.match(
    /^## 4\. Test Scenarios\s*([\s\S]*?)(?=^## 5\. Test Data & Environment\s*$)/m
  );
  const hasScenarioRows =
    scenarioSection && /^\s*\|\s*(?:\*\*)?TS[-\u2010-\u2015\u2212]\d+(?:\*\*)?\s*\|/im.test(scenarioSection[1]);
  const approvalLine = "Approve, or edit, before I write test cases / automation.";
  const issues = [];

  if (missingHeadings.length) issues.push(`Missing sections: ${missingHeadings.join(", ")}.`);
  if (!hasScenarioRows) issues.push("Section 4 must contain at least one TS-numbered scenario table row.");
  if (!plan.includes(approvalLine)) issues.push("The Human Review Gate is incomplete or truncated.");
  if (finishReason === "length") issues.push("The model stopped at its output token limit.");
  return issues;
}

module.exports = { getPlanText, getPlanIssues };
