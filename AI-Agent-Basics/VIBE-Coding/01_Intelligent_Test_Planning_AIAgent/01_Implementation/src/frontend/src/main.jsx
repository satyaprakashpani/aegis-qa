import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./styles.css";

function App() {
  const [page, setPage] = useState("main");
  const [issueId, setIssueId] = useState("");
  const [plan, setPlan] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({ jiraConfigured: false, groqConfigured: false });

  useEffect(() => {
    fetch("/api/config/status").then((r) => r.json()).then(setConfig).catch(() => {});
  }, []);

  async function generate(event) {
    event.preventDefault();
    if (!issueId.trim() || loading) return;
    setLoading(true);
    setStatus("");
    setPlan("");
    try {
      const response = await fetch("/api/test-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate test plan.");
      setPlan(data.plan);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function testConnection(endpoint) {
    setStatus("Testing...");
    try {
      const response = await fetch(endpoint, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Connection test failed.");
      setStatus(data.message);
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <main className="shell">
      <nav className="nav">
        <button className={page === "main" ? "active" : ""} onClick={() => setPage("main")}>Main</button>
        <button className={page === "settings" ? "active" : ""} onClick={() => setPage("settings")}>Settings</button>
      </nav>

      {page === "main" ? (
        <section className="card main-card">
          <form className="issue-form" onSubmit={generate}>
            <input
              id="issue"
              aria-label="Jira issue ID"
              value={issueId}
              onChange={(event) => setIssueId(event.target.value)}
              placeholder="Enter Jira issue ID (e.g., AL-1)"
              disabled={loading}
            />
            <button className="submit" type="submit" disabled={loading || !issueId.trim()}>
              {loading ? "Generating..." : "Generate Test Plan"}
            </button>
          </form>
          <div className={`result${plan ? " has-plan" : ""}`} aria-live="polite">
            {loading ? "Generating test plan..." : plan ? (
              <article className="plan-markdown">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{plan}</ReactMarkdown>
              </article>
            ) : (
              <span>Reply with Test Plan</span>
            )}
          </div>
          {status && <p className="error">{status}</p>}
        </section>
      ) : (
        <section className="card settings-card">
          <h1>Settings</h1>
          <div className="setting-box">
            <h2>JIRA Connection</h2>
            <p>Token, Email, URL</p>
            <p className={config.jiraConfigured ? "configured" : "missing"}>
              {config.jiraConfigured ? "Configured" : "Not configured"}
            </p>
            <button onClick={() => testConnection("/api/jira/test")}>Test Connection</button>
          </div>
          <div className="setting-box">
            <h2>LLM Configuration</h2>
            <p>Groq.com (API Key)</p>
            <p className={config.groqConfigured ? "configured" : "missing"}>
              {config.groqConfigured ? "Configured" : "Not configured"}
            </p>
            <button onClick={() => testConnection("/api/llm/test")}>Test Local LLM or Test Groq.com</button>
          </div>
          {status && <p className="status">{status}</p>}
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
