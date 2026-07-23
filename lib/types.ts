// Shapes as they arrive over the wire from the API routes — Prisma Decimal fields serialize to
// JSON strings (via Decimal#toJSON), never numbers, so every money field here is a string.

export interface ApiKasseEntry {
  id: string;
  dailyClosingId: string;
  index: number;
  counts: number[];
  anfang: string;
  mit: string | null;
  einBar: string;
  einEC: string;
  einVisa: string;
  einMC: string;
  ausBar: string;
  ausEC: string;
  ausVisa: string;
  ausMC: string;
  ecGiro: string;
  ecMC: string;
  ecVisa: string;
  ecSonst: string;
  bank: string;
  updatedAt: string;
  updatedBy: string | null;
}

export interface ApiDailyClosing {
  id: string;
  date: string;
  kon: string | null;
  sent: boolean;
  sentAt: string | null;
  belegNr: string | null;
  asanaTaskId: string | null;
  createdAt: string;
  updatedAt: string;
  kassen: ApiKasseEntry[];
  /** Only present on GET /api/today — whether anfang was carried over from an earlier day. */
  carried?: boolean;
}

export interface Mitarbeiter {
  id: string;
  name: string;
  active: boolean;
  createdAt: string;
}

export const MONEY_FIELDS = [
  'anfang',
  'einBar',
  'einEC',
  'einVisa',
  'einMC',
  'ausBar',
  'ausEC',
  'ausVisa',
  'ausMC',
  'ecGiro',
  'ecMC',
  'ecVisa',
  'ecSonst',
  'bank',
] as const;

export type MoneyField = (typeof MONEY_FIELDS)[number];
