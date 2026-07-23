import { describe, expect, it } from 'vitest';
import { BALANCE_TOLERANCE, calcKasse, isAusgeglichen, validateSend, type KasseInput } from './calc';
import { DENOMS } from './denoms';

// The prototype's own Kasse-1 demo data (Tagesabschluss Industry.dc.html _init()), cross-checked
// against the worked totals in the PDF sample (screenshots/pdf-protokoll.png / Tagesabschluss PDF.html):
// sumBar=1.459,70 / ecGesamt=2.980,00 / summeKasse=4.439,70 / ist=soll=4.189,70 / neuer=259,70.
const kasse1: KasseInput = {
  counts: [0, 0, 0, 18, 21, 9, 7, 5, 3, 2, 3, 1, 0, 0, 0],
  anfang: 250.0,
  einBar: 1245.5,
  einEC: 2310.0,
  einVisa: 480.0,
  einMC: 190.0,
  ausBar: 35.8,
  ausEC: 0,
  ausVisa: 0,
  ausMC: 0,
  ecGiro: 2310.0,
  ecMC: 190.0,
  ecVisa: 480.0,
  ecSonst: 0,
  bank: 1200.0,
};

describe('DENOMS', () => {
  it('has 15 denominations from 500€ down to 0,01€', () => {
    expect(DENOMS).toHaveLength(15);
    expect(DENOMS[0]).toBe(500);
    expect(DENOMS[14]).toBe(0.01);
  });
});

describe('calcKasse — against the design handoff\'s own worked example', () => {
  const r = calcKasse(kasse1);

  it('sumBar: piece counts × denominations', () => {
    expect(r.sumBar).toBeCloseTo(1459.7, 5);
  });
  it('ecGesamt: sum of the 4 EC-terminal rows', () => {
    expect(r.ecGesamt).toBeCloseTo(2980.0, 5);
  });
  it('summeKasse: sumBar + ecGesamt', () => {
    expect(r.summeKasse).toBeCloseTo(4439.7, 5);
  });
  it('ist: (sumBar - anfang) + ecGesamt', () => {
    expect(r.ist).toBeCloseTo(4189.7, 5);
  });
  it('soll: (einBar+einEC+einVisa+einMC) - (ausBar+ausEC+ausVisa+ausMC)', () => {
    expect(r.soll).toBeCloseTo(4189.7, 5);
  });
  it('diff: ist - soll, balanced in this example', () => {
    expect(r.diff).toBeCloseTo(0, 5);
    expect(isAusgeglichen(r.diff)).toBe(true);
  });
  it('ecDiff: ecGesamt vs. card-only einnahmen/ausgaben, matching in this example', () => {
    expect(r.ecDiff).toBeCloseTo(0, 5);
  });
  it('neuer: sumBar - bank, becomes tomorrow\'s anfang', () => {
    expect(r.neuer).toBeCloseTo(259.7, 5);
  });
});

describe('isAusgeglichen tolerance boundary', () => {
  it('is true just inside ±0.005', () => {
    expect(isAusgeglichen(0.004)).toBe(true);
    expect(isAusgeglichen(-0.004)).toBe(true);
  });
  it('is false at or beyond ±0.005', () => {
    expect(isAusgeglichen(0.005)).toBe(false);
    expect(isAusgeglichen(-0.005)).toBe(false);
    expect(isAusgeglichen(0.006)).toBe(false);
  });
  it('matches the exported constant', () => {
    expect(BALANCE_TOLERANCE).toBe(0.005);
  });
});

describe('validateSend', () => {
  it('blocks and names missing Kasse numbers (1-based) when any counter is missing', () => {
    const v = validateSend({ mit: ['Erik', null, undefined], kon: 'Erik' });
    expect(v.blocked).toBe(true);
    expect(v.reason).toBe('Bitte "Gezählt von" bei Kasse 2, 3 auswählen.');
  });
  it('only checks Kontrolle/Leitung once every Kasse has a counter', () => {
    const v = validateSend({ mit: ['Erik', 'Anna', 'Tom'], kon: null });
    expect(v.blocked).toBe(true);
    expect(v.reason).toBe('Bitte Kontrolle / Leitung auswählen.');
  });
  it('does not block on a non-zero Differenz — that is only ever flagged, not enforced', () => {
    const v = validateSend({ mit: ['Erik', 'Anna', 'Tom'], kon: 'Chef' });
    expect(v.blocked).toBe(false);
    expect(v.reason).toBeNull();
  });
});
