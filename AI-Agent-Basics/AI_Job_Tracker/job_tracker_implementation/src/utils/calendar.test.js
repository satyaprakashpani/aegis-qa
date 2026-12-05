import assert from "node:assert/strict";
import test from "node:test";
import { createInterviewCalendarEvent } from "./calendar.js";

test("creates a one-hour local calendar event with escaped interview details", () => {
  const calendar = createInterviewCalendarEvent(
    { company: "Google" },
    {
      id: "round-1",
      type: "Technical",
      date: "2026-12-10",
      time: "15:00",
      mode: "Video",
      interviewer: "",
      notes: "Bring, notes",
    },
    new Date("2026-12-04T10:00:00.000Z"),
  );

  assert.match(calendar, /SUMMARY:Google – Technical/);
  assert.match(calendar, /DTSTART:20261210T150000/);
  assert.match(calendar, /DTEND:20261210T160000/);
  assert.match(calendar, /DTSTAMP:20261204T100000Z/);
  assert.match(calendar, /DESCRIPTION:Video\\nBring\\, notes/);
  assert.match(calendar, /\r\nEND:VCALENDAR\r\n$/);
});

test("rejects calendar events without a valid local date and time", () => {
  assert.throws(
    () =>
      createInterviewCalendarEvent(
        { company: "Example" },
        { id: "round-1", type: "Technical", date: "2026-12-10", time: "" },
      ),
    /valid round date and time/,
  );
});
