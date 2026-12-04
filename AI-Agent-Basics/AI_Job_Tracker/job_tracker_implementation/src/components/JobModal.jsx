import { useEffect, useRef, useState } from "react";
import { PRIORITIES, STATUSES } from "../constants";
import { formatDate, parseDate, todayISO } from "../utils/dates";
import { detectSource, SOURCE_OPTIONS } from "../utils/source";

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

export default function JobModal({ job, resumes, onClose, onSave }) {
  const [form, setForm] = useState(() => makeForm(job));
  const [errors, setErrors] = useState({});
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
    if (!validate()) return;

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
      rounds: job?.rounds ?? [],
      jdText: job?.jdText ?? "",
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
                onChange={(event) => update("resume", event.target.value)}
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
