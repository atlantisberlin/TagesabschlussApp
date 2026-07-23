import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  const mitarbeiter = await prisma.mitarbeiter.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' } });
  return NextResponse.json(mitarbeiter);
}

export async function POST(req: NextRequest) {
  const { name } = await req.json();
  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (!trimmed) return NextResponse.json({ error: 'Name fehlt.' }, { status: 400 });

  const existing = await prisma.mitarbeiter.findUnique({ where: { name: trimmed } });
  if (existing) {
    if (existing.active) return NextResponse.json(existing);
    const reactivated = await prisma.mitarbeiter.update({ where: { id: existing.id }, data: { active: true } });
    return NextResponse.json(reactivated);
  }

  const created = await prisma.mitarbeiter.create({ data: { name: trimmed } });
  return NextResponse.json(created, { status: 201 });
}
