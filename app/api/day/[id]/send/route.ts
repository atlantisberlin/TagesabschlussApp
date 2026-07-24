import { createElement } from 'react';
import { NextRequest, NextResponse } from 'next/server';
import { render } from '@react-email/render';
import { prisma } from '@/lib/db';
import { validateSend } from '@/lib/calc';
import { buildClosingSummary } from '@/lib/summary';
import { belegNr } from '@/lib/pdf/belegNr';
import { renderPdf } from '@/lib/pdf/render';
import { createPdfToken } from '@/lib/auth';
import { sendTagesabschlussEmail } from '@/lib/email/send';
import TagesabschlussEmail from '@/emails/tagesabschluss';
import { createAsanaTask } from '@/lib/asana';

// Launching headless Chromium + waiting for the PDF page to render can take a few seconds —
// give this route more time than Vercel's default (safe even on plans that cap it lower).
export const maxDuration = 60;

function dateLabelFor(date: Date) {
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'long',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Europe/Berlin',
  }).format(date);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const formData = await req.formData().catch(() => null);
  const uploads = formData ? formData.getAll('attachments').filter((v): v is File => v instanceof File) : [];
  const extraAttachments = await Promise.all(
    uploads.map(async (file) => ({
      filename: file.name,
      content: Buffer.from(await file.arrayBuffer()),
      contentType: file.type || 'application/octet-stream',
    }))
  );

  const day = await prisma.dailyClosing.findUnique({ where: { id }, include: { kassen: true } });
  if (!day) return NextResponse.json({ error: 'Tag nicht gefunden.' }, { status: 404 });

  const sortedKassen = [...day.kassen].sort((a, b) => a.index - b.index);
  const validation = validateSend({ mit: sortedKassen.map((k) => k.mit), kon: day.kon });
  if (validation.blocked) {
    return NextResponse.json({ error: validation.reason }, { status: 400 });
  }

  const summary = buildClosingSummary(day);
  const nr = day.belegNr ?? belegNr(day.date);
  const dateLabel = dateLabelFor(day.date);
  const pdfFilename = `Tagesabschluss_${day.date.toISOString().slice(0, 10)}.pdf`;

  // 1. PDF — never trust client-cached calc state, this re-renders straight from the DB.
  let pdfBuffer: Buffer | null = null;
  try {
    const token = await createPdfToken(day.id);
    pdfBuffer = await renderPdf(`${req.nextUrl.origin}/pdf/${day.id}?token=${token}`);
  } catch (err) {
    console.error('PDF-Generierung fehlgeschlagen — Versand läuft ohne Anhang weiter.', err);
  }

  // 2. Asana — optional, undecided by the team; must never block the send.
  let asanaTaskId: string | null = null;
  let asanaUrl: string | null = null;
  try {
    const task = await createAsanaTask({
      name: `Tagesabschluss ${dateLabel}`,
      notes: `Differenz gesamt: ${summary.fmt.diff}\nBankeinzahlung: ${summary.fmt.bank}\nNeuer Bestand: ${summary.fmt.neuer}`,
    });
    if (task) {
      asanaTaskId = task.gid;
      asanaUrl = task.url;
    }
  } catch (err) {
    console.error('Asana-Task konnte nicht erstellt werden (Versand läuft trotzdem weiter).', err);
  }

  // 3. Email — dry-run logged if SMTP isn't configured yet (see lib/email/send.ts).
  const emailMode = process.env.EMAIL_MODE === 'prod' ? 'prod' : 'test';
  const html = await render(
    createElement(TagesabschlussEmail, {
      summary,
      dateLabel,
      sentTimeLabel: new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }).format(new Date()) + ' Uhr',
      pdfFilename,
      asanaUrl,
      emailMode,
      testRecipient: process.env.EMAIL_RECIPIENT_TEST || '',
      prodRecipient: process.env.EMAIL_RECIPIENT_PROD || '',
    })
  );
  await sendTagesabschlussEmail({ subject: `Tagesabschluss — ${dateLabel}`, html, pdfBuffer, pdfFilename, extraAttachments });

  // 4. Mark sent.
  const updated = await prisma.dailyClosing.update({
    where: { id },
    data: { sent: true, sentAt: new Date(), belegNr: nr, asanaTaskId },
    include: { kassen: true },
  });

  return NextResponse.json(updated);
}
