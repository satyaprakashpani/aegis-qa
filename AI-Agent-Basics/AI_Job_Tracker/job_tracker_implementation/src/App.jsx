import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  deleteJob as deleteStoredJob,
  getJobs,
  getResumes,
  saveJob,
  saveJobs,
  saveJobsAndResumes,
  saveResume,
} from "./db";
import { PRIORITIES, STATUSES } from "./constants";
import { addDaysISO, formatDate, parseDate, todayISO } from "./utils/dates";
import { jobsToCSV, parseBackup } from "./utils/importExport";
import { createInterviewCalendarEvent } from "./utils/calendar";
import { computeMatch } from "./utils/match";
import Board from "./components/Board";
import ConfirmDialog from "./components/ConfirmDialog";
import Insights from "./components/Insights";
import JobModal from "./components/JobModal";
import TableView from "./components/TableView";
import Toast from "./components/Toast";

const WEEKLY_GOAL = 10;
const PRE_INTERVIEW_STATUSES = new Set(["Wishlist", "Applied", "Follow-up"]);

const DEMO_RESUME_TEXTS = {
  "Demo QA leadership":
    "[DEMO] QA Lead with Selenium, Playwright, SQL, Agile, leadership, API testing, CI/CD.",
  "Demo SDET":
    "[DEMO] SDET with Java, Selenium, Python, SQL, API testing, and test automation.",
  "Demo QA automation": "[DEMO] QA automation with Selenium, API testing, and Java.",
  "Demo Backend engineering":
    "[DEMO] Backend engineer with Node.js, TypeScript, PostgreSQL, and Docker.",
  "Demo Full stack":
    "[DEMO] Full stack developer with React, JavaScript, and Node.js.",
  "Demo Software engineering":
    "[DEMO] Software engineer with Java, AWS, Docker, SQL, Agile, and system design.",
};

function isEditableTarget(target) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName))
  );
}

