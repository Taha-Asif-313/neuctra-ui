const pad = (value: number) => String(value).padStart(2, "0");

/** The date, or null when it is missing or invalid (`new Date("")`). */
export const validDate = (date: Date | null | undefined) =>
  date && !Number.isNaN(date.getTime()) ? date : null;

/** Local "YYYY-MM-DD", as `<input type="date">` submits it. "" without a date. */
export const isoDate = (date: Date | null | undefined) =>
  date ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` : "";

/** Local "HH:mm", as `<input type="time">` submits it. "" without a date. */
export const isoTime = (date: Date | null | undefined) =>
  date ? `${pad(date.getHours())}:${pad(date.getMinutes())}` : "";
