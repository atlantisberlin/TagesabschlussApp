import { prisma } from './db';
import { calcKasse } from './calc';
import type { KasseEntry } from '@prisma/client';

/** "Today" as a calendar date in the store's own timezone, not the server's (matters on UTC-run serverless). */
export function todayDateOnly(): Date {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(new Date());
  return new Date(`${parts}T00:00:00.000Z`);
}

function kasseToCalcInput(k: KasseEntry) {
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

/** Per-Kasse "neuer Kassenbestand", becoming the next day's `anfang`. */
export function neuerBestandPerKasse(kassen: KasseEntry[]): number[] {
  const sorted = [...kassen].sort((a, b) => a.index - b.index);
  return sorted.map((k) => calcKasse(kasseToCalcInput(k)).neuer);
}

async function hasPriorDay(date: Date): Promise<boolean> {
  const prev = await prisma.dailyClosing.findFirst({ where: { date: { lt: date } } });
  return Boolean(prev);
}

async function createDayWithCarry(date: Date) {
  const prev = await prisma.dailyClosing.findFirst({
    where: { date: { lt: date } },
    orderBy: { date: 'desc' },
    include: { kassen: true },
  });
  const anfangByIndex = prev ? neuerBestandPerKasse(prev.kassen) : [0, 0, 0];

  return prisma.dailyClosing.create({
    data: {
      date,
      kassen: {
        create: [0, 1, 2].map((index) => ({
          index,
          counts: new Array(15).fill(0),
          anfang: anfangByIndex[index] ?? 0,
        })),
      },
    },
    include: { kassen: true },
  });
}

/**
 * Loads today's closing, lazily creating it (with carried-over anfang) if it doesn't exist yet.
 * `carried` tells the UI whether to show the "Anfangsbestände vom Vortag übernommen" tag — true
 * whenever an earlier day exists at all, since that's a day-level fact independent of whether
 * this call created the row just now or is resuming one created earlier today.
 */
export async function getOrCreateToday() {
  const date = todayDateOnly();
  const existing = await prisma.dailyClosing.findUnique({ where: { date }, include: { kassen: true } });
  const day = existing ?? (await createDayWithCarry(date));
  const carried = await hasPriorDay(date);
  return { ...day, carried };
}
