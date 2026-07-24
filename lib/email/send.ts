import nodemailer from 'nodemailer';
import { resolveRecipient } from './recipient';

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

export interface SendEmailInput {
  subject: string;
  html: string;
  pdfBuffer: Buffer | null;
  pdfFilename: string;
  /** User-uploaded receipts/photos attached alongside the PDF. */
  extraAttachments?: EmailAttachment[];
  /** Overrides the EMAIL_MODE-resolved recipient — used by the test-email button. */
  to?: string;
}

export interface SendEmailResult {
  dryRun: boolean;
  recipient: string;
}

function smtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

/**
 * Sends via SMTP when configured; otherwise structured-logs what would have been sent and
 * returns as if it succeeded, so the whole send flow (incl. "sent" status) is testable before
 * real credentials exist (see .env.example).
 */
export async function sendTagesabschlussEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const recipient = input.to || resolveRecipient();

  const attachments = [
    ...(input.pdfBuffer ? [{ filename: input.pdfFilename, content: input.pdfBuffer, contentType: 'application/pdf' }] : []),
    ...(input.extraAttachments || []),
  ];

  if (!smtpConfigured()) {
    console.log('[email:dry-run] would send', {
      to: recipient,
      subject: input.subject,
      attachments: attachments.map((a) => `${a.filename} (${a.content.length} bytes)`),
    });
    return { dryRun: true, recipient };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: recipient,
    subject: input.subject,
    html: input.html,
    attachments,
  });

  return { dryRun: false, recipient };
}
