import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep puppeteer-core/@sparticuz/chromium-min external to the bundler rather than
  // webpack/turbopack-bundled (see lib/pdf/render.ts for why we ended up on this combination
  // instead of Playwright — Next's file-tracing didn't reliably include Playwright's assets).
  serverExternalPackages: ['puppeteer-core', 'puppeteer', '@sparticuz/chromium-min'],
};

export default nextConfig;
