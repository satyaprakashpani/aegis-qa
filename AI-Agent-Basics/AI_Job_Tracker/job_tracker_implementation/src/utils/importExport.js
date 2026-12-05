import { PRIORITIES, STATUSES } from "../constants.js";
import { parseDate } from "./dates.js";
import { getNextScheduledRound, normalizeRounds } from "./rounds.js";
import { SOURCE_OPTIONS } from "./source.js";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function optionalText(value, field, jobIndex) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") {
    throw new Error(`Job ${jobIndex}: ${field} must be text.`);
  }
  return value;
}

function normalizedDate(value, field, jobIndex) {
  if (value === undefined || value === null || value === "") return "";
  const parsed = parseDate(value);
  if (!parsed) throw new Error(`Job ${jobIndex}: ${field} is not a valid date.`);
  return parsed;
}

export function parseBackup(text) {
  let backup;
  try {
    backup = JSON.parse(text);
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }

  if (!isRecord(backup) || backup.version !== 1 || !Array.isArray(backup.jobs)) {
    throw new Error("The file must be a JobPilot backup with version 1 and a jobs array.");
  }

  const seenIds = new Set();
  const jobs = backup.jobs.map((item, index) => {
    const jobIndex = index + 1;
    if (!isRecord(item)) throw new Error(`Job ${jobIndex} must be an object.`);
    if (typeof item.id !== "string" || item.id.trim() === "") {
      throw new Error(`Job ${jobIndex} is missing an ID.`);
    }
    if (seenIds.has(item.id)) throw new Error(`Job ${jobIndex} repeats an ID.`);
    seenIds.add(item.id);

    if (typeof item.company !== "string" || item.company.trim() === "") {
      throw new Error(`Job ${jobIndex} needs a company name.`);
    }
    if (typeof item.role !== "string" || item.role.trim() === "") {
      throw new Error(`Job ${jobIndex} needs a role.`);
    }
    if (!STATUSES.includes(item.status)) {
      throw new Error(`Job ${jobIndex} has an unsupported status.`);
    }
    if (!PRIORITIES.includes(item.priority)) {
      throw new Error(`Job ${jobIndex} has an unsupported priority.`);
    }

    const source = optionalText(item.source, "source", jobIndex) || "Other";
    if (!SOURCE_OPTIONS.includes(source)) {
      throw new Error(`Job ${jobIndex} has an unsupported source.`);
    }
    const url = optionalText(item.url, "URL", jobIndex);
    if (url) {
      try {
        const parsedUrl = new URL(url);
        if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error();
      } catch {
        throw new Error(`Job ${jobIndex} has an invalid URL.`);
      }
    }

    const tags = item.tags ?? [];
    if (!Array.isArray(tags) || tags.some((tag) => typeof tag !== "string")) {
      throw new Error(`Job ${jobIndex} tags must be a list of text values.`);
    }
    const history = item.history ?? [];
    if (
      !Array.isArray(history) ||
      history.some(
        (entry) =>
          !isRecord(entry) ||
          !STATUSES.includes(entry.status) ||
          typeof entry.at !== "string" ||
          Number.isNaN(Date.parse(entry.at)),
      )
    ) {
      throw new Error(`Job ${jobIndex} has invalid status history.`);
    }

    const rounds = normalizeRounds(item.rounds, jobIndex);

    return {
      id: item.id,
      company: item.company.trim(),
      role: item.role.trim(),
      url,
      source,
      resume: optionalText(item.resume, "resume", jobIndex),
      applied: normalizedDate(item.applied, "applied date", jobIndex),
      salary: optionalText(item.salary, "salary", jobIndex),
      location: optionalText(item.location, "location", jobIndex),
      notes: optionalText(item.notes, "notes", jobIndex),
      status: item.status,
      priority: item.priority,
      followUp: normalizedDate(item.followUp, "follow-up date", jobIndex),
      tags: [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))],
      history: history.map((entry) => ({ status: entry.status, at: entry.at })),
      rounds,
      jdText: optionalText(item.jdText, "job description", jobIndex),
    };
  });

  return jobs;
}

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

export function jobsToCSV(jobs, formatDate, today) {
  const columns = [
    ["Company", (job) => job.company],
    ["Role", (job) => job.role],
    ["Job URL", (job) => job.url],
    ["Source", (job) => job.source],
    ["Resume", (job) => job.resume],
    ["Applied", (job) => formatDate(job.applied)],
    ["Salary", (job) => job.salary],
    ["Location", (job) => job.location],
    ["Notes", (job) => job.notes],
    ["Status", (job) => job.status],
    ["Priority", (job) => job.priority],
    ["Rounds", (job) => (job.rounds ?? []).length],
    [
      "Next round date",
      (job) => formatDate(getNextScheduledRound(job.rounds, today)?.round.date),
    ],
    ["Follow-up", (job) => formatDate(job.followUp)],
    ["Tags", (job) => job.tags.join("; ")],
  ];
  return [
    columns.map(([label]) => csvCell(label)).join(","),
    ...jobs.map((job) => columns.map(([, getValue]) => csvCell(getValue(job))).join(",")),
  ].join("\r\n");
}
