---
date: 2026-07-23
type: architecture-module
project: "[[Tagesabschluss-App]]"
module: app
path: app
scanned-commit: none
tags: [architecture, tagesabschlussapp, apps]
ai-first: true
---

## For future Claude
Module note for `app/` in the Tagesabschluss-App, scanned from the working tree on 2026-07-23 (no git history yet). App Router pages and the API that backs the daily closing. Part of [[Architecture - TagesabschlussApp - Overview]].

<!-- @generated:start -->

## Role in the whole
`app/` is the entry surface. Pages render [[Architecture - TagesabschlussApp - components]]; the `/api/*` handlers are thin wrappers over [[Architecture - TagesabschlussApp - lib]] and Prisma. All routes except `/login` and `/api/login` are gated by Edge `middleware.ts` (see decisions).

## Pages
- `/login` (`login/page.tsx`) - shared-password gate.
- `/` (`page.tsx`, `layout.tsx`, `globals.css`) - today's closing: the three Kasse forms, team and send dialogs.
- `/pdf/[closingId]` (`pdf/[closingId]/page.tsx`) - print-only protocol page; loaded by Playwright with a short-lived token, not a login session.

## API route handlers (`app/api/*`)
- `today` - get-or-create today's closing (`lib/day.getOrCreateToday`).
- `day/[id]` - read/update a closing; `day/[id]/send` - the full send pipeline (validate -> PDF -> Asana -> email -> mark sent); `day/[id]/new-day` - roll to a new day.
- `kasse/[id]` and `kasse/[id]/counts` - per-register updates (figures and the 15 denomination counts), used by the debounced autosave.
- `mitarbeiter` and `mitarbeiter/[id]` - staff list CRUD (the "Gezaehlt von" / Kontrolle names).
- `login` - verify the password, issue the session cookie.

## Depends on
- [[Architecture - TagesabschlussApp - lib]] and Prisma for all logic.
- `middleware.ts` (Edge runtime) for the auth gate on every non-public route.

## Sources (verbatim, as of 2026-07-23)
- `Arbeit/Apps/TagesabschlussApp/app/**` file listing
- `middleware.ts`, `app/api/day/[id]/send/route.ts` (read in full)
<!-- @generated:end -->

<!-- @user:start -->
<!-- @user:end -->
