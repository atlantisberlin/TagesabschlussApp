// HMAC via Web Crypto (crypto.subtle) rather than node:crypto so this works unmodified in both
// the Next.js Edge middleware runtime and plain Node (self-hosted/local-network deploys).

export const SESSION_COOKIE = 'ta_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 60; // 60 days

function getSecret(): string {
  const secret = process.env.APP_SECRET;
  if (!secret) throw new Error('APP_SECRET is not set');
  return secret;
}

async function hmac(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return Buffer.from(sig).toString('base64url');
}

/** Creates a signed session token: `<expiryEpochSeconds>.<signature>`. There's no per-user identity — this is a single shared-password gate. */
export async function createSessionToken(): Promise<string> {
  const expires = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = String(expires);
  const sig = await hmac(payload, getSecret());
  return `${payload}.${sig}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expected = await hmac(payload, getSecret());
  if (expected.length !== sig.length) return false;
  const a = new TextEncoder().encode(expected);
  const b = new TextEncoder().encode(sig);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  if (diff !== 0) return false;
  const expires = Number(payload);
  return Number.isFinite(expires) && Date.now() / 1000 < expires;
}

export function checkPassword(input: string): boolean {
  const expected = process.env.APP_PASSWORD;
  if (!expected) throw new Error('APP_PASSWORD is not set');
  if (input.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < input.length; i++) diff |= input.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

export const SESSION_MAX_AGE = SESSION_MAX_AGE_SECONDS;

const PDF_TOKEN_TTL_SECONDS = 60; // just long enough for our own server's Playwright call to fetch the page

/** Short-lived token letting the server's own PDF-render step (lib/pdf/render.ts) load a /pdf/[id] page without a login session. */
export async function createPdfToken(closingId: string): Promise<string> {
  const expires = Math.floor(Date.now() / 1000) + PDF_TOKEN_TTL_SECONDS;
  const payload = `${closingId}.${expires}`;
  const sig = await hmac(payload, getSecret());
  return `${expires}.${sig}`;
}

export async function verifyPdfToken(closingId: string, token: string | null | undefined): Promise<boolean> {
  if (!token) return false;
  const [expiresStr, sig] = token.split('.');
  if (!expiresStr || !sig) return false;
  const payload = `${closingId}.${expiresStr}`;
  const expected = await hmac(payload, getSecret());
  if (expected.length !== sig.length) return false;
  const a = new TextEncoder().encode(expected);
  const b = new TextEncoder().encode(sig);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  if (diff !== 0) return false;
  const expires = Number(expiresStr);
  return Number.isFinite(expires) && Date.now() / 1000 < expires;
}
