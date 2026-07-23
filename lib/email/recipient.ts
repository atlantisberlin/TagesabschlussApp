/** buchhaltung@atlantis-berlin.de in prod, erik.fritsche@atlantis-berlin.de while EMAIL_MODE=test — config, not code. */
export function resolveRecipient(): string {
  const mode = process.env.EMAIL_MODE === 'prod' ? 'prod' : 'test';
  const recipient = mode === 'prod' ? process.env.EMAIL_RECIPIENT_PROD : process.env.EMAIL_RECIPIENT_TEST;
  if (!recipient) throw new Error(`EMAIL_RECIPIENT_${mode.toUpperCase()} is not set`);
  return recipient;
}