function createDemoJobs() {
  const today = todayISO();
  const examples = [
    {
      company: "Infosys",
      role: "QA Lead",
      url: "https://www.infosys.com/careers/",
      source: "LinkedIn",
      resume: "Demo QA leadership",
      status: "Interview",
      priority: "high",
      tags: ["quality", "leadership"],
      daysAgo: 12,
      salary: "₹25-30 LPA",
      location: "Bengaluru, Hybrid",
      jdText:
        "[DEMO] QA Lead with Selenium, Playwright, SQL, Agile, leadership, and API testing.",
      rounds: [
        { type: "Recruiter Screen", daysFromToday: -4, time: "10:00", outcome: "Passed" },
        { type: "Technical", daysFromToday: 1, time: "15:00", outcome: "Scheduled" },
      ],
    },
    {
      company: "Atlassian",
      role: "SDET",
      url: "https://www.atlassian.com/company/careers",
      source: "Referral",
      resume: "Demo SDET",
      status: "Interview",
      priority: "high",
      tags: ["automation", "cloud"],
      daysAgo: 9,
      salary: "$150-180K",
      location: "Remote, Global",
      jdText:
        "[DEMO] SDET role requiring Java, Selenium, AWS, Kubernetes, Python, CI/CD, SQL, and Playwright.",
      rounds: [
        { type: "Technical", daysFromToday: -3, time: "11:00", outcome: "Passed" },
        { type: "System Design", daysFromToday: 2, time: "13:30", outcome: "Scheduled" },
        { type: "Coding", daysFromToday: 3, time: "16:00", outcome: "Scheduled" },
      ],
    },
    {
      company: "Tech Mahindra",
      role: "QA Automation Engineer",
      url: "https://www.techmahindra.com/careers/",
      source: "Naukri",
      resume: "Demo QA automation",
      status: "Follow-up",
      priority: "high",
      tags: ["automation", "api-testing"],
      daysAgo: 7,
      salary: "₹25-30 LPA",
      location: "Pune, Hybrid",
      jdText:
        "[DEMO] QA automation engineer experienced in Selenium, Playwright, Cypress, API testing, SQL, Java, Python, AWS, Docker, and Kubernetes.",
      followUpOffset: -1,
    },
    {
      company: "Stripe",
      role: "Backend Engineer",
      url: "https://stripe.com/jobs/search",
      source: "Company site",
      resume: "Demo Backend engineering",
      status: "Applied",
      priority: "medium",
      tags: ["backend", "payments"],
      daysAgo: 5,
      salary: "$150-180K",
      location: "Remote, Global",
      jdText:
        "[DEMO] Backend Engineer with Node.js, TypeScript, PostgreSQL, AWS, and Docker.",
      followUpOffset: 0,
    },
    {
      company: "Zoho",
      role: "Full Stack Developer",
      url: "https://www.zoho.com/careers/",
      source: "Wellfound",
      resume: "Demo Full stack",
      status: "Wishlist",
      priority: "low",
      tags: ["full-stack", "web"],
      daysAgo: 0,
      salary: "₹25-30 LPA",
      location: "Chennai, Onsite",
      jdText:
        "[DEMO] Full stack developer with React, JavaScript, Node.js, PostgreSQL, and AWS.",
      followUpOffset: 3,
    },
    {
      company: "Thoughtworks",
      role: "Software Engineer",
      url: "https://www.thoughtworks.com/careers",
      source: "Referral",
      resume: "Demo Software engineering",
      status: "Offer",
      priority: "high",
      tags: ["software", "distributed-systems"],
      daysAgo: 15,
      salary: "₹25-30 LPA",
      location: "Hyderabad, Hybrid",
      jdText:
        "[DEMO] Software Engineer with Java, AWS, Docker, SQL, Agile, and system design.",
    },
    {
      company: "Adobe",
      role: "Software Development Engineer in Test",
      url: "https://careers.adobe.com/us/en",
      source: "Indeed",
      resume: "Demo SDET",
      status: "Rejected",
      priority: "medium",
      tags: ["automation", "quality"],
      daysAgo: 20,
      salary: "$150-180K",
      location: "Remote, Global",
    },
    {
      company: "Razorpay",
      role: "SDET",
      url: "https://razorpay.com/jobs/",
      source: "Instahyre",
      resume: "Demo SDET",
      status: "Applied",
      priority: "medium",
      tags: ["fintech", "api-testing"],
      daysAgo: 2,
      salary: "₹25-30 LPA",
      location: "Bengaluru, Hybrid",
    },
  ];

  return examples.map((example) => {
    const applied = addDaysISO(today, -example.daysAgo);
    return {
      id: `demo-${crypto.randomUUID()}`,
      company: example.company,
      role: example.role,
      url: example.url,
      source: example.source,
      resume: example.resume,
      applied,
      salary: example.salary,
      location: example.location,
      notes: "[DEMO] Example application data. Replace or delete this entry.",
      status: example.status,
      priority: example.priority,
      followUp: Number.isInteger(example.followUpOffset)
        ? addDaysISO(today, example.followUpOffset)
        : "",
      tags: example.tags,
      history: [{ status: example.status, at: new Date().toISOString() }],
      rounds: (example.rounds ?? []).map((round) => ({
        id: `demo-round-${crypto.randomUUID()}`,
        type: round.type,
        date: addDaysISO(today, round.daysFromToday),
        time: round.time,
        interviewer: "Interview panel",
        mode: "Video",
        outcome: round.outcome,
        notes: "[DEMO] Sample interview round.",
      })),
      jdText: example.jdText ?? "",
    };
  });
}

