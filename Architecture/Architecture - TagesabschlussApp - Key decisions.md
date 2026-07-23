---
date: 2026-07-23
type: adr
decision: "Key architectural decisions for the Tagesabschluss-App, from code (no git history yet)"
status: accepted
project: "[[Tagesabschluss-App]]"
scanned-commit: none
tags: [adr, decision, tagesabschlussapp, apps]
ai-first: true
---

## For future Claude
Directional decisions for the Tagesabschluss-App, read from the working tree on 2026-07-23. There is no git history yet, so these come from code comments and structure rather than commit messages; each cites the file it is grounded in. Part of [[Architecture - TagesabschlussApp - Overview]].

<!-- @generated:start -->

## Decisions

### Cash formulas ported verbatim from a prototype - do not "improve"
- Context: the reconciliation math already existed and was trusted in a prototype HTML (`design/.../Tagesabschluss Industry.dc.html`).
- Choice: port `calcKasse` exactly and freeze it; the code comment forbids changing it without re-verifying against the sample PDF (`screenshots/pdf-protokoll.png`).
- Evidence: `lib/calc.ts` header comments.

### Single shared-password gate, not per-user accounts
- Context: a shop-floor device used by whoever is on shift; individual identity is captured per count ("Gezaehlt von"), not per login.
- Choice: one `APP_PASSWORD`; an HMAC-signed `ta_session` token (60d) is the only credential. Individual accountability lives in the data (`mit`, `updatedBy`, `kon`), not in auth.
- Evidence: `lib/auth.ts`, `middleware.ts`.

### HMAC via Web Crypto (not node:crypto) for Edge + Node portability
- Context: the auth check runs in Next.js Edge middleware but also in Node for self-hosted/local deploys.
- Choice: sign/verify with `crypto.subtle` HMAC-SHA256 so the same code runs unmodified in both runtimes; constant-time comparisons throughout.
- Evidence: `lib/auth.ts` top comment.

### Its own PostgreSQL database (unlike the sibling apps)
- Context: a daily closing is persistent, multi-user, day-over-day state - not a one-shot form submission.
- Choice: PostgreSQL via Prisma with day/register models and per-register carry-over, rather than the Retouren-/Service-App pattern of reading BigQuery and writing to Asana only.
- Evidence: `prisma/schema.prisma`, `lib/day.ts`. See [[Architecture - TagesabschlussApp - data model]].

### Server-side PDF, re-rendered from the DB
- Context: the emailed protocol must match stored truth, not whatever the client last calculated.
- Choice: on send, mint a 60s PDF token and have Playwright load the server's own `/pdf/[id]` page; the print route bypasses the login gate only via that token. Vercel uses `@sparticuz/chromium`, self-hosted uses full `playwright`.
- Evidence: `app/api/day/[id]/send/route.ts`, `lib/pdf/render.ts`, `lib/auth.ts` (`createPdfToken`).

### Email and Asana are non-blocking, with dry-run fallbacks
- Context: the flow must be testable before SMTP/Asana credentials exist and must never fail the closing over a side effect.
- Choice: email dry-runs (structured log) when SMTP is unset; Asana is a no-op without a token; both are wrapped so a failure never blocks marking the day sent.
- Evidence: `lib/email/send.ts`, `lib/asana.ts`, `app/api/day/[id]/send/route.ts`.

### Europe/Berlin day boundary, not server UTC
- Context: on UTC-run serverless, "today" can roll a day early for a German store.
- Choice: compute the calendar date in `Europe/Berlin` (`lib/day.todayDateOnly`).
- Evidence: `lib/day.ts`.

### Send-lock rules: counters and control block; a difference only flags
- Context: a closing should not be sent unfinished, but a real cash discrepancy must still be recordable.
- Choice: `validateSend` blocks if any Kasse lacks "Gezaehlt von" or if Kontrolle/Leitung is unset; a non-zero Differenz is surfaced but never blocks.
- Evidence: `lib/calc.validateSend`.

## Known issues / TBD (as of 2026-07-23)
- Dependency manifest incomplete: `package.json` declares only next/react/react-dom; prisma, react-email, nodemailer, playwright, and vitest are imported but not declared. A clean install would break the build. (Evidence: `package.json` vs the import graph.)
- No git history yet (branch `main` has no commits) - nothing is version-pinned.
- Asana integration is explicitly "optional and undecided by the team" (`lib/asana.ts` comment).

## Sources (verbatim, as of 2026-07-23)
- `lib/calc.ts`, `lib/auth.ts`, `lib/day.ts`, `lib/pdf/render.ts`, `lib/email/send.ts`, `lib/asana.ts`, `middleware.ts`, `app/api/day/[id]/send/route.ts`, `prisma/schema.prisma` (all read in full)
- `package.json` (dependency manifest)
<!-- @generated:end -->

<!-- @user:start -->
<!-- @user:end -->
