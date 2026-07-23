---
date: 2026-07-23
type: architecture-module
project: "[[Tagesabschluss-App]]"
module: prisma
path: prisma/schema.prisma
scanned-commit: none
tags: [architecture, tagesabschlussapp, apps, data-model]
ai-first: true
---

## For future Claude
Data-model note for the Tagesabschluss-App, scanned from the working tree on 2026-07-23 (no git history yet). This app is the only one of the three Atlantis apps with its own database - PostgreSQL via Prisma. The schema is the source of truth for how a daily closing is stored. Part of [[Architecture - TagesabschlussApp - Overview]].

<!-- @generated:start -->

## Models (`prisma/schema.prisma`)

### Mitarbeiter
Staff who count/control a register. `id` (cuid), `name` (unique), `active` (default true), `createdAt`. Referenced by name (not FK) from `KasseEntry.mit` and `DailyClosing.kon`.

### DailyClosing
One row per calendar day. `id` (cuid), `date` (`@db.Date`, unique - one closing per day), `kon` (Kontrolle/Leitung name), `sent` + `sentAt`, `belegNr` (receipt number, set at send), `asanaTaskId`, timestamps, and `kassen: KasseEntry[]`. Indexed on `date`.

### KasseEntry
One row per register within a day (`@@unique([dailyClosingId, index])`; `index` 0/1/2 = Kasse 1/2/3, cascade-deleted with the day).
- `counts Int[]` - 15 piece-counts; the denomination values live in `lib/denoms.ts`, not per row.
- `anfang` - opening balance, carried from the previous day's `neuer` (0 on the first day).
- Cash: `einBar/einEC/einVisa/einMC`, `ausBar/ausEC/ausVisa/ausMC`.
- Cards: `ecGiro/ecMC/ecVisa/ecSonst`.
- `bank` - amount deposited to the bank.
- `mit` - "Gezaehlt von" (Mitarbeiter name); `updatedBy` + `updatedAt` - last editor, for auditing concurrent edits.

All money is `Decimal(10,2)`.

## How it is used
- `lib/day.getOrCreateToday` creates a `DailyClosing` with three `KasseEntry` rows, seeding each `anfang` from the prior day's per-register `neuer` (`lib/day.neuerBestandPerKasse` via `lib/calc`).
- `lib/calc.calcKasse` derives everything else at read time (nothing computed is stored except the carried `anfang`).
- The send route stamps `sent/sentAt/belegNr/asanaTaskId` on the `DailyClosing`.

## Depends on
- PostgreSQL, `@prisma/client`, `DATABASE_URL`. Prisma CLI is needed for migrations (`prisma` package - see the manifest caveat in [[Architecture - TagesabschlussApp - Overview]]).

## Sources (verbatim, as of 2026-07-23)
- `Arbeit/Apps/TagesabschlussApp/prisma/schema.prisma` (read in full)
- `lib/day.ts`, `lib/calc.ts` (read in full - carry-over + derivations)
<!-- @generated:end -->

<!-- @user:start -->
<!-- @user:end -->
