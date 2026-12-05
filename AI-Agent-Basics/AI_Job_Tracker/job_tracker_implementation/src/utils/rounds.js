import { ROUND_MODES, ROUND_OUTCOMES, ROUND_TYPES } from "../constants.js";
import { addDaysISO, parseDate, todayISO } from "./dates.js";

const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function optionalText(value, field, jobIndex, roundIndex) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") {
    throw new Error(`Job ${jobIndex}, round ${roundIndex}: ${field} must be text.`);
  }
  return value.trim();
}

export function normalizeRounds(value, jobIndex) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new Error(`Job ${jobIndex} rounds must be a list.`);
  }

  const seenIds = new Set();
  return value.map((round, index) => {
    const roundIndex = index + 1;
    if (!isRecord(round)) {
      throw new Error(`Job ${jobIndex}, round ${roundIndex} must be an object.`);
    }

    if (typeof round.id !== "string" || !round.id.trim()) {
      throw new Error(`Job ${jobIndex}, round ${roundIndex} is missing an ID.`);
    }
    const id = round.id.trim();
    if (seenIds.has(id)) {
      throw new Error(`Job ${jobIndex}, round ${roundIndex} repeats an ID.`);
    }
    seenIds.add(id);

    if (!ROUND_TYPES.includes(round.type)) {
      throw new Error(`Job ${jobIndex}, round ${roundIndex} has an unsupported type.`);
    }
    const date = parseDate(round.date);
    if (!date) {
      throw new Error(`Job ${jobIndex}, round ${roundIndex} has an invalid date.`);
    }
    if (typeof round.time !== "string" || !TIME_PATTERN.test(round.time)) {
      throw new Error(`Job ${jobIndex}, round ${roundIndex} needs a valid 24-hour time.`);
    }
    if (!ROUND_MODES.includes(round.mode)) {
      throw new Error(`Job ${jobIndex}, round ${roundIndex} has an unsupported mode.`);
    }
    if (!ROUND_OUTCOMES.includes(round.outcome)) {
      throw new Error(`Job ${jobIndex}, round ${roundIndex} has an unsupported outcome.`);
    }

    return {
      id,
      type: round.type,
      date,
      time: round.time,
      interviewer: optionalText(round.interviewer, "interviewer", jobIndex, roundIndex),
      mode: round.mode,
      outcome: round.outcome,
      notes: optionalText(round.notes, "notes", jobIndex, roundIndex),
    };
  });
}

export function getNextScheduledRound(rounds, today = todayISO()) {
  return (rounds ?? [])
    .map((round, index) => ({ round, index }))
    .filter(
      ({ round }) =>
        round.outcome === "Scheduled" &&
        parseDate(round.date) &&
        round.date >= today,
    )
    .sort(
      (left, right) =>
        left.round.date.localeCompare(right.round.date) ||
        left.round.time.localeCompare(right.round.time) ||
        left.index - right.index,
    )[0] ?? null;
}

export function getUpcomingInterviews(jobs, today = todayISO()) {
  return jobs
    .flatMap((job) =>
      (job.rounds ?? []).map((round, index) => ({ job, round, index })),
    )
    .filter(
      ({ round }) =>
        round.outcome === "Scheduled" &&
        parseDate(round.date) &&
        round.date >= today,
    )
    .map(({ job, round, index }) => ({
      jobId: job.id,
      roundId: round.id,
      roundIndex: index,
      company: job.company,
      role: job.role,
      type: round.type,
      date: round.date,
      time: round.time,
      mode: round.mode,
    }))
    .sort(
      (left, right) =>
        left.date.localeCompare(right.date) ||
        left.time.localeCompare(right.time) ||
        left.company.localeCompare(right.company),
    );
}

export function tomorrowISO(today = todayISO()) {
  return addDaysISO(today, 1);
}
