---
date: 2026-07-23
type: architecture-module
project: "[[Tagesabschluss-App]]"
module: lib
path: lib
scanned-commit: none
tags: [architecture, tagesabschlussapp, apps]
ai-first: true
---

## For future Claude
Module note for `lib/` in the Tagesabschluss-App, scanned from the working tree on 2026-07-23 (no git history yet). This is the domain core: the cash math, the day lifecycle, auth, and the PDF/email/Asana outputs. Part of [[Architecture - TagesabschlussApp - Overview]].

<!-- @generated:start -->

## Role in the whole
`lib/` holds all logic behind thin API routes ([[Architecture - TagesabschlussApp - app]]) and UI ([[Architecture - TagesabschlussApp - components]]). It owns the two things that make this app more than a form: the reconciliation math and the send pipeline.

## Key files
- `calc.ts` - the cash formulas. `calcKasse` computes `sumBar, ecGesamt, ein, aus, ist, soll, diff, ecDiff, neuer` per register; `validateSend` gates sending; `BALANCE_TOLERANCE = 0.005`. The header comment states these are ported verbatim from a prototype (`Tagesabschluss Industry.dc.html`) and must be re-verified against the PDF sample before any change.
- `day.ts` - `getOrCreateToday` lazily creates today's `DailyClosing` (3 Kassen) carrying each register's previous `neuer` into the new `anfang`; `todayDateOnly` pins "today" to Europe/Berlin, not server UTC.
- `denoms.ts` - the 15 denominations and the EC/EIN/AUS field code constants (denominations are a code constant, not stored per row).
- `auth.ts` - `checkPassword` (constant-time), `createSessionToken`/`verifySessionToken` (HMAC-SHA256 via Web Crypto, `ta_session` cookie, 60d), and short-lived `createPdfToken`/`verifyPdfToken` (60s) for the server's own PDF render.
- `db.ts` - the Prisma client singleton.
- `summary.ts` - `buildClosingSummary` builds the totals used by the PDF and email.
- `pdf/render.ts` - Playwright launcher (Vercel: `@sparticuz/chromium`; else full `playwright`); `pdf/belegNr.ts` - receipt number.
- `email/send.ts` - nodemailer SMTP send with dry-run fallback; `email/recipient.ts` - resolves test vs prod recipient.
- `asana.ts` - optional Asana task creation.
- Helpers: `format.ts`, `cn.ts`, `types.ts`, `useDebouncedSave.ts` (debounced autosave hook).
- Tests: `calc.test.ts`, `format.test.ts` (vitest).

## Depends on
- `@prisma/client` (Postgres), `playwright-core`/`playwright`/`@sparticuz/chromium`, `nodemailer`, `@react-email/render` (used by the send route with the template), Web Crypto (`crypto.subtle`).
- Env: `DATABASE_URL`, `APP_PASSWORD`, `APP_SECRET`, `SMTP_*`, `EMAIL_MODE` + `EMAIL_RECIPIENT_TEST`/`EMAIL_RECIPIENT_PROD`, `ASANA_TOKEN`/`ASANA_PROJECT_GID`, `VERCEL` (`.env.example`).

## Sources (verbatim, as of 2026-07-23)
- `Arbeit/Apps/TagesabschlussApp/lib/**` file listing
- `lib/calc.ts`, `lib/day.ts`, `lib/auth.ts`, `lib/pdf/render.ts`, `lib/email/send.ts`, `lib/asana.ts` (read in full)
<!-- @generated:end -->

<!-- @user:start -->
<!-- @user:end -->
