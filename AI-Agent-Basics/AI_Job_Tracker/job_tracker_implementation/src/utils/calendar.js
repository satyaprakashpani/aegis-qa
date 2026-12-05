import { parseDate } from "./dates.js";

function escapeText(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function toCalendarDateTime(date, time) {
  const iso = parseDate(date);
  if (!iso || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error("A valid round date and time are required to create a calendar event.");
  }
  const [year, month, day] = iso.split("-");
  const [hours, minutes] = time.split(":");
  return `${year}${month}${day}T${hours}${minutes}00`;
}

function addHour(value) {
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(4, 6)) - 1;
  const day = Number(value.slice(6, 8));
  const hours = Number(value.slice(9, 11));
  const minutes = Number(value.slice(11, 13));
  const end = new Date(Date.UTC(year, month, day, hours, minutes + 60));
  const pad = (part) => String(part).padStart(2, "0");
  return `${end.getUTCFullYear()}${pad(end.getUTCMonth() + 1)}${pad(end.getUTCDate())}T${pad(end.getUTCHours())}${pad(end.getUTCMinutes())}00`;
}

function calendarTimestamp(value) {
  return value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function createInterviewCalendarEvent(job, round, now = new Date()) {
  const start = toCalendarDateTime(round.date, round.time);
  const uid = `${encodeURIComponent(round.id)}@jobpilot.local`;
  const description = [round.mode, round.interviewer, round.notes]
    .filter(Boolean)
    .map(escapeText)
    .join("\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JobPilot//Interview Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${calendarTimestamp(now)}`,
    `DTSTART:${start}`,
    `DTEND:${addHour(start)}`,
    `SUMMARY:${escapeText(`${job.company} – ${round.type}`)}`,
    ...(description ? [`DESCRIPTION:${description}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
