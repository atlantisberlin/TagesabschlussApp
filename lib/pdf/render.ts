import type { Browser } from 'puppeteer-core';

// Matches the @sparticuz/chromium-min version in package.json — bump both together.
const CHROMIUM_PACK_URL = 'https://github.com/Sparticuz/chromium/releases/download/v149.0.0/chromium-v149.0.0-pack.tar';

/**
 * On Vercel: puppeteer-core + @sparticuz/chromium-min, which fetches the browser binary from the
 * URL above into /tmp at cold start rather than shipping it in the function bundle. We tried
 * Playwright first (playwright-core + @sparticuz/chromium) — confirmed on a live Vercel deploy
 * that it fails with "Cannot find module playwright-core/browsers.json" even with
 * outputFileTracingIncludes, because Next's file-tracing (under Turbopack) doesn't reliably copy
 * every non-JS asset a package loads dynamically. Puppeteer + the "-min"/remote-fetch chromium
 * variant sidesteps that class of bundling problem entirely, at the cost of a slower cold start.
 * Self-hosted/local-network: the full `puppeteer` package's own bundled Chrome — it downloads at
 * install time, no extra setup needed on that machine.
 */
async function launchBrowser(): Promise<Browser> {
  if (process.env.VERCEL) {
    const chromium = (await import('@sparticuz/chromium-min')).default;
    const puppeteer = await import('puppeteer-core');
    return puppeteer.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: await chromium.executablePath(CHROMIUM_PACK_URL),
      headless: true,
    });
  }
  const puppeteer = await import('puppeteer');
  const browser = await puppeteer.launch({ headless: true });
  return browser as unknown as Browser;
}

export async function renderPdf(url: string, cookieHeader?: string): Promise<Buffer> {
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    if (cookieHeader) {
      // Forward the caller's session cookie so the print-only route passes the auth middleware.
      const target = new URL(url);
      const cookies = cookieHeader
        .split(';')
        .map((pair) => {
          const [name, ...rest] = pair.trim().split('=');
          return { name, value: rest.join('='), domain: target.hostname, path: '/' };
        })
        .filter((c) => c.name);
      await page.setCookie(...cookies);
    }
    await page.goto(url, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0.6in', bottom: '0.6in', left: '0.6in', right: '0.6in' },
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
