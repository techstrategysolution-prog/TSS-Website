/**
 * Small date formatters for the admin tables. Uses Intl (built into Node and
 * browsers) so the admin UI needs no date library.
 */

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function toDate(value: string): Date {
  // Date-only strings parse as UTC midnight; append a local time to avoid an
  // off-by-one day in negative time zones. The site is Kenya (UTC+3).
  return new Date(DATE_ONLY.test(value) ? `${value}T00:00:00` : value);
}

function isValid(value: string): boolean {
  return !Number.isNaN(toDate(value).getTime());
}

/** e.g. "Dec 16, 2026". Returns the input unchanged if it is not a date. */
export function formatDate(value: string): string {
  if (!isValid(value)) return value;
  return new Intl.DateTimeFormat("en-KE", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(toDate(value));
}

/** e.g. "Dec 16, 2026 14:30". Returns the input unchanged if it is not a date. */
export function formatDateTime(value: string): string {
  if (!isValid(value)) return value;
  return new Intl.DateTimeFormat("en-KE", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(toDate(value));
}
