/** Date helpers that work in a specific IANA timezone, so "today" means the
 *  user's today rather than the server's (Vercel runs in UTC). */

export const DEFAULT_TZ = "Asia/Bangkok";

function safeTz(timezone: string | undefined): string {
  if (!timezone) return DEFAULT_TZ;
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: timezone });
    return timezone;
  } catch {
    return DEFAULT_TZ;
  }
}

/** YYYY-MM-DD for `at` as seen in `timezone`. */
export function localDate(timezone: string, at: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTz(timezone),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}

/** e.g. "Monday 17 August", or "วันจันทร์ที่ 17 สิงหาคม" in Thai. */
export function prettyDate(
  timezone: string,
  at: Date = new Date(),
  locale: string = "en",
): string {
  // No year is shown, so the Buddhist-era calendar Thai defaults to is moot.
  return new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-GB", {
    timeZone: safeTz(timezone),
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(at);
}

/** Weekday name in the user's timezone, used to tailor mission generation. */
export function weekday(timezone: string, at: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: safeTz(timezone),
    weekday: "long",
  }).format(at);
}

/** Adds `days` to a YYYY-MM-DD string without touching timezones. */
export function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function isValidDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
}
