/** e.g. 2026-07-23 -> "TA-2026-0723" */
export function belegNr(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `TA-${y}-${m}${d}`;
}
