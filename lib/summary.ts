import type { DailyClosing, KasseEntry } from '@prisma/client';
import { calcKasse, isAusgeglichen } from './calc';
import { fmt } from './format';
import { KASSE_NAMES } from './denoms';

type DayWithKassen = DailyClosing & { kassen: KasseEntry[] };

function toCalcInput(k: KasseEntry) {
  return {
    counts: k.counts,
    anfang: Number(k.anfang),
    einBar: Number(k.einBar),
    einEC: Number(k.einEC),
    einVisa: Number(k.einVisa),
    einMC: Number(k.einMC),
    ausBar: Number(k.ausBar),
    ausEC: Number(k.ausEC),
    ausVisa: Number(k.ausVisa),
    ausMC: Number(k.ausMC),
    ecGiro: Number(k.ecGiro),
    ecMC: Number(k.ecMC),
    ecVisa: Number(k.ecVisa),
    ecSonst: Number(k.ecSonst),
    bank: Number(k.bank),
  };
}

/**
 * Shared view model consumed by both the PDF route and the email template so the two never
 * drift apart. The prototype's own PDF sample shows one "Gezählt von" name and one "Kontrolle"
 * name in its top meta row despite each Kasse having its own counter — since only Kasse 1 had
 * activity in that sample, it's ambiguous whether that's a deliberate single-name summary or a
 * demo artifact. Generalized here as: every distinct non-empty per-Kasse counter, comma-joined
 * (falls back to a single name when only one Kasse was active, matching the sample either way).
 */
export function buildClosingSummary(day: DayWithKassen) {
  const sortedKassen = [...day.kassen].sort((a, b) => a.index - b.index);

  const kassen = sortedKassen.map((k) => {
    const r = calcKasse(toCalcInput(k));
    return {
      index: k.index,
      name: KASSE_NAMES[k.index] ?? `Kasse ${k.index + 1}`,
      mit: k.mit,
      counts: k.counts,
      raw: toCalcInput(k),
      ...r,
      ausgeglichen: isAusgeglichen(r.diff),
      ecOk: isAusgeglichen(r.ecDiff),
      fmt: {
        sumBar: fmt(r.sumBar),
        ecGesamt: fmt(r.ecGesamt),
        summeKasse: fmt(r.summeKasse),
        ist: fmt(r.ist),
        soll: fmt(r.soll),
        diff: fmt(r.diff),
        ecDiff: fmt(r.ecDiff),
        bank: fmt(Number(k.bank)),
        neuer: fmt(r.neuer),
      },
    };
  });

  const gesamt = {
    sumBar: kassen.reduce((a, k) => a + k.sumBar, 0),
    ecGesamt: kassen.reduce((a, k) => a + k.ecGesamt, 0),
    summeKasse: kassen.reduce((a, k) => a + k.summeKasse, 0),
    ist: kassen.reduce((a, k) => a + k.ist, 0),
    soll: kassen.reduce((a, k) => a + k.soll, 0),
    diff: kassen.reduce((a, k) => a + k.diff, 0),
    bank: kassen.reduce((a, k) => a + Number(k.raw.bank), 0),
    neuer: kassen.reduce((a, k) => a + k.neuer, 0),
  };
  const alleAusgeglichen = kassen.every((k) => k.ausgeglichen);

  const zaehlerNamen = Array.from(new Set(kassen.map((k) => k.mit).filter(Boolean))) as string[];

  return {
    day,
    kassen,
    gesamt,
    alleAusgeglichen,
    zaehlerAnzeige: zaehlerNamen.length ? zaehlerNamen.join(', ') : '—',
    kontrolleAnzeige: day.kon || '—',
    fmt: {
      sumBar: fmt(gesamt.sumBar),
      ecGesamt: fmt(gesamt.ecGesamt),
      summeKasse: fmt(gesamt.summeKasse),
      ist: fmt(gesamt.ist),
      soll: fmt(gesamt.soll),
      diff: fmt(gesamt.diff),
      bank: fmt(gesamt.bank),
      neuer: fmt(gesamt.neuer),
    },
  };
}

export type ClosingSummary = ReturnType<typeof buildClosingSummary>;
