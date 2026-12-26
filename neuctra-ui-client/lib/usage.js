// The server counts usage per UTC day and month, so everything here is in UTC too.
const MONTHS_SHOWN = 6;
const label = (date, options) => date.toLocaleDateString(undefined, { ...options, timeZone: "UTC" });

/** { day: 26, days: 31, left: 6 }: counters reset on the 1st. */
export function monthProgress(now = new Date()) {
  const day = now.getUTCDate();
  const days = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
  return { day, days, left: days - day + 1 };
}

/** One point for every day of this month so far. A day without a record had no calls. */
export function daySeries(records = [], now = new Date()) {
  const counts = new Map(records.map(({ date, count }) => [date, count]));
  return Array.from({ length: now.getUTCDate() }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), index + 1));
    return { label: label(date, { month: "short", day: "numeric" }), value: counts.get(date.toISOString().slice(0, 10)) ?? 0 };
  });
}

/** One point for each of the last six months, oldest first. */
export function monthSeries(records = [], now = new Date()) {
  const counts = new Map(records.map(({ month, count }) => [month, count]));
  return Array.from({ length: MONTHS_SHOWN }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - MONTHS_SHOWN + 1 + index, 1));
    return { label: label(date, { month: "short" }), value: counts.get(date.toISOString().slice(0, 7)) ?? 0 };
  });
}

/** A whole-number axis of at most four steps of 1, 2 or 5 times a power of ten. */
export function countAxis(max) {
  const raw = Math.max(1, max / 4);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].find((size) => size * power >= raw) * power;
  const ticks = Math.max(1, Math.ceil(max / step));
  return { top: ticks * step, ticks };
}
