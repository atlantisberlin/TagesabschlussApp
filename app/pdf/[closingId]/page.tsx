import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { buildClosingSummary } from '@/lib/summary';
import { EIN, AUS, EC, DENOMS, KASSE_NAMES } from '@/lib/denoms';
import { fmt } from '@/lib/format';

export const dynamic = 'force-dynamic';

function formatDateLong(d: Date): string {
  return new Intl.DateTimeFormat('de-DE', { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Europe/Berlin' }).format(d);
}
function formatTime(d: Date | null): string {
  if (!d) return '—';
  return new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }).format(d) + ' Uhr';
}

export default async function PdfPage({ params }: { params: Promise<{ closingId: string }> }) {
  const { closingId } = await params;
  const day = await prisma.dailyClosing.findUnique({ where: { id: closingId }, include: { kassen: true } });
  if (!day) notFound();

  const summary = buildClosingSummary(day);
  const dateLabel = formatDateLong(day.date);

  return (
    <div className="max-w-[900px] mx-auto p-10 text-[13px] text-text" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
      <div className="flex justify-between items-end border-b-2 border-text pb-3">
        <div>
          <div className="font-heading text-[11px] uppercase tracking-[0.1em] text-accent-700">Atlantis Berlin</div>
          <h1 className="text-[30px]">Tagesabschluss</h1>
        </div>
        <div className="text-right text-[12px] text-neutral-700">
          <div>{dateLabel}</div>
          <div>
            Erstellt {formatTime(day.createdAt)} · {day.sentAt ? `Gesendet ${formatTime(day.sentAt)}` : 'Noch nicht gesendet'}
          </div>
          <div>Beleg-Nr. {day.belegNr ?? '—'}</div>
        </div>
      </div>

      <div className="flex gap-8 text-[12px] mt-3">
        <div>
          <strong>Gezählt von:</strong> {summary.zaehlerAnzeige}
        </div>
        <div>
          <strong>Kontrolle:</strong> {summary.kontrolleAnzeige}
        </div>
        <div>
          <strong>Status:</strong> {summary.alleAusgeglichen ? 'Alle Kassen ausgeglichen' : 'Kontrolle nötig'} — Differenz{' '}
          {summary.fmt.diff}
        </div>
      </div>

      <h2 className="font-heading text-[14px] uppercase tracking-[0.08em] text-accent-700 mt-6 mb-2">Übersicht aller Kassen</h2>
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr>
            {['Kasse', 'Bargeld gezählt', 'EC-Gerät', 'Summe Kasse', 'IST', 'SOLL', 'Differenz', 'Bankeinzahlung', 'Neuer Bestand'].map(
              (h) => (
                <th key={h} className="text-left uppercase text-[10px] tracking-[0.06em] text-neutral-600 border-b border-text py-1 pr-3">
                  {h}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {summary.kassen.map((k) => (
            <tr key={k.index}>
              <td className="py-1 pr-3 border-b border-neutral-300">{k.name}</td>
              <td className="py-1 pr-3 border-b border-neutral-300 tabular-nums">{k.fmt.sumBar}</td>
              <td className="py-1 pr-3 border-b border-neutral-300 tabular-nums">{k.fmt.ecGesamt}</td>
              <td className="py-1 pr-3 border-b border-neutral-300 tabular-nums">{k.fmt.summeKasse}</td>
              <td className="py-1 pr-3 border-b border-neutral-300 tabular-nums">{k.fmt.ist}</td>
              <td className="py-1 pr-3 border-b border-neutral-300 tabular-nums">{k.fmt.soll}</td>
              <td className="py-1 pr-3 border-b border-neutral-300 tabular-nums">{k.fmt.diff}</td>
              <td className="py-1 pr-3 border-b border-neutral-300 tabular-nums">{k.fmt.bank}</td>
              <td className="py-1 pr-3 border-b border-neutral-300 tabular-nums">{k.fmt.neuer}</td>
            </tr>
          ))}
          <tr className="font-bold">
            <td className="py-1 pr-3">Gesamt</td>
            <td className="py-1 pr-3 tabular-nums">{summary.fmt.sumBar}</td>
            <td className="py-1 pr-3 tabular-nums">{summary.fmt.ecGesamt}</td>
            <td className="py-1 pr-3 tabular-nums">{summary.fmt.summeKasse}</td>
            <td className="py-1 pr-3 tabular-nums">{summary.fmt.ist}</td>
            <td className="py-1 pr-3 tabular-nums">{summary.fmt.soll}</td>
            <td className="py-1 pr-3 tabular-nums">{summary.fmt.diff}</td>
            <td className="py-1 pr-3 tabular-nums">{summary.fmt.bank}</td>
            <td className="py-1 pr-3 tabular-nums">{summary.fmt.neuer}</td>
          </tr>
        </tbody>
      </table>

      {summary.kassen.map((k) => {
        const nonZeroCounts = k.counts
          .map((count, i) => ({ count, denom: DENOMS[i] }))
          .filter((c) => c.count > 0);
        return (
          <div key={k.index} className="mt-6" style={{ breakInside: 'avoid' }}>
            <h2 className="font-heading text-[14px] uppercase tracking-[0.08em] text-accent-700 mb-2">{k.name} — Detail</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="text-[10px] uppercase tracking-[0.06em] text-neutral-600 mb-1">Stückelung (nur gezählte Werte)</div>
                {nonZeroCounts.length === 0 ? (
                  <p className="text-[12px] text-neutral-600">Keine Bewegungen. Bestand gezählt: {k.fmt.sumBar}.</p>
                ) : (
                  <table className="w-full border-collapse text-[12px]">
                    <thead>
                      <tr>
                        <th className="text-left border-b border-text py-1">Nennwert</th>
                        <th className="text-right border-b border-text py-1">Stück</th>
                        <th className="text-right border-b border-text py-1">Betrag</th>
                      </tr>
                    </thead>
                    <tbody>
                      {nonZeroCounts.map((c) => (
                        <tr key={c.denom}>
                          <td className="py-0.5 border-b border-neutral-300">{fmt(c.denom)}</td>
                          <td className="py-0.5 border-b border-neutral-300 text-right tabular-nums">{c.count}</td>
                          <td className="py-0.5 border-b border-neutral-300 text-right tabular-nums">{fmt(c.count * c.denom)}</td>
                        </tr>
                      ))}
                      <tr className="font-bold">
                        <td className="py-1" colSpan={2}>
                          Summe Bargeld gezählt
                        </td>
                        <td className="py-1 text-right tabular-nums">{k.fmt.sumBar}</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.06em] text-neutral-600 mb-1">Einnahmen &amp; Ausgaben (Kassensystem)</div>
                <table className="w-full border-collapse text-[12px] mb-4">
                  <tbody>
                    {EIN.map(([key, label]) => (
                      <tr key={key}>
                        <td className="py-0.5 border-b border-neutral-300">{label}</td>
                        <td className="py-0.5 border-b border-neutral-300 text-right tabular-nums">{fmt(Number(k.raw[key]))}</td>
                      </tr>
                    ))}
                    {AUS.map(([key, label]) => (
                      <tr key={key}>
                        <td className="py-0.5 border-b border-neutral-300">{label}</td>
                        <td className="py-0.5 border-b border-neutral-300 text-right tabular-nums">{fmt(Number(k.raw[key]))}</td>
                      </tr>
                    ))}
                    <tr>
                      <td className="py-0.5 border-b border-neutral-300">Anfangsbestand (Bar)</td>
                      <td className="py-0.5 border-b border-neutral-300 text-right tabular-nums">{fmt(k.raw.anfang)}</td>
                    </tr>
                  </tbody>
                </table>
                <div className="text-[10px] uppercase tracking-[0.06em] text-neutral-600 mb-1">EC-Terminal-Abschluss (laut Bon)</div>
                <table className="w-full border-collapse text-[12px]">
                  <tbody>
                    {EC.map(([key, label]) => (
                      <tr key={key}>
                        <td className="py-0.5 border-b border-neutral-300">{label}</td>
                        <td className="py-0.5 border-b border-neutral-300 text-right tabular-nums">{fmt(Number(k.raw[key]))}</td>
                      </tr>
                    ))}
                    <tr className="font-bold">
                      <td className="py-1">EC-Gerät gesamt</td>
                      <td className="py-1 text-right tabular-nums">{k.fmt.ecGesamt}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })}

      <div className="grid grid-cols-3 gap-6 mt-10">
        <div className="border-t border-text pt-1 text-[11px]">
          Unterschrift {KASSE_NAMES[0]}
          <br />
          {summary.kassen[0]?.mit ?? ''}
        </div>
        <div className="border-t border-text pt-1 text-[11px]">Unterschrift {KASSE_NAMES[1]} / {KASSE_NAMES[2]}</div>
        <div className="border-t border-text pt-1 text-[11px]">Kontrolle / Leitung</div>
      </div>

      <p className="text-[10px] text-neutral-600 mt-6">
        Automatisch erstellt aus dem digitalen Tagesabschluss · Atlantis Berlin · Versand an{' '}
        {process.env.EMAIL_RECIPIENT_PROD || 'buchhaltung@atlantis-berlin.de'} (Testlauf:{' '}
        {process.env.EMAIL_RECIPIENT_TEST || 'erik.fritsche@atlantis-berlin.de'})
      </p>
    </div>
  );
}
