// Ported verbatim from the design prototype (Tagesabschluss Industry.dc.html) — do not change
// the parsing/rounding behavior without re-checking every caller, PDF, and email against it.

/** Accepts both "1.245,50" and "1245,50"; strips €, whitespace, all dots, then swaps , → . */
export function parseDE(s: string | number | null | undefined): number {
  if (typeof s === 'number') return s;
  const v = parseFloat(String(s ?? '').replace(/[€\s.]/g, '').replace(',', '.'));
  return isNaN(v) ? 0 : v;
}

/** "1245.5" -> "1.245,50 €" */
export function fmt(n: number): string {
  return n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}

/** Same as fmt() but without the trailing currency symbol — used for values fed back into an editable input. */
export function fmtPlain(n: number): string {
  return n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
