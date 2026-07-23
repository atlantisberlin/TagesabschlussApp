import { NextResponse } from 'next/server';
import { getOrCreateToday } from '@/lib/day';

export async function GET() {
  const day = await getOrCreateToday();
  return NextResponse.json(day);
}
