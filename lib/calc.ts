import { DENOMS, EC, EIN, AUS } from './denoms';

/** |diff| below this counts as "ausgeglichen" (balanced) — was a magic number repeated 4x in the prototype. */
export const BALANCE_TOLERANCE = 0.005;

export function isAusgeglichen(diff: number): boolean {
  return Math.abs(diff) < BALANCE_TOLERANCE;
}

export interface KasseInput {
  counts: number[]; // length 15, order = DENOMS
  anfang: number;
  einBar: number;
  einEC: number;
  einVisa: number;
  einMC: number;
  ausBar: number;
  ausEC: number;
  ausVisa: number;
  ausMC: number;
  ecGiro: number;
  ecMC: number;
  ecVisa: number;
  ecSonst: number;
  bank: number;
}

export interface KasseResult {
  sumBar: number;
  ecGesamt: number;
  ein: number;
  aus: number;
  kartenSoll: number;
  ist: number;
  soll: number;
  diff: number;
  ecDiff: number;
  summeKasse: number;
  neuer: number;
}

/** Exact formulas ported from calc(k) in Tagesabschluss Industry.dc.html — do not "improve" without re-verifying against the PDF sample (screenshots/pdf-protokoll.png). */
export function calcKasse(k: KasseInput): KasseResult {
  const sumBar = k.counts.reduce((a, c, i) => a + (c || 0) * DENOMS[i], 0);
  const ecGesamt = k.ecGiro + k.ecMC + k.ecVisa + k.ecSonst;
  const ein = k.einBar + k.einEC + k.einVisa + k.einMC;
  const aus = k.ausBar + k.ausEC + k.ausVisa + k.ausMC;
  const kartenSoll = k.einEC + k.einVisa + k.einMC - k.ausEC - k.ausVisa - k.ausMC;
  const ist = sumBar - k.anfang + ecGesamt;
  const soll = ein - aus;
  const diff = ist - soll;
  const ecDiff = ecGesamt - kartenSoll;
  const summeKasse = sumBar + ecGesamt;
  const neuer = sumBar - k.bank;
  return { sumBar, ecGesamt, ein, aus, kartenSoll, ist, soll, diff, ecDiff, summeKasse, neuer };
}

export interface SendValidationInput {
  /** one entry per Kasse, in Kasse-1..N order */
  mit: (string | null | undefined)[];
  kon: string | null | undefined;
}

export interface SendValidation {
  blocked: boolean;
  reason: string | null;
}

/**
 * Mirrors the prototype's send-dialog lock logic: missing "Gezählt von" on any Kasse blocks
 * first (naming the 1-based Kasse numbers); only once every Kasse is staffed does a missing
 * Kontrolle/Leitung block. A non-zero Differenz never blocks — it's flagged, not enforced.
 */
export function validateSend({ mit, kon }: SendValidationInput): SendValidation {
  const fehlend = mit.map((m, i) => (m ? null : i + 1)).filter((n): n is number => n !== null);
  if (fehlend.length) {
    return { blocked: true, reason: `Bitte "Gezählt von" bei Kasse ${fehlend.join(', ')} auswählen.` };
  }
  if (!kon) {
    return { blocked: true, reason: 'Bitte Kontrolle / Leitung auswählen.' };
  }
  return { blocked: false, reason: null };
}

export { DENOMS, EC, EIN, AUS };
