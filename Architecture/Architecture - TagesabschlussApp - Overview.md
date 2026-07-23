---
date: 2026-07-23
type: architecture-overview
project: "[[Tagesabschluss-App]]"
stack: [TypeScript, "Next.js 16", "React 19", "Tailwind v4", "PostgreSQL", "Prisma", "react-email", nodemailer, "Playwright", vitest]
scanned-commit: none
tags: [architecture, tagesabschlussapp, apps]
ai-first: true
---

## For future Claude
Architecture overview of the Tagesabschluss-App (`Arbeit/Apps/TagesabschlussApp`), Atlantis' end-of-day cash-register closing and reconciliation tool, scanned from the working tree on 2026-07-23. There is NO git history yet (branch `main` has no commits), so `scanned-commit` is "none" - the docs reflect the on-disk working tree at that date. Unlike the Retouren-App and Service-App, this app is backed by its own PostgreSQL database (Prisma) and renders a PDF via Playwright. Two caveats worth knowing: (1) `package.json` declares only next/react/react-dom while the code imports prisma, react-email, nodemailer, playwright, and vitest - the dependency manifest is incomplete as of the scan; (2) the core cash formulas are ported verbatim from a prototype HTML and must not be "improved" without re-verifying. Module detail is in the linked notes; decisions in [[Architecture - TagesabschlussApp - Key decisions]].

<!-- @generated:start -->

## What it is
A single-store, single-password web app for the daily cash closing ("Tagesabschluss"). Staff count each of up to three registers (Kassen), enter cash in/out and card takings, and the app computes the Ist/Soll/Differenz per register, carries the closing balance to the next day, then on "Senden" produces an A4 PDF protocol, emails it (PDF attached), and optionally files an Asana task.

Routes (App Router):

| Route | Purpose |
|---|---|
| `/login` | Shared-password gate |
| `/` | Today's closing - the Kasse forms, team dialog, send dialog |
| `/pdf/[closingId]` | Print-only page that Playwright renders to PDF |

## Stack
- Next.js 16.2.11 (App Router), React 19.2.4, TypeScript 5, Tailwind v4.
- Data: PostgreSQL via Prisma (`@prisma/client`); schema in `prisma/schema.prisma`.
- PDF: Playwright renders the `/pdf/[id]` page to A4. On Vercel it uses `playwright-core` + `@sparticuz/chromium` (serverless binary); self-hosted uses the full `playwright` bundled Chromium (`lib/pdf/render.ts`).
- Email: `@react-email/components` + `@react-email/render` build the HTML (`emails/tagesabschluss.tsx`); `nodemailer` sends via SMTP (`lib/email/send.ts`).
- Tasks: Asana REST API (optional, `lib/asana.ts`).
- Tests: `vitest` (`lib/calc.test.ts`, `lib/format.test.ts`, `vitest.config.ts`).

Dependency-manifest caveat: at scan time `package.json` lists only `next`, `react`, `react-dom`. The packages above are installed in `node_modules` and imported by the code but are not declared in `package.json` (as of 2026-07-23). A clean `npm install` would not restore them - worth reconciling.

## Modules
- [[Architecture - TagesabschlussApp - lib]] (`lib/`) - the domain core: `calc` (the cash formulas), `day` (get-or-create today with carry-over), `auth` (password + HMAC session + PDF token), `pdf/`, `email/`, `asana`, `summary`, `denoms`, `format`, `db`.
- [[Architecture - TagesabschlussApp - app]] (`app/`) - App Router pages and the `/api/*` handlers (`today`, `day/[id]`, `day/[id]/send`, `day/[id]/new-day`, `kasse/[id]`, `kasse/[id]/counts`, `mitarbeiter`, `login`).
- [[Architecture - TagesabschlussApp - components]] (`components/`) - `KasseForm`, `SendDialog`, `TeamDialog`, and a small in-repo design system under `components/ds/`.
- [[Architecture - TagesabschlussApp - data model]] (`prisma/schema.prisma`) - `Mitarbeiter`, `DailyClosing`, `KasseEntry`.

## How a closing is sent
```mermaid
flowchart TD
    subgraph Client["Browser (shared store device)"]
        U[Staff]
    end
    subgraph App["TagesabschlussApp - Next.js 16"]
        MW[Edge middleware<br/>password gate]
        UI["/ - KasseForm x3 + SendDialog"]
        API["/api/* handlers"]
        CALC["lib/calc - Ist/Soll/Differenz"]
        SEND["/api/day/[id]/send"]
    end
    subgraph Infra["Data + output"]
        DB[(PostgreSQL<br/>via Prisma)]
        PDFP["/pdf/[id] rendered by Playwright"]
        MAIL[(SMTP - nodemailer)]
        ASANA[[Asana task - optional]]
    end

    U -->|"shared password (60d session)"| MW
    MW --> UI
    UI -->|"debounced autosave"| API
    API --> DB
    API --> CALC
    U -->|"Senden"| SEND
    SEND -->|"re-render from DB"| PDFP
    PDFP --> MAIL
    SEND --> MAIL
    SEND -.->|"optional"| ASANA
    SEND -->|"mark sent + belegNr"| DB
```

## The send flow (`app/api/day/[id]/send/route.ts`)
1. Validate: every Kasse must have a "Gezaehlt von", and a Kontrolle/Leitung must be set (`lib/calc.validateSend`). A non-zero Differenz is flagged, never blocked.
2. PDF: re-render straight from the DB (never trust client-cached calc) - mint a 60s PDF token, Playwright loads `/pdf/[id]?token=...`. If it fails, the send continues without the attachment.
3. Asana: optional and non-blocking (no-op without `ASANA_TOKEN`).
4. Email: react-email builds the HTML, nodemailer sends it (dry-run logged if SMTP is unset).
5. Mark sent: set `sent`, `sentAt`, `belegNr`, `asanaTaskId` on the `DailyClosing`.

## Personas
(confidence: speculation)
- Kassenpersonal / store staff - count the registers and enter the day's figures.
- Filialleitung / Kontrolle - the second signature ("Kontrolle / Leitung") required before sending.
- Buchhaltung / accounting - receives the emailed PDF protocol (the send recipient).

## Sources (verbatim, as of 2026-07-23)
- `Arbeit/Apps/TagesabschlussApp/prisma/schema.prisma`, `lib/calc.ts`, `lib/day.ts`, `lib/auth.ts`, `middleware.ts`, `lib/pdf/render.ts`, `lib/email/send.ts`, `lib/asana.ts`, `app/api/day/[id]/send/route.ts` (all read in full)
- `Arbeit/Apps/TagesabschlussApp/package.json` (declares only next/react - manifest caveat above)
- `emails/tagesabschluss.tsx` import line (`@react-email/components`)
- git: branch `main` has no commits as of 2026-07-23
<!-- @generated:end -->

<!-- @user:start -->
<!-- @user:end -->
