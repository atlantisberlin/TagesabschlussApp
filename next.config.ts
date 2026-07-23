import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Playwright/Chromium as real dependencies in the serverless bundle rather than
  // webpack-bundled — they ship native binaries that must stay on disk as-is (see lib/pdf/render.ts).
  serverExternalPackages: ['playwright-core', 'playwright', '@sparticuz/chromium'],
  // serverExternalPackages alone isn't enough: Next's file-tracing only copies files it can
  // statically detect, and playwright-core loads browsers.json and other assets dynamically —
  // without this, the deployed function is missing them (P.S. confirmed by a live Vercel test:
  // "Cannot find module '.../playwright-core/browsers.json'").
  outputFileTracingIncludes: {
    '/api/day/[id]/send': ['./node_modules/playwright-core/**', './node_modules/@sparticuz/chromium/**'],
  },
};

export default nextConfig;
