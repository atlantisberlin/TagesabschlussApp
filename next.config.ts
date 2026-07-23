import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Playwright/Chromium as real dependencies in the serverless bundle rather than
  // webpack-bundled — they ship native binaries that must stay on disk as-is (see lib/pdf/render.ts).
  serverExternalPackages: ['playwright-core', 'playwright', '@sparticuz/chromium'],
};

export default nextConfig;
