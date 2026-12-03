const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { getPlanIssues, getPlanText } = require("./backend/planValidation");

if (!process.env.VERCEL) {
  dotenv.config({
    path: path.resolve(__dirname, "../../../../../.env"),
    override: true,
  });
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const projectTemplatePath = path.resolve(__dirname, "../../01_Plan/Test_Plan_Template.md");
const bundledTemplatePath = path.resolve(__dirname, "backend/Test_Plan_Template.md");
const TEMPLATE_PATH = fs.existsSync(projectTemplatePath)
  ? projectTemplatePath
  : bundledTemplatePath;

function jiraConfig() {
  return {
    baseUrl: process.env.JIRA_BASE_URL?.trim(),
    email: process.env.JIRA_EMAIL?.trim(),
    token: process.env.JIRA_TOKEN?.trim(),
  };
}

function groqConfig() {
  return {
    apiKey: process.env.GROQ_API_KEY?.trim(),
  };
}

function validateIssueId(issueId) {
  return /^[A-Z][A-Z0-9]*-[1-9][0-9]*$/i.test(issueId?.trim() || "");
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!response.ok) {
    const message =
      data?.errorMessages?.join("; ") ||
      data?.error?.message ||
      data?.message ||
      `Request failed with HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function getJiraIssue(issueId) {
  const { baseUrl, email, token } = jiraConfig();
  if (!baseUrl || !email || !token) {
    const error = new Error("Jira configuration is incomplete.");
    error.status = 400;
    throw error;
  }

  const fields =
    "summary,description,issuetype,status,priority,labels,components,fixVersions,customfield_10010";
  const url = `${baseUrl.replace(/\/$/, "")}/rest/api/3/issue/${encodeURIComponent(
    issueId
  )}?fields=${encodeURIComponent(fields)}`;
  const auth = Buffer.from(`${email}:${token}`).toString("base64");
  return fetchJson(url, {
    headers: {
      Accept: "application/json",
      Authorization: `Basic ${auth}`,
    },
  });
}

function extractText(value) {
  if (typeof value === "string") return value;
  if (!value) return "";
  if (Array.isArray(value)) return value.map(extractText).filter(Boolean).join("\n");
  if (typeof value === "object") {
    if (value.text) return value.text;
    if (value.content) return extractText(value.content);
  }
  return "";
}

async function generatePlan(apiKey, systemPrompt, userPrompt) {
  async function complete(prompt) {
    return fetchJson("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: 0,
        max_completion_tokens: 8192,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
      }),
    });
  }

  let response = await complete(userPrompt);
  let plan = getPlanText(response);
  let issues = getPlanIssues(plan, response.choices?.[0]?.finish_reason);
  if (issues.length) {
    const correction =
      `${userPrompt}\n\n` +
      "The previous response was incomplete. Regenerate the full test plan, preserving every exact " +
      "template heading and its order. Section 4 must include the complete scenario table with at least " +
      "one row formatted with a plain ASCII ID like `| TS-1 |`, immediately before Section 5. Do not omit sections. " +
      "Finish the Human Review Gate with the exact approval line: `Approve, or edit, before I write test cases / automation.` " +
      `Structural issues to correct: ${issues.join(" ")}`;
    response = await complete(correction);
    plan = getPlanText(response);
    issues = getPlanIssues(plan, response.choices?.[0]?.finish_reason);
  }

  if (issues.length) {
    throw new Error(`The generated test plan is incomplete after retry. ${issues.join(" ")}`);
  }
  return plan;
}

app.get("/api/config/status", (_req, res) => {
  const jira = jiraConfig();
  const groq = groqConfig();
  res.json({
    jiraConfigured: Boolean(jira.baseUrl && jira.email && jira.token),
    groqConfigured: Boolean(groq.apiKey),
  });
});

app.post("/api/jira/test", async (_req, res) => {
  try {
    const { baseUrl, email, token } = jiraConfig();
    if (!baseUrl || !email || !token) {
      return res.status(400).json({ error: "Jira configuration is incomplete." });
    }
    const auth = Buffer.from(`${email}:${token}`).toString("base64");
    await fetchJson(`${baseUrl.replace(/\/$/, "")}/rest/api/3/myself`, {
      headers: { Accept: "application/json", Authorization: `Basic ${auth}` },
    });
    res.json({ ok: true, message: "Jira connection successful." });
  } catch (error) {
    res.status(error.status === 401 || error.status === 403 ? error.status : 502).json({
      error: error.message,
    });
  }
});

app.post("/api/llm/test", async (_req, res) => {
  const { apiKey } = groqConfig();
  if (!apiKey) return res.status(400).json({ error: "Groq API configuration is incomplete." });
  try {
    const result = await fetchJson("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    res.json({ ok: true, message: "Groq connection successful.", models: result.data?.length || 0 });
  } catch (error) {
    res.status(error.status || 502).json({ error: error.message });
  }
});

app.post("/api/test-plan", async (req, res) => {
  const rawIssueId = req.body?.issueId;
  if (typeof rawIssueId !== "string") {
    return res.status(400).json({ error: "Enter a Jira issue ID, such as AL-1." });
  }
  const issueId = rawIssueId.trim();
  if (!validateIssueId(issueId)) {
    return res.status(400).json({ error: "Enter a valid Jira issue ID, such as AL-1." });
  }

  try {
    const issue = await getJiraIssue(issueId);
    const { apiKey } = groqConfig();
    if (!apiKey) return res.status(400).json({ error: "Groq API configuration is incomplete." });

    const template = fs.readFileSync(TEMPLATE_PATH, "utf8");
    const source = {
      key: issue.key,
      summary: issue.fields?.summary || "",
      description: extractText(issue.fields?.description),
      issueType: issue.fields?.issuetype?.name || "",
      status: issue.fields?.status?.name || "",
      priority: issue.fields?.priority?.name || "",
      labels: issue.fields?.labels || [],
      components: (issue.fields?.components || []).map((item) => item.name),
      fixVersions: (issue.fields?.fixVersions || []).map((item) => item.name),
      acceptanceCriteria: extractText(issue.fields?.customfield_10010),
    };

    const systemPrompt =
      "You are a senior QA test-plan architect. Generate a test plan only from the supplied Jira source data and planning template. " +
      'Every factual claim must trace to the source data. Use exactly "Insufficient information to determine." for missing facts. ' +
      'Label inferred details exactly "Inference (low confidence)". Separate confirmed requirements from proposed testing activities. ' +
      "Keep every template section, its exact heading, order, and table structure. " +
      "Section 4 is mandatory: fill its scenario table with TS-numbered test scenarios mapped to source acceptance criteria or identified gaps. " +
      "Use plain scenario IDs in the first table cell, such as | TS-1 |. Put the table between Sections 4 and 5. " +
      "Never leave Section 4 empty or skip directly to Section 5.";
    const userPrompt =
      `Template:\n${template}\n\nJira source data:\n${JSON.stringify(source, null, 2)}\n\n` +
      "Generate the test plan now. Preserve the template structure exactly; do not add template sections.";

    const plan = await generatePlan(apiKey, systemPrompt, userPrompt);
    res.json({ issue: source, plan });
  } catch (error) {
    res.status(error.status || 502).json({
      error: error.message,
      issueId,
    });
  }
});

if (!process.env.VERCEL) {
  const publicPath = path.resolve(__dirname, "../public");
  if (fs.existsSync(publicPath)) {
    app.use(express.static(publicPath));
    app.get("*", (_req, res) => res.sendFile(path.join(publicPath, "index.html")));
  }

  const port = Number(process.env.PORT || 3001);
  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

module.exports = app;