function triggerDownload(filename, contents, type) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [savedResumes, setSavedResumes] = useState([]);
  const [view, setView] = useState("Board");
  const [modal, setModal] = useState({ open: false, job: null });
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [pendingImport, setPendingImport] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem("jobpilot-theme") === "dark" ? "dark" : "light";
    } catch (error) {
      console.error("Could not read the saved theme preference.", error);
      return "light";
    }
  });
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [resumeFilter, setResumeFilter] = useState("all");
  const [sortMode, setSortMode] = useState("date-newest");
  const searchRef = useRef(null);
  const importInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  const notify = useCallback((message, options = {}) => {
    window.clearTimeout(toastTimerRef.current);
    setToast({
      message,
      type: options.type ?? "success",
      undo: Boolean(options.undo),
      undoData: options.undoData ?? null,
    });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 5000);
  }, []);

  const dismissToast = useCallback(() => {
    window.clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getJobs(), getResumes()])
      .then(([storedJobs, storedResumes]) => {
        if (active) {
          setJobs(storedJobs);
          setSavedResumes(storedResumes);
        }
      })
      .catch((error) => {
        console.error("Could not load JobPilot data.", error);
        if (active) notify("Could not load saved jobs from this browser.", { type: "error" });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      window.clearTimeout(toastTimerRef.current);
    };
  }, [notify]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("jobpilot-theme", theme);
    } catch (error) {
      console.error("Could not save the theme preference.", error);
      notify("Theme changed, but this browser could not save the preference.", {
        type: "error",
      });
    }
  }, [theme, notify]);

  useEffect(() => {
    function handleShortcuts(event) {
      if (event.key === "Escape") {
        if (modal.open) setModal({ open: false, job: null });
        else if (deleteCandidate) setDeleteCandidate(null);
        else if (pendingImport) setPendingImport(null);
        return;
      }

      if (isEditableTarget(event.target) || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        setModal({ open: true, job: null });
      } else if (event.key === "/") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleShortcuts);
    return () => window.removeEventListener("keydown", handleShortcuts);
  }, [modal.open, deleteCandidate, pendingImport]);

  const resumes = useMemo(
    () =>
      [
        ...new Set([
          ...jobs.map((job) => job.resume).filter(Boolean),
          ...savedResumes.map((resume) => resume.name),
        ]),
      ].sort(),
    [jobs, savedResumes],
  );
  const resumeTextByName = useMemo(
    () => new Map(savedResumes.map((resume) => [resume.name, resume.text])),
    [savedResumes],
  );
  const matchScores = useMemo(
    () =>
      new Map(
        jobs.map((job) => [
          job.id,
          job.jdText
            ? computeMatch(job.jdText, resumeTextByName.get(job.resume) ?? "").score
            : null,
        ]),
      ),
    [jobs, resumeTextByName],
  );
  const sources = useMemo(
    () => [...new Set(jobs.map((job) => job.source).filter(Boolean))].sort(),
    [jobs],
  );
  const hasDemoJobs = jobs.some((job) => job.notes?.startsWith("[DEMO]"));

  const visibleJobs = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    const filtered = jobs.filter((job) => {
      const matchesSearch =
        !normalizedSearch ||
        [job.company, job.role, job.resume, ...(job.tags ?? [])]
          .filter(Boolean)
          .some((value) => value.toLocaleLowerCase().includes(normalizedSearch));
      return (
        matchesSearch &&
        (priorityFilter === "all" || job.priority === priorityFilter) &&
        (sourceFilter === "all" || job.source === sourceFilter) &&
        (resumeFilter === "all" || job.resume === resumeFilter)
      );
    });

    const priorityRank = { high: 0, medium: 1, low: 2 };
    return filtered.sort((left, right) => {
      if (sortMode === "priority") {
        return priorityRank[left.priority] - priorityRank[right.priority];
      }
      if (sortMode === "best-match") {
        return (matchScores.get(right.id) ?? -1) - (matchScores.get(left.id) ?? -1);
      }
      const leftDate = parseDate(left.applied) ?? "";
      const rightDate = parseDate(right.applied) ?? "";
      return sortMode === "date-oldest"
        ? leftDate.localeCompare(rightDate)
        : rightDate.localeCompare(leftDate);
    });
  }, [jobs, search, priorityFilter, sourceFilter, resumeFilter, sortMode, matchScores]);

  async function saveApplication(job) {
    try {
      const previous = jobs.find((item) => item.id === job.id);
      const history = previous?.history ?? job.history ?? [];
      const addedFirstRound = (previous?.rounds?.length ?? 0) === 0 && job.rounds.length > 0;
      const shouldMoveToInterview =
        addedFirstRound &&
        PRE_INTERVIEW_STATUSES.has(previous?.status ?? job.status);
      const status = shouldMoveToInterview ? "Interview" : job.status;
      const timestamp = new Date().toISOString();
      const nextHistory = previous
        ? previous.status !== status
          ? [...history, { status, at: timestamp }]
          : history
        : [
            ...history,
            { status: job.status, at: timestamp },
            ...(status !== job.status ? [{ status, at: timestamp }] : []),
          ];
      const saved = { ...job, status, history: nextHistory };
      await saveJob(saved);
      setJobs((current) =>
        previous
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [...current, saved],
      );
      setModal({ open: false, job: null });
      notify(
        shouldMoveToInterview
          ? "First interview round added; job moved to Interview."
          : previous
            ? "Job application updated."
            : "Job application added.",
      );
    } catch (error) {
      console.error("Could not save the job application.", error);
      notify("Could not save this job. Your saved data was not changed.", { type: "error" });
    }
  }

  async function saveResumeText(resume) {
    try {
      await saveResume(resume);
      setSavedResumes((current) => [
        ...current.filter((item) => item.name !== resume.name),
        resume,
      ]);
      notify(`Saved resume text for ${resume.name}.`);
      return true;
    } catch (error) {
      console.error("Could not save resume text.", error);
      notify("Could not save resume text.", { type: "error" });
      return false;
    }
  }

  async function moveJob(id, status) {
    const previous = jobs.find((job) => job.id === id);
    if (!previous || previous.status === status) return;
    const moved = {
      ...previous,
      status,
      history: [...(previous.history ?? []), { status, at: new Date().toISOString() }],
    };
    try {
      await saveJob(moved);
      setJobs((current) => current.map((job) => (job.id === id ? moved : job)));
      notify(`Moved ${moved.company} to ${status}.`);
    } catch (error) {
      console.error("Could not move the job application.", error);
      notify("Could not move this job. Its saved status is unchanged.", { type: "error" });
    }
  }

  async function confirmDelete() {
    const candidate = deleteCandidate;
    if (!candidate) return;
    try {
      await deleteStoredJob(candidate.id);
      setJobs((current) => current.filter((job) => job.id !== candidate.id));
      setDeleteCandidate(null);
      notify(`${candidate.company} deleted.`, {
        undo: true,
        undoData: { type: "delete", job: candidate },
      });
    } catch (error) {
      console.error("Could not delete the job application.", error);
      notify("Could not delete this job.", { type: "error" });
    }
  }

  async function handleUndo() {
    const undoData = toast?.undoData;
    if (!undoData) return;
    try {
      if (undoData.type === "delete") {
        await saveJob(undoData.job);
        setJobs((current) => [...current, undoData.job]);
        dismissToast();
        notify("Deleted job restored.");
        return;
      }

      if (undoData.type === "import") {
        for (const id of undoData.addedIds) await deleteStoredJob(id);
        await saveJobs(undoData.previousJobs);
        const previousById = new Map(undoData.previousJobs.map((job) => [job.id, job]));
        setJobs((current) => {
          const restored = current
            .filter((job) => !undoData.addedIds.includes(job.id))
            .map((job) => previousById.get(job.id) ?? job);
          const restoredIds = new Set(restored.map((job) => job.id));
          for (const job of undoData.previousJobs) {
            if (!restoredIds.has(job.id)) restored.push(job);
          }
          return restored;
        });
        dismissToast();
        notify("Import undone. Updated jobs were restored and added jobs were removed.");
      }
    } catch (error) {
      console.error("Could not undo the action.", error);
      notify("Undo could not be completed. Your current saved data was kept.", {
        type: "error",
      });
    }
  }

  async function addDemoData() {
    const demos = createDemoJobs();
    const demoResumes = Object.entries(DEMO_RESUME_TEXTS)
      .filter(([name]) => !String(resumeTextByName.get(name) ?? "").trim())
      .map(([name, text]) => ({ name, text }));
    try {
      await saveJobsAndResumes(demos, demoResumes);
      setJobs((current) => [...current, ...demos]);
      setSavedResumes((current) => {
        const demoResumesByName = new Map(
          demoResumes.map((resume) => [resume.name, resume]),
        );
        const existingNames = new Set(current.map((resume) => resume.name));
        return [
          ...current.map((resume) => demoResumesByName.get(resume.name) ?? resume),
          ...demoResumes.filter((resume) => !existingNames.has(resume.name)),
        ];
      });
      notify("Added 8 demo applications. Each is labelled [DEMO] in its notes.");
    } catch (error) {
      console.error("Could not add demo applications.", error);
      notify("Could not add demo data.", { type: "error" });
    }
  }

  function exportRoundCalendar(job, round) {
    try {
      const contents = createInterviewCalendarEvent(job, round);
      const company = job.company.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      triggerDownload(
        `${company}-${round.date}-${round.time.replace(":", "")}.ics`,
        contents,
        "text/calendar;charset=utf-8",
      );
      notify(`${round.type} calendar event exported.`);
    } catch (error) {
      console.error("Could not export the interview calendar event.", error);
      notify("Could not export the interview calendar event.", { type: "error" });
    }
  }

  function exportJSON() {
    try {
      triggerDownload(
        "jobpilot-backup.json",
        JSON.stringify({ version: 1, jobs }, null, 2),
        "application/json",
      );
      notify("JSON backup exported.");
    } catch (error) {
      console.error("Could not export the JSON backup.", error);
      notify("Could not export the JSON backup.", { type: "error" });
    }
  }

  function exportCSV() {
    try {
      triggerDownload(
        "jobpilot-applications.csv",
        jobsToCSV(jobs, formatDate),
        "text/csv;charset=utf-8",
      );
      notify("CSV file exported.");
    } catch (error) {
      console.error("Could not export the CSV file.", error);
      notify("Could not export the CSV file.", { type: "error" });
    }
  }

  async function selectImportFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const importedJobs = parseBackup(await file.text());
      const existingIds = new Set(jobs.map((job) => job.id));
      const addedCount = importedJobs.filter((job) => !existingIds.has(job.id)).length;
      setPendingImport({
        jobs: importedJobs,
        addedCount,
        updatedCount: importedJobs.length - addedCount,
      });
    } catch (error) {
      console.warn("Could not validate the imported backup.", error);
      notify(`Import failed: ${error.message}`, { type: "error" });
    }
  }

  async function confirmImport() {
    if (!pendingImport) return;
    const previousJobs = jobs;
    const existingIds = new Set(previousJobs.map((job) => job.id));
    const addedIds = pendingImport.jobs
      .filter((job) => !existingIds.has(job.id))
      .map((job) => job.id);
    const mergedById = new Map(previousJobs.map((job) => [job.id, job]));
    for (const job of pendingImport.jobs) mergedById.set(job.id, job);
    const merged = [...mergedById.values()];

    try {
      await saveJobs(pendingImport.jobs);
      setJobs(merged);
      setPendingImport(null);
      notify(
        `Import complete: ${addedIds.length} added, ${pendingImport.updatedCount} updated.`,
        {
          undo: true,
          undoData: {
            type: "import",
            addedIds,
            previousJobs: previousJobs.filter((job) =>
              pendingImport.jobs.some((imported) => imported.id === job.id),
            ),
          },
        },
      );
    } catch (error) {
      console.error("Could not import the backup.", error);
      notify("Import failed while saving. Existing jobs were kept.", { type: "error" });
    }
  }

  function clearFilters() {
    setSearch("");
    setPriorityFilter("all");
    setSourceFilter("all");
    setResumeFilter("all");
  }

  const activeFilters =
    search || priorityFilter !== "all" || sourceFilter !== "all" || resumeFilter !== "all";

  return (
    <div className="app-shell" data-theme={theme}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="JobPilot home" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" focusable="false">
              <path d="M7 6.5h11.8L25 12v13.5H7z" />
              <path d="M18.5 6.5V12H25M11 17h10M11 21h7" />
            </svg>
          </span>
          <span>jobpilot</span>
        </a>
        <div className="topbar-actions">
          <span className="privacy-note"><span className="privacy-dot" />Stored on this device</span>
          <button
            className="icon-button theme-toggle"
            onClick={() => setTheme((current) => (current === "light" ? "dark" : "light"))}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            <span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span>
          </button>
        </div>
      </header>

      <main className="main-content">
        <section className="action-toolbar" aria-label="Job search actions">
          <div className="toolbar-summary">
            {jobs.length === 0 && (
              <span className="compact-greeting">Ready for your next opportunity?</span>
            )}
            <div className="welcome-summary">
              <span className="summary-number">{jobs.length}</span>
              <span>{jobs.length === 1 ? "application" : "applications"} tracked</span>
            </div>
          </div>
          <div className="primary-actions">
            <button
              className="button button-primary add-job-button"
              onClick={() => setModal({ open: true, job: null })}
            >
              <span aria-hidden="true">＋</span> Add a job
            </button>
            <button
              className="button button-secondary"
              onClick={addDemoData}
              disabled={hasDemoJobs}
              title={hasDemoJobs ? "Demo jobs are already loaded" : "Adds eight clearly labelled examples"}
            >
              Load demo data
            </button>
            <div className="menu-wrap">
              <details className="action-menu">
                <summary className="button button-secondary">Import / Export <span aria-hidden="true">⌄</span></summary>
                <div className="action-menu-items">
                  <button onClick={() => importInputRef.current?.click()}>Import JSON backup</button>
                  <button onClick={exportJSON}>Export JSON backup</button>
                  <button onClick={exportCSV}>Export CSV</button>
                </div>
              </details>
              <input
                ref={importInputRef}
                className="visually-hidden"
                type="file"
                accept="application/json,.json"
                onChange={selectImportFile}
                aria-label="Choose a JobPilot JSON backup"
              />
            </div>
          </div>
          <span className="shortcut-hint"><kbd>N</kbd> new job <kbd>/</kbd> search</span>
        </section>

        <section className="workspace">
          <div className="workspace-heading">
            <nav className="view-tabs" aria-label="Application views">
              {["Board", "Table", "Insights"].map((item) => (
                <button
                  key={item}
                  className={`view-tab${view === item ? " active" : ""}`}
                  onClick={() => setView(item)}
                  aria-current={view === item ? "page" : undefined}
                >
                  {item === "Board" && <span aria-hidden="true">▦</span>}
                  {item === "Table" && <span aria-hidden="true">☷</span>}
                  {item === "Insights" && <span aria-hidden="true">◒</span>}
                  {item}
                </button>
              ))}
            </nav>

            {view !== "Insights" && (
              <div className="filters" aria-label="Search and filters">
                <label className="search-control">
                  <span className="search-icon" aria-hidden="true">⌕</span>
                  <span className="visually-hidden">Search applications</span>
                  <input
                    ref={searchRef}
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search company, role, tag, resume..."
                    type="search"
                  />
                </label>
                <label className="filter-control">
                  <span className="visually-hidden">Filter by priority</span>
                  <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
                    <option value="all">All priorities</option>
                    {PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority[0].toUpperCase() + priority.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="filter-control">
                  <span className="visually-hidden">Filter by source</span>
                  <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
                    <option value="all">All sources</option>
                    {sources.map((source) => <option key={source}>{source}</option>)}
                  </select>
                </label>
                <label className="filter-control">
                  <span className="visually-hidden">Filter by resume</span>
                  <select value={resumeFilter} onChange={(event) => setResumeFilter(event.target.value)}>
                    <option value="all">All resumes</option>
                    {resumes.map((resume) => <option key={resume}>{resume}</option>)}
                  </select>
                </label>
                <label className="filter-control sort-control">
                  <span className="visually-hidden">Sort applications</span>
                  <select value={sortMode} onChange={(event) => setSortMode(event.target.value)}>
                    <option value="date-newest">Newest first</option>
                    <option value="date-oldest">Oldest first</option>
                    <option value="priority">Priority</option>
                    <option value="best-match">Best match</option>
                  </select>
                </label>
              </div>
            )}
          </div>

          {loading ? (
            <div className="loading-state" role="status">Loading your saved applications…</div>
          ) : view === "Insights" ? (
            <Insights jobs={jobs} />
          ) : jobs.length === 0 ? (
            <div className="empty-state main-empty">
              <span className="empty-illustration" aria-hidden="true">✦</span>
              <p className="eyebrow">A FRESH START</p>
              <h2>Your next opportunity starts here.</h2>
              <p>Add your first application or load clearly labelled demo data to explore JobPilot.</p>
              <div className="empty-actions">
                <button
                  className="button button-primary"
                  onClick={() => setModal({ open: true, job: null })}
                >
                  Add your first job
                </button>
                <button className="button button-secondary" onClick={addDemoData}>
                  Load demo data
                </button>
              </div>
            </div>
          ) : visibleJobs.length === 0 ? (
            <div className="empty-state filtered-empty">
              <span className="empty-illustration" aria-hidden="true">⌕</span>
              <h2>No matching applications</h2>
              <p>Try a different search or clear the selected filters.</p>
              {activeFilters && (
                <button className="button button-secondary" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>
          ) : view === "Board" ? (
            <Board
              jobs={visibleJobs}
              matchScores={matchScores}
              onMove={moveJob}
              onEdit={(job) => setModal({ open: true, job })}
              onDelete={setDeleteCandidate}
            />
          ) : (
            <TableView
              jobs={visibleJobs}
              matchScores={matchScores}
              sortMode={sortMode}
              onEdit={(job) => setModal({ open: true, job })}
              onDelete={setDeleteCandidate}
            />
          )}
        </section>

        <footer className="app-footer">
          <span>Made for your next chapter.</span>
          <span>{STATUSES.length} stages <span aria-hidden="true">·</span> Weekly goal {WEEKLY_GOAL}</span>
        </footer>
      </main>

      {modal.open && (
        <JobModal
          job={modal.job}
          resumes={resumes}
          savedResumes={savedResumes}
          onClose={() => setModal({ open: false, job: null })}
          onSave={saveApplication}
          onSaveResume={saveResumeText}
          onDownloadRound={exportRoundCalendar}
        />
      )}

      {deleteCandidate && (
        <ConfirmDialog
          title="Delete this application?"
          message={`“${deleteCandidate.company} — ${deleteCandidate.role}” will be removed. You can undo this for 5 seconds.`}
          onCancel={() => setDeleteCandidate(null)}
          onConfirm={confirmDelete}
        />
      )}

      {pendingImport && (
        <ConfirmDialog
          title="Import this backup?"
          message={`This backup will add ${pendingImport.addedCount} ${pendingImport.addedCount === 1 ? "job" : "jobs"} and update ${pendingImport.updatedCount} existing ${pendingImport.updatedCount === 1 ? "job" : "jobs"} by ID. Jobs not included in the file will be kept.`}
          confirmLabel="Import jobs"
          variant="primary"
          onCancel={() => setPendingImport(null)}
          onConfirm={confirmImport}
        />
      )}

      <Toast toast={toast} onDismiss={dismissToast} onUndo={handleUndo} />
    </div>
  );
}
