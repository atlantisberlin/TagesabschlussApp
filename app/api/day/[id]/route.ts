import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { kon } = await req.json();
  const updated = await prisma.dailyClosing.update({ where: { id }, data: { kon: kon || null } });
  return NextResponse.json(updated);
}
