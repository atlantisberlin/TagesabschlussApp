import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { neuerBestandPerKasse } from '@/lib/day';

/**
 * Manual "close early / start fresh" override (mirrors the prototype's "Neuen Tag starten").
 * The normal path is the date-based lazy-creation in GET /api/today — this exists only for the
 * rare case staff want to force tomorrow's row before midnight.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const day = await prisma.dailyClosing.findUnique({ where: { id }, include: { kassen: true } });
  if (!day) return NextResponse.json({ error: 'Tag nicht gefunden.' }, { status: 404 });

  const nextDate = new Date(day.date);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);

  const existing = await prisma.dailyClosing.findUnique({ where: { date: nextDate } });
  if (existing) {
    return NextResponse.json({ error: 'Für den Folgetag existiert bereits ein Tagesabschluss.' }, { status: 409 });
  }

  const anfangByIndex = neuerBestandPerKasse(day.kassen);
  const created = await prisma.dailyClosing.create({
    data: {
      date: nextDate,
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

  return NextResponse.json(created);
}
