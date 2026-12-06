import { useEffect, useRef, useState } from "react";
import {
  PRIORITIES,
  ROUND_MODES,
  ROUND_OUTCOMES,
  ROUND_TYPES,
  STATUSES,
} from "../constants";
import { formatDate, parseDate, todayISO } from "../utils/dates";
import { detectSource, SOURCE_OPTIONS } from "../utils/source";
import { extractJobDetails } from "../utils/jdDetails";
import { computeMatch } from "../utils/match";

function makeForm(job) {
  return {
    company: job?.company ?? "",
    role: job?.role ?? "",
    url: job?.url ?? "",
    source: job?.source ?? "Other",
    resume: job?.resume ?? "",
    applied: formatDate(job?.applied ?? todayISO()),
    salary: job?.salary ?? "",
    location: job?.location ?? "",
    notes: job?.notes ?? "",
    status: job?.status ?? "Wishlist",
    priority: job?.priority ?? "medium",
    followUp: formatDate(job?.followUp ?? ""),
    tags: job?.tags?.join(", ") ?? "",
  };
}

export default function JobModal({
  job,
  resumes,
  savedResumes,
  onClose,
  onSave,
  onSaveResume,
  onDownloadRound,
}) {
  const [form, setForm] = useState(() => makeForm(job));
  const [jdText, setJdText] = useState(() => job?.jdText ?? "");
  const [resumeText, setResumeText] = useState(
    () => savedResumes.find((resume) => resume.name === job?.resume)?.text ?? "",
  );
  const [errors, setErrors] = useState({});
  const [pasteError, setPasteError] = useState("");
  const [resumeSaveError, setResumeSaveError] = useState("");
  const [activeTab, setActiveTab] = useState("details");
  const [rounds, setRounds] = useState(() =>
    (job?.rounds ?? []).map((round) => ({ ...round, date: formatDate(round.date) })),
  );
  const [roundErrors, setRoundErrors] = useState({});
  const match = computeMatch(jdText, resumeText);
  const dialogRef = useRef(null);
  const appliedPickerRef = useRef(null);
  const followUpPickerRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const firstField = dialog?.querySelector("input, select, textarea, button");
    firstField?.focus();

    function keepFocusInside(event) {
      if (event.key !== "Tab" || !dialog) return;
      const controls = Array.from(
        dialog.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
        ),
      ).filter((control) => control.offsetParent !== null);
      if (controls.length === 0) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    dialog?.addEventListener("keydown", keepFocusInside);
    return () => dialog?.removeEventListener("keydown", keepFocusInside);
  }, []);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateResumeName(value) {
    update("resume", value);
    setResumeText(savedResumes.find((resume) => resume.name === value)?.text ?? "");
  }

  async function pasteJobDescription() {
    try {
      if (!navigator.clipboard?.readText) {
        throw new Error("Clipboard access is unavailable in this browser.");
      }
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        throw new Error("The clipboard does not contain any text.");
      }
      setJdText(text);
      const details = extractJobDetails(text);
      setForm((current) => ({
        ...current,
        salary: details.salary || current.salary,
        location: details.location || current.location,
      }));
      setPasteError("");
      setActiveTab("match");
    } catch (error) {
      console.error("Could not paste the job description.", error);
      setPasteError(error.message || "Could not read the clipboard.");
    }
  }

  async function saveResume() {
    const name = form.resume.trim();
    if (!name) {
      setResumeSaveError("Enter a resume name in Details before saving its text.");
      return;
    }
    const saved = await onSaveResume({ name, text: resumeText });
    setResumeSaveError(saved ? "" : "Resume text could not be saved.");
  }

  function updateDate(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({
      ...current,
      [field]:
        value.length >= 10 && !parseDate(value)
          ? "Enter a valid date in dd/mm/yyyy format."
          : undefined,
    }));
  }

  function updateUrl(value) {
    const detected = detectSource(value);
    setForm((current) => ({
      ...current,
      url: value,
      ...(detected ? { source: detected } : {}),
    }));
    setErrors((current) => ({ ...current, url: undefined }));
  }

  function addRound() {
    setRounds((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        type: "Technical",
        date: "",
        time: "",
        interviewer: "",
        mode: "Video",
        outcome: "Scheduled",
        notes: "",
      },
    ]);
  }

  function updateRound(id, field, value) {
    setRounds((current) =>
      current.map((round) => (round.id === id ? { ...round, [field]: value } : round)),
    );
    setRoundErrors((current) => ({
      ...current,
      [id]: { ...(current[id] ?? {}), [field]: undefined },
    }));
  }

  function removeRound(id) {
    setRounds((current) => current.filter((round) => round.id !== id));
    setRoundErrors((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  function moveRound(id, direction) {
    setRounds((current) => {
      const index = current.findIndex((round) => round.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  }

  function validateRounds() {
    const nextErrors = {};
    for (const round of rounds) {
      const roundError = {};
      if (!ROUND_TYPES.includes(round.type)) {
        roundError.type = "Choose a round type.";
      }
      if (!parseDate(round.date)) {
        roundError.date = "Enter a valid date in dd/mm/yyyy format.";
      }
      if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(round.time)) {
        roundError.time = "Enter a valid time in 24-hour format.";
      }
      if (!ROUND_MODES.includes(round.mode)) {
        roundError.mode = "Choose an interview mode.";
      }
      if (!ROUND_OUTCOMES.includes(round.outcome)) {
        roundError.outcome = "Choose an outcome.";
      }
      if (Object.keys(roundError).length) nextErrors[round.id] = roundError;
    }
    setRoundErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function roundFieldError(round, field) {
    const error = roundErrors[round.id]?.[field];
    return error ? (
      <span className="field-error" id={`round-${round.id}-${field}-error`}>
        {error}
      </span>
    ) : null;
  }

  function chooseDate(ref) {
    const picker = ref.current;
    if (!picker) return;
    if (typeof picker.showPicker === "function") picker.showPicker();
    else {
      picker.focus();
      picker.click();
    }
  }

  function validate() {
    const nextErrors = {};
    if (!form.company.trim()) nextErrors.company = "Enter a company name.";
    if (!form.role.trim()) nextErrors.role = "Enter a role.";

    if (form.url.trim()) {
      try {
        const parsed = new URL(form.url.trim());
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
      } catch {
        nextErrors.url = "Enter a valid URL beginning with http:// or https://.";
      }
    }

    if (form.applied && !parseDate(form.applied)) {
      nextErrors.applied = "Enter a valid date in dd/mm/yyyy format.";
    }
    if (form.followUp && !parseDate(form.followUp)) {
      nextErrors.followUp = "Enter a valid date in dd/mm/yyyy format.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function submit(event) {
    event.preventDefault();
    if (!validate()) {
      setActiveTab("details");
      return;
    }
    if (!validateRounds()) {
      setActiveTab("rounds");
      return;
    }

    onSave({
      ...(job ?? {}),
      id: job?.id ?? crypto.randomUUID(),
      company: form.company.trim(),
      role: form.role.trim(),
      url: form.url.trim(),
      source: form.source,
      resume: form.resume.trim(),
      applied: form.applied ? parseDate(form.applied) : "",
      salary: form.salary.trim(),
      location: form.location.trim(),
      notes: form.notes.trim(),
      status: form.status,
      priority: form.priority,
      followUp: form.followUp ? parseDate(form.followUp) : "",
      tags: [...new Set(form.tags.split(",").map((tag) => tag.trim()).filter(Boolean))],
      history: job?.history ?? [],
      rounds: rounds.map((round) => ({ ...round, date: parseDate(round.date) })),
      jdText,
    });
  }

  function fieldError(field) {
    return errors[field] ? (
      <span className="field-error" id={`${field}-error`}>
        {errors[field]}
      </span>
    ) : null;
  }

  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <section
        ref={dialogRef}
        className="job-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="dialog-header">
          <div>
            <p className="eyebrow">{job ? "APPLICATION DETAILS" : "NEW OPPORTUNITY"}</p>
            <h2 id="job-dialog-title">{job ? "Edit job" : "Add a job"}</h2>
          </div>
          <button
            className="icon-button dialog-close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ×
          </button>
        </header>

        <form className="job-form" onSubmit={submit} noValidate>
          <div className="job-form-tabs" role="tablist" aria-label="Job sections">
            <button
              type="button"
              id="details-tab"
              role="tab"
              aria-selected={activeTab === "details"}
              aria-controls="details-panel"
              className={`job-form-tab${activeTab === "details" ? " active" : ""}`}
              onClick={() => setActiveTab("details")}
            >
              Details
            </button>
            <button
              type="button"
              id="rounds-tab"
              role="tab"
              aria-selected={activeTab === "rounds"}
              aria-controls="rounds-panel"
              className={`job-form-tab${activeTab === "rounds" ? " active" : ""}`}
              onClick={() => setActiveTab("rounds")}
            >
              Interview rounds
            </button>
            <button
              type="button"
              id="match-tab"
              role="tab"
              aria-selected={activeTab === "match"}
              aria-controls="match-panel"
              className={`job-form-tab${activeTab === "match" ? " active" : ""}`}
              onClick={() => setActiveTab("match")}
            >
              Match
            </button>
          </div>

          <div
            id="details-panel"
            role="tabpanel"
            aria-labelledby="details-tab"
            hidden={activeTab !== "details"}
          >
          {!job && (
            <div className="paste-jd-action">
              <button
                type="button"
                className="button button-secondary"
                onClick={pasteJobDescription}
              >
                Paste JD
              </button>
              <span>Paste a job description from your clipboard to fill its text and detect salary or location.</span>
              {pasteError && <span className="field-error" role="alert">{pasteError}</span>}
            </div>
          )}
          <div className="form-grid">
            <label className="form-field">
              <span>Company <span className="required-mark">*</span></span>
              <input
                autoComplete="organization"
                value={form.company}
                onChange={(event) => update("company", event.target.value)}
                aria-invalid={Boolean(errors.company)}
                aria-describedby={errors.company ? "company-error" : undefined}
              />
              {fieldError("company")}
            </label>

            <label className="form-field">
              <span>Role <span className="required-mark">*</span></span>
              <input
                value={form.role}
                onChange={(event) => update("role", event.target.value)}
                aria-invalid={Boolean(errors.role)}
                aria-describedby={errors.role ? "role-error" : undefined}
              />
              {fieldError("role")}
            </label>

            <label className="form-field form-field-wide">
              <span>Job URL</span>
              <span className="input-with-action">
                <input
                  type="text"
                  inputMode="url"
                  placeholder="Paste a LinkedIn, Naukri, Indeed or company career link"
                  value={form.url}
                  onChange={(event) => updateUrl(event.target.value)}
                  aria-invalid={Boolean(errors.url)}
                  aria-describedby={errors.url ? "url-error" : undefined}
                />
                {/^https?:\/\//i.test(form.url) && (
                  <a
                    className="icon-button inline-link"
                    href={form.url}
                    target="_blank"
                    rel="noopener"
                    aria-label="Open job URL in a new tab"
                    title="Open URL"
                  >
                    ↗
                  </a>
                )}
              </span>
              {fieldError("url")}
            </label>

            <label className="form-field">
              <span>Source</span>
              <select value={form.source} onChange={(event) => update("source", event.target.value)}>
                {SOURCE_OPTIONS.map((source) => (
                  <option key={source}>{source}</option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Resume</span>
              <input
                list="resume-options"
                value={form.resume}
                onChange={(event) => updateResumeName(event.target.value)}
                placeholder="Choose or enter a resume name"
              />
              <datalist id="resume-options">
                {resumes.map((resume) => (
                  <option key={resume} value={resume} />
                ))}
              </datalist>
            </label>

            <label className="form-field">
              <span>Applied</span>
              <span className="date-input-wrap">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="dd/mm/yyyy"
                  value={form.applied}
                  onChange={(event) => updateDate("applied", event.target.value)}
                  aria-invalid={Boolean(errors.applied)}
                  aria-describedby={errors.applied ? "applied-error" : undefined}
                />
                <button
                  type="button"
                  className="icon-button calendar-button"
                  onClick={() => chooseDate(appliedPickerRef)}
                  aria-label="Choose applied date"
                >
                  ▦
                </button>
                <input
                  ref={appliedPickerRef}
                  className="date-picker-hidden"
                  type="date"
                  value={parseDate(form.applied) ?? ""}
                  onChange={(event) => update("applied", formatDate(event.target.value))}
                  aria-hidden="true"
                  tabIndex={-1}
                />
              </span>
              {fieldError("applied")}
            </label>

            <label className="form-field">
              <span>Follow-up</span>
              <span className="date-input-wrap">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="dd/mm/yyyy"
                  value={form.followUp}
                  onChange={(event) => updateDate("followUp", event.target.value)}
                  aria-invalid={Boolean(errors.followUp)}
                  aria-describedby={errors.followUp ? "followUp-error" : undefined}
                />
                <button
                  type="button"
                  className="icon-button calendar-button"
                  onClick={() => chooseDate(followUpPickerRef)}
                  aria-label="Choose follow-up date"
                >
                  ▦
                </button>
                <input
                  ref={followUpPickerRef}
                  className="date-picker-hidden"
                  type="date"
                  value={parseDate(form.followUp) ?? ""}
                  onChange={(event) => update("followUp", formatDate(event.target.value))}
                  aria-hidden="true"
                  tabIndex={-1}
                />
              </span>
              {fieldError("followUp")}
            </label>

            <label className="form-field">
              <span>Status</span>
              <select value={form.status} onChange={(event) => update("status", event.target.value)}>
                {STATUSES.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Priority</span>
              <select value={form.priority} onChange={(event) => update("priority", event.target.value)}>
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority[0].toUpperCase() + priority.slice(1)}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Salary</span>
              <input
                value={form.salary}
                onChange={(event) => update("salary", event.target.value)}
                placeholder="Optional"
              />
            </label>

            <label className="form-field">
              <span>Location</span>
              <input
                value={form.location}
                onChange={(event) => update("location", event.target.value)}
                placeholder="City, remote, or hybrid"
              />
            </label>

            <label className="form-field form-field-wide">
              <span>Tags</span>
              <input
                value={form.tags}
                onChange={(event) => update("tags", event.target.value)}
                placeholder="Separate tags with commas"
              />
            </label>

            <label className="form-field form-field-wide">
              <span>Notes</span>
              <textarea
                rows="3"
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="Add a private note"
              />
            </label>
          </div>
          </div>

          <div
            id="match-panel"
            className="match-panel"
            role="tabpanel"
            aria-labelledby="match-tab"
            hidden={activeTab !== "match"}
          >
            <div className="form-grid">
              <label className="form-field form-field-wide">
                <span>Job description</span>
                <textarea
                  rows="6"
                  value={jdText}
                  onChange={(event) => setJdText(event.target.value)}
                  placeholder="Paste or type the job description"
                />
              </label>

              <label className="form-field form-field-wide">
                <span>Resume name</span>
                <input
                  list="saved-resume-options"
                  value={form.resume}
                  onChange={(event) => updateResumeName(event.target.value)}
                  placeholder="Choose or enter a resume name"
                />
                <datalist id="saved-resume-options">
                  {resumes.map((resume) => <option key={resume} value={resume} />)}
                </datalist>
              </label>

              <label className="form-field form-field-wide">
                <span>Resume text</span>
                <textarea
                  rows="6"
                  value={resumeText}
                  onChange={(event) => setResumeText(event.target.value)}
                  placeholder="Paste or type resume text"
                />
              </label>
            </div>

            <div className="resume-save-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={saveResume}
              >
                Save resume text
              </button>
              {resumeSaveError && (
                <span className="field-error" role="alert">{resumeSaveError}</span>
              )}
            </div>

            <section className="match-results" aria-label="JD to resume match">
              <div className="match-overview">
                <div
                  className={`match-score-ring ${match.score < 40 ? "match-score-low" : match.score <= 70 ? "match-score-medium" : "match-score-high"}`}
                  role="img"
                  aria-label={`Match score ${match.score}%`}
                  style={{ "--match-angle": `${match.score * 3.6}deg` }}
                >
                  <strong>{match.score}%</strong>
                </div>
                <div>
                  <h3>JD-to-Resume Match</h3>
                  <p>{match.matched.length} of {match.matched.length + match.missing.length} JD skills matched</p>
                </div>
              </div>

              {match.matched.length > 0 && (
                <div className="match-chip-group">
                  <h4>Matched</h4>
                  <div className="match-chips">
                    {match.matched.map((keyword) => (
                      <span className="match-chip match-chip-matched" key={keyword}>
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {match.missing.length > 0 && (
                <>
                  <div className="match-chip-group">
                    <h4>Missing</h4>
                    <div className="match-chips">
                      {match.missing.map((keyword) => (
                        <span className="match-chip match-chip-missing" key={keyword}>
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="match-chip-group">
                    <h4>Top 5 things to add to your resume</h4>
                    <ol className="match-suggestions">
                      {match.missing.slice(0, 5).map((keyword) => (
                        <li key={keyword}>{keyword}</li>
                      ))}
                    </ol>
                  </div>
                </>
              )}
              {match.matched.length + match.missing.length === 0 && (
                <p className="panel-empty">Add a job description containing recognized skills to see a match.</p>
              )}
            </section>
          </div>

          <div
            id="rounds-panel"
            className="rounds-panel"
            role="tabpanel"
            aria-labelledby="rounds-tab"
            hidden={activeTab !== "rounds"}
          >
            <div className="rounds-toolbar">
              <p>Track each stage, result, and scheduled time. Calendar times use your local timezone.</p>
              <button type="button" className="button button-secondary" onClick={addRound}>
                Add round
              </button>
            </div>

            {rounds.length === 0 ? (
              <p className="rounds-empty">No interview rounds yet. Add one when an interview is scheduled.</p>
            ) : (
              <div className="round-list">
                {rounds.map((round, index) => {
                  const canDownload =
                    round.outcome === "Scheduled" &&
                    Boolean(form.company.trim()) &&
                    Boolean(parseDate(round.date)) &&
                    /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(round.time);
                  return (
                    <section className="round-editor" key={round.id} aria-label={`Round ${index + 1}`}>
                      <div className="round-editor-heading">
                        <h3>Round {index + 1}</h3>
                        <div className="round-order-actions">
                          <button
                            type="button"
                            className="icon-button round-order-button"
                            onClick={() => moveRound(round.id, -1)}
                            disabled={index === 0}
                            aria-label={`Move round ${index + 1} up`}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="icon-button round-order-button"
                            onClick={() => moveRound(round.id, 1)}
                            disabled={index === rounds.length - 1}
                            aria-label={`Move round ${index + 1} down`}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="text-button text-danger"
                            onClick={() => removeRound(round.id)}
                            aria-label={`Delete round ${index + 1}`}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="form-grid">
                        <label className="form-field">
                          <span>Round type</span>
                          <select
                            value={round.type}
                            onChange={(event) => updateRound(round.id, "type", event.target.value)}
                            aria-invalid={Boolean(roundErrors[round.id]?.type)}
                            aria-describedby={
                              roundErrors[round.id]?.type
                                ? `round-${round.id}-type-error`
                                : undefined
                            }
                          >
                            {ROUND_TYPES.map((type) => <option key={type}>{type}</option>)}
                          </select>
                          {roundFieldError(round, "type")}
                        </label>

                        <label className="form-field">
                          <span>Outcome</span>
                          <select
                            value={round.outcome}
                            onChange={(event) => updateRound(round.id, "outcome", event.target.value)}
                            aria-invalid={Boolean(roundErrors[round.id]?.outcome)}
                            aria-describedby={
                              roundErrors[round.id]?.outcome
                                ? `round-${round.id}-outcome-error`
                                : undefined
                            }
                          >
                            {ROUND_OUTCOMES.map((outcome) => <option key={outcome}>{outcome}</option>)}
                          </select>
                          {roundFieldError(round, "outcome")}
                        </label>

                        <label className="form-field">
                          <span>Date</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="dd/mm/yyyy"
                            value={round.date}
                            onChange={(event) => updateRound(round.id, "date", event.target.value)}
                            aria-invalid={Boolean(roundErrors[round.id]?.date)}
                            aria-describedby={
                              roundErrors[round.id]?.date
                                ? `round-${round.id}-date-error`
                                : undefined
                            }
                          />
                          {roundFieldError(round, "date")}
                        </label>

                        <label className="form-field">
                          <span>Time</span>
                          <input
                            type="time"
                            value={round.time}
                            onChange={(event) => updateRound(round.id, "time", event.target.value)}
                            aria-invalid={Boolean(roundErrors[round.id]?.time)}
                            aria-describedby={
                              roundErrors[round.id]?.time
                                ? `round-${round.id}-time-error`
                                : undefined
                            }
                          />
                          {roundFieldError(round, "time")}
                        </label>

                        <label className="form-field">
                          <span>Mode</span>
                          <select
                            value={round.mode}
                            onChange={(event) => updateRound(round.id, "mode", event.target.value)}
                            aria-invalid={Boolean(roundErrors[round.id]?.mode)}
                            aria-describedby={
                              roundErrors[round.id]?.mode
                                ? `round-${round.id}-mode-error`
                                : undefined
                            }
                          >
                            {ROUND_MODES.map((mode) => <option key={mode}>{mode}</option>)}
                          </select>
                          {roundFieldError(round, "mode")}
                        </label>

                        <label className="form-field">
                          <span>Interviewer (optional)</span>
                          <input
                            value={round.interviewer}
                            onChange={(event) =>
                              updateRound(round.id, "interviewer", event.target.value)
                            }
                          />
                        </label>

                        <label className="form-field form-field-wide">
                          <span>Notes (optional)</span>
                          <textarea
                            rows="2"
                            value={round.notes}
                            onChange={(event) => updateRound(round.id, "notes", event.target.value)}
                          />
                        </label>
                      </div>

                      {round.outcome === "Scheduled" && (
                        <button
                          type="button"
                          className="button button-secondary round-calendar-button"
                          disabled={!canDownload}
                          onClick={() =>
                            onDownloadRound(
                              { company: form.company.trim() },
                              { ...round, date: parseDate(round.date) },
                            )
                          }
                        >
                          Download .ics
                        </button>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </div>

          <footer className="dialog-actions">
            <button type="button" className="button button-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button button-primary">
              {job ? "Save changes" : "Add job"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
