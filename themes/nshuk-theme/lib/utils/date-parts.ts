/**
 * Turn day, month and year fields into an ISO date (YYYY-MM-DD).
 * Accepts one or two digits for day and month, as the NHS date input pattern asks,
 * and returns undefined for an incomplete or impossible date such as 31/02.
 */
export function toIsoDate(
  day: string,
  month: string,
  year: string,
): string | undefined {
  if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month)) return undefined;
  if (!/^\d{4}$/.test(year)) return undefined;
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return undefined;
  }
  return `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
