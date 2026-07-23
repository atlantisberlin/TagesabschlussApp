import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Soft-delete: "Entfernen" hides the name from dropdowns without erasing historical
// Gezählt-von/Kontrolle references, which are stored as plain name strings, not foreign keys.
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.mitarbeiter.update({ where: { id }, data: { active: false } });
  return NextResponse.json({ ok: true });
}
