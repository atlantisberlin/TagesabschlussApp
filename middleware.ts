import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, verifyPdfToken, verifySessionToken } from '@/lib/auth';

const PUBLIC_PATHS = ['/login', '/api/login'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname === p) || pathname.startsWith('/_next') || pathname === '/favicon.ico') {
    return NextResponse.next();
  }

  const sessionOk = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
  if (sessionOk) return NextResponse.next();

  // The PDF route also accepts a short-lived token so our own server can render it via
  // Playwright without a login session (see lib/pdf/render.ts / lib/auth.ts).
  const pdfMatch = pathname.match(/^\/pdf\/([^/]+)$/);
  if (pdfMatch) {
    const tokenOk = await verifyPdfToken(pdfMatch[1], req.nextUrl.searchParams.get('token'));
    if (tokenOk) return NextResponse.next();
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Nicht angemeldet.' }, { status: 401 });
  }
  const loginUrl = new URL('/login', req.url);
  loginUrl.searchParams.set('next', pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
