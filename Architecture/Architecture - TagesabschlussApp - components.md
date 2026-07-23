---
date: 2026-07-23
type: architecture-module
project: "[[Tagesabschluss-App]]"
module: components
path: components
scanned-commit: none
tags: [architecture, tagesabschlussapp, apps]
ai-first: true
---

## For future Claude
Module note for `components/` in the Tagesabschluss-App, scanned from the working tree on 2026-07-23 (no git history yet). The Kasse form, the dialogs, and a small in-repo design system. Part of [[Architecture - TagesabschlussApp - Overview]].

<!-- @generated:start -->

## Role in the whole
`components/` is the UI rendered by `app/` pages. It talks to the API via the debounced-autosave hook (`lib/useDebouncedSave`), so figures persist to Postgres as the user types rather than on an explicit save.

## Feature components
- `KasseForm.tsx` - one register's form: 15 denomination counts, cash in/out, card totals, bank deposit, and the live Ist/Soll/Differenz readout (from `lib/calc`).
- `TeamDialog.tsx` - manage the `Mitarbeiter` list and pick "Gezaehlt von" per Kasse.
- `SendDialog.tsx` - the send/lock flow; mirrors `lib/calc.validateSend` (blocks on missing counters or missing Kontrolle; a non-zero Differenz is only flagged).

## Design system (`components/ds/`)
An in-repo primitive set - `Button`, `Card`, `Dialog`, `Field`, `SegmentedControl`, `Table`, `Tag`, plus `Blueprint`. It derives from the design handoff under `design/extracted/design_handoff_tagesabschluss/` (design-system/styles.css and the HTML alternatives broadsheet/classical/modernist).

## Depends on
- [[Architecture - TagesabschlussApp - lib]] (`calc`, `useDebouncedSave`, `format`, `cn`, `denoms`, `types`).
- Tailwind v4.

## Sources (verbatim, as of 2026-07-23)
- `Arbeit/Apps/TagesabschlussApp/components/**` file listing
- `design/extracted/design_handoff_tagesabschluss/` (design-system source)
<!-- @generated:end -->

<!-- @user:start -->
<!-- @user:end -->
