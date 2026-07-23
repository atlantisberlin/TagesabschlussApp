# Handoff: Digitaler Tagesabschluss — Atlantis Berlin

## Overview
Digitales Kassen-Tagesabschluss-Formular für 3 Kassen (Ersatz für ein Google Sheet). Mitarbeiter zählen Bargeld je Kasse, gleichen EC-Terminal-Bons ab, sehen die IST/SOLL-Differenz live und senden den Abschluss als PDF + E-Mail an die Buchhaltung (buchhaltung@atlantis-berlin.de). Bestände werden zum Folgetag übernommen.

## About the Design Files
Die Dateien in diesem Paket sind **Design-Referenzen in HTML** — Prototypen, die Aussehen und Verhalten zeigen, KEIN Produktionscode. Aufgabe: diese Designs in der Zielumgebung des Teams nachbauen (z. B. als kleine Web-App mit Backend). Existiert noch keine Umgebung, empfiehlt sich eine schlanke Lösung (z. B. React/Vue + kleines Backend oder ein Shopware-/Intranet-Modul), da E-Mail-Versand, PDF-Erzeugung und geräteübergreifende Speicherung serverseitig gebraucht werden.

## Fidelity
**High-fidelity.** Der Hauptprototyp (Industry-Design) ist final in Farben, Typografie, Abständen und Interaktionen und soll pixelgenau umgesetzt werden. Die 3 Alternativ-Designs (Broadsheet/Classical/Modernist) sind verworfene Richtungen, nur als Kontext beigelegt.

## Screens / Views

