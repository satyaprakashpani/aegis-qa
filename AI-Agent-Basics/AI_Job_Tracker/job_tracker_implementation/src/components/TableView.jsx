import { useMemo, useState } from "react";
import { formatDate, parseDate } from "../utils/dates";

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

function compareJobs(left, right, key) {
  if (key === "applied") {
    return (parseDate(left.applied) ?? "").localeCompare(parseDate(right.applied) ?? "");
  }
  if (key === "priority") {
    return PRIORITY_ORDER[left.priority] - PRIORITY_ORDER[right.priority];
  }
  return String(left[key] ?? "").localeCompare(String(right[key] ?? ""), undefined, {
    sensitivity: "base",
  });
}

export default function TableView({ jobs, matchScores, sortMode, onEdit, onDelete }) {
  const [sort, setSort] = useState({ key: "applied", direction: "desc" });
  const sortedJobs = useMemo(
    () =>
      [...jobs].sort(
        (left, right) => {
          if (sortMode === "best-match") {
            return (matchScores.get(right.id) ?? -1) - (matchScores.get(left.id) ?? -1);
          }
          return (
            compareJobs(left, right, sort.key) *
            (sort.direction === "asc" ? 1 : -1)
          );
        },
      ),
    [jobs, sort, sortMode, matchScores],
  );

  function changeSort(key) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  function heading(label, key) {
    const active = sort.key === key;
    return (
      <th aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
        <button className="table-sort" onClick={() => changeSort(key)}>
          {label}
          <span aria-hidden="true">{active ? (sort.direction === "asc" ? " ↑" : " ↓") : " ↕"}</span>
        </button>
      </th>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="empty-state table-empty">
        <span className="empty-illustration" aria-hidden="true">▤</span>
        <h2>No applications to show</h2>
        <p>Add a job or adjust your filters.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="jobs-table">
        <caption className="visually-hidden">Job applications</caption>
        <thead>
          <tr>
            {heading("Company", "company")}
            {heading("Role", "role")}
            {heading("Status", "status")}
            {heading("Priority", "priority")}
            {heading("Applied", "applied")}
            <th>Source</th>
            <th>Resume</th>
            <th><span className="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {sortedJobs.map((job) => (
            <tr key={job.id}>
              <td className="table-company">{job.company}</td>
              <td>{job.role}</td>
              <td><span className="table-status" data-status={job.status}>{job.status}</span></td>
              <td><span className={`priority-badge priority-${job.priority}`}>{job.priority}</span></td>
              <td>{formatDate(job.applied) || "—"}</td>
              <td>{job.source || "—"}</td>
              <td>{job.resume || "—"}</td>
              <td className="table-actions">
                <button className="text-button" onClick={() => onEdit(job)}>Edit</button>
                <button className="text-button text-danger" onClick={() => onDelete(job)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
