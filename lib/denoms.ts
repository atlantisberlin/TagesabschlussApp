// Denomination order matches KasseEntry.counts index order — do not reorder without a data migration.
export const DENOMS = [500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01] as const;

export type EinnahmenKey = 'einBar' | 'einEC' | 'einVisa' | 'einMC';
export type AusgabenKey = 'ausBar' | 'ausEC' | 'ausVisa' | 'ausMC';
export type EcKey = 'ecGiro' | 'ecMC' | 'ecVisa' | 'ecSonst';

export const EIN: [EinnahmenKey, string][] = [
  ['einBar', 'Einnahme Bar'],
  ['einEC', 'Einnahme EC'],
  ['einVisa', 'Einnahme Visa'],
  ['einMC', 'Einnahme Mastercard'],
];

export const AUS: [AusgabenKey, string][] = [
  ['ausBar', 'Ausgabe Bar'],
  ['ausEC', 'Ausgabe EC'],
  ['ausVisa', 'Ausgabe Visa'],
  ['ausMC', 'Ausgabe Mastercard'],
];

export const EC: [EcKey, string][] = [
  ['ecGiro', 'EC-Karte (Girocard)'],
  ['ecMC', 'Mastercard'],
  ['ecVisa', 'Visa'],
  ['ecSonst', 'Sonstige Karten'],
];

export const KASSE_NAMES = ['Kasse 1', 'Kasse 2', 'Kasse 3'] as const;