### 1. Tagesabschluss-Formular (Tagesabschluss Industry.dc.html — HAUPTDATEI)
- **Zweck:** Tägliche Kassenzählung und Abschluss, eine Ansicht pro Kasse (Umschalter oben).
- **Layout:** Max. 1080px zentriert, Padding 36/32px. Header mit Marke + Titel + Datum + Status-Tag + "Neuen Tag starten" (Ghost-Button). Darunter Segmented Control (Kasse 1/2/3, je mit Status-Punkt: grau = ausgeglichen, rotton = Differenz). Hauptbereich: 2-spaltiges Grid (gap 20px):
  - **Links — Karte "Stückelung":** hervorgehobene Box "Anfangsbestand (Bar)" (Hintergrund accent-100 #eef6ff, Border accent-300, Tag "vom Vortag" wenn übernommen), darunter 15 Zeilen Nennwert (500 € … 0,01 €) mit Stück-Eingabe und berechnetem Betrag, Summenzeile, darunter Feld **"Gezählt von — Kasse N"** (Pflicht, PRO KASSE).
  - **Rechts — 3 Karten:** "Einnahmen & Ausgaben" (Gruppen "+ Einnahmen" / "− Ausgaben" mit Zwischensummen; Ausgaben-Zeilen eingerückt, Hintergrund 3% Text-Tint), "EC-Terminal-Abschluss" (Girocard/Mastercard/Visa/Sonstige + Gesamt + Abgleich-Tag), "Ergebnis" (Bargeld gezählt, EC gesamt, Summe Kasse, IST, SOLL; Differenz groß 30px + Tag "ausgeglichen"/"Kontrolle nötig").
- Unten volle Breite: Karte "Abschluss & Freigabe" — Bankeinzahlung (Eingabe), Neuer Kassenbestand (berechnet), **Kontrolle/Leitung (EINMAL, gilt für alle Kassen)**, Button "Team verwalten", Fußzeile mit Versandhinweis + Buttons "Als PDF speichern" (secondary) und "An Buchhaltung senden" (primary).
- **Karten:** Industry-"Blueprint"-Stil — transparent, 1px Hairline-Border, quadratische Ecken, "+"-Registrierungsmarken an allen 4 Ecken.

### 2. Senden-Dialog
Modal (520px): pro Kasse Zeile mit Name des Zählers, Differenz, Status-Tag; Zeile Kontrolle/Leitung; Sperr-Logik: Senden deaktiviert bis jede Kasse einen Zähler UND die Kontrolle einen Namen hat (Fehlgrund wird angezeigt). Bestätigung löst Versand aus und merkt die neuen Bestände für den Folgetag.

### 3. Team-Dialog
Modal (420px): Liste der Mitarbeiter mit "Entfernen", Eingabefeld + "Hinzufügen". Namen erscheinen in allen Auswahlfeldern und werden persistiert (im Prototyp: localStorage 'ta_mitarbeiter'; produktiv: Datenbank).

### 4. PDF-Protokoll (Tagesabschluss PDF.html)
Druckfertiges A4/Letter-Protokoll: Kopf mit Marke/Datum/Beleg-Nr., Übersichtstabelle aller 3 Kassen (Bargeld, EC, Summe, IST, SOLL, Differenz, Bankeinzahlung, Neuer Bestand + Gesamtzeile), Kasse-1-Detail (Stückelung + Einnahmen/Ausgaben + EC-Abgleich), Unterschriftslinien (Kasse 1, Kasse 2/3, Kontrolle). Produktiv: serverseitig generieren und an die Mail anhängen.

### 5. Buchhaltungs-E-Mail (Tagesabschluss Mail.html)
600px-Tabellen-Layout, e-mail-client-sicher (nur Inline-Styles, keine Webfonts): dunkler Header, Status-Banner "ALLE KASSEN AUSGEGLICHEN", Zusammenfassungstabelle (3 Kassen: Summe + Differenz + Gesamtzeile), Bankeinzahlung/Neuer Bestand, PDF-Anhang-Hinweis, Button "Asana-Aufgabe öffnen" (Platzhalter-URL https://app.asana.com/0/0/TASK_ID_TAGESABSCHLUSS/f — Task-ID beim Versand einsetzen), Footer. Empfänger produktiv: buchhaltung@atlantis-berlin.de; Testlauf: erik.fritsche@atlantis-berlin.de.

## Interactions & Behavior
- Alle Summen (Betrag je Nennwert, Summe Bargeld, EC gesamt, Zwischensummen, IST, SOLL, Differenz, Neuer Kassenbestand) berechnen live bei jeder Eingabe.
- Deutsche Zahlformate: Eingabe "1.245,50" bzw. "1245,50" akzeptieren; Anzeige immer "1.245,50 €"; tabellarische Ziffern (font-variant-numeric: tabular-nums).
- Differenz-Toleranz: |diff| < 0,005 € gilt als ausgeglichen.
- EC-Abgleich: EC-Gerät gesamt vs. (Einnahmen − Ausgaben der Kartenzahlarten); bei Abweichung Warn-Tag mit Betrag.
- Kassen-Umschalter wechselt den kompletten Formularzustand; Eingaben aller Kassen bleiben erhalten.
- "Neuen Tag starten": speichert neue Bestände als Anfangsbestand des Folgetags, leert alle Bewegungen, Status zurück auf "Entwurf".
- "An Buchhaltung senden": Validierung (s. Dialog), danach Status-Tag "Gesendet HH:MM Uhr"; produktiv: PDF generieren, Mail senden, Datensatz sperren/archivieren, Asana-Aufgabe verknüpfen.
- Hover/Active/Focus: aus dem Design-System (Akzent-Ramp-Steps, focus-visible 2px Akzent-Outline) — s. styles.css.

## State Management
- Pro Kasse: counts[15] (Stück je Nennwert), einBar/einEC/einVisa/einMC, ausBar/ausEC/ausVisa/ausMC, anfang, ecGiro/ecMC/ecVisa/ecSonst, bank, mit (Zähler).
- Global: aktive Kasse, kontrolleur (einer für alle), mitarbeiter[], sent/sentTime, datum, carried (Bestand übernommen).
- Persistenz im Prototyp (localStorage, produktiv durch DB ersetzen): 'ta_day' (kompletter Tageszustand, key-Datum), 'ta_carry' ({date, neuer[3]} für Folgetag), 'ta_mitarbeiter' (Namensliste).

## Design Tokens (Industry Design System)
Vollständig in design-system/styles.css (CSS Custom Properties, mit 100–900-Ramps). Kernwerte:
- Hintergrund #f2f2f3, Fläche #e9e9ea, Text #1d1f20, Akzent (Stahlblau) #5980a6, Akzent-700 #3c5877, Divider = 16% Text-Tint.
- Fonts: Barlow Condensed (600) für Überschriften/Buttons, Barlow (400/500/700) für Text — Google Fonts.
- Radius: 0 auf Karten/Buttons/Inputs (Blueprint-Regel), Basis-Schrift 15px/1.55.
- Icons: Lucide, stroke-width 1.5.
- Karten/Buttons: quadratisch, hairline; einziger gefüllter Akzent = Primary Button.

## Assets
Keine Bilder. Alles CSS/HTML; Fonts via Google Fonts (@import in styles.css).

## Files
- Tagesabschluss Industry.dc.html — Hauptprototyp (Template + Logikklasse; Logik in <script data-dc-script>, gut lesbare Berechnungen)
- Tagesabschluss PDF.html + doc-page.js — druckfertiges Protokoll
- Tagesabschluss Mail.html — versandfertige E-Mail (Inline-Styles)
- Tagesabschluss Kassenbuch.html — gebündelte Offline-Version des Prototyps (Referenz, wie es sich anfühlen soll)
- design-system/styles.css + design-system/readme.md — Industry Design System (Tokens, Komponentenklassen, Regeln)
- alternativen/ — verworfene Design-Richtungen (Broadsheet, Classical, Modernist) als Kontext
