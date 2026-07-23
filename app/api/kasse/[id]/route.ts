import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { parseDE } from '@/lib/format';

const MONEY_FIELDS = new Set([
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
]);
const STRING_FIELDS = new Set(['mit']);

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { field, value, editor } = await req.json();

  if (!MONEY_FIELDS.has(field) && !STRING_FIELDS.has(field)) {
    return NextResponse.json({ error: `Unbekanntes Feld: ${field}` }, { status: 400 });
  }

  const data: Record<string, unknown> = { updatedBy: editor ?? null };
  data[field] = MONEY_FIELDS.has(field) ? parseDE(value) : value || null;

  const updated = await prisma.kasseEntry.update({ where: { id }, data });
  return NextResponse.json(updated);
}
