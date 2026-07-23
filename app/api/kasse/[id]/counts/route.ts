import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { counts, editor } = await req.json();

  if (!Array.isArray(counts) || counts.length !== 15 || counts.some((c) => typeof c !== 'number' || c < 0 || !Number.isFinite(c))) {
    return NextResponse.json({ error: 'counts muss ein Array aus 15 nicht-negativen Zahlen sein.' }, { status: 400 });
  }

  const updated = await prisma.kasseEntry.update({
    where: { id },
    data: { counts: counts.map((c) => Math.trunc(c)), updatedBy: editor ?? null },
  });
  return NextResponse.json(updated);
}
