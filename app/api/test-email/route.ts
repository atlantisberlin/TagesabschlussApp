import { NextResponse } from 'next/server';
import { sendTagesabschlussEmail } from '@/lib/email/send';

// TEMPORARY — test-email button for verifying SMTP delivery. Remove this route together with
// the button in app/page.tsx once email sending has been confirmed working.
const TEST_RECIPIENT = 'erik.fritsche@atlantis-berlin.de';

export async function POST() {
  const result = await sendTagesabschlussEmail({
    subject: 'Test-E-Mail — Tagesabschluss',
    html: '<p>Das ist eine Test-E-Mail aus der Tagesabschluss-App.</p>',
    pdfBuffer: null,
    pdfFilename: 'test.pdf',
    to: TEST_RECIPIENT,
  });
  return NextResponse.json(result);
}
