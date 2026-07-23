import type { Browser } from 'playwright-core';

/**
 * On Vercel: playwright-core + @sparticuz/chromium's compressed serverless binary (no browser
 * download needed at build time). Self-hosted/local-network: the full `playwright` package's own
 * bundled Chromium — run `npx playwright install chromium` once on that machine after `npm install`.
 */
async function launchBrowser(): Promise<Browser> {
  if (process.env.VERCEL) {
    const chromium = (await import('@sparticuz/chromium')).default;
    const { chromium: playwrightChromium } = await import('playwright-core');
    return playwrightChromium.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: true,
    });
  }
  const { chromium: playwrightChromium } = await import('playwright');
  return playwrightChromium.launch({ headless: true });
}

export async function renderPdf(url: string, cookieHeader?: string): Promise<Buffer> {
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext();
    if (cookieHeader) {
      // Forward the caller's session cookie so the print-only route passes the auth middleware.
      const target = new URL(url);
      const cookies = cookieHeader.split(';').map((pair) => {
        const [name, ...rest] = pair.trim().split('=');
        return { name, value: rest.join('='), domain: target.hostname, path: '/' };
      });
      await context.addCookies(cookies.filter((c) => c.name));
    }
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });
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
