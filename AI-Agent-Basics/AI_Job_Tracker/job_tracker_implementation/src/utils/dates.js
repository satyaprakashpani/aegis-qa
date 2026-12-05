function isRealDate(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function parseDate(value) {
  if (typeof value !== "string") return null;
  const input = value.trim();
  let year;
  let month;
  let day;

  const isoMatch = input.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    [, year, month, day] = isoMatch;
  } else {
    const displayMatch = input.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!displayMatch) return null;
    [, day, month, year] = displayMatch;
  }

  const parts = [Number(year), Number(month), Number(day)];
  if (!isRealDate(...parts)) return null;
  return `${year}-${month}-${day}`;
}

export function formatDate(value) {
  const iso = parseDate(value);
  if (!iso) return "";
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

export function todayISO() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysISO(value, days) {
  const iso = parseDate(value);
  if (!iso || !Number.isInteger(days)) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysSince(value, today = todayISO()) {
  const applied = parseDate(value);
  const current = parseDate(today);
  if (!applied || !current) return null;
  const appliedTime = Date.parse(`${applied}T00:00:00Z`);
  const currentTime = Date.parse(`${current}T00:00:00Z`);
  return Math.floor((currentTime - appliedTime) / 86_400_000);
}

export function isFollowUpDue(value, today = todayISO()) {
  const due = parseDate(value);
  return Boolean(due && due <= today);
}
