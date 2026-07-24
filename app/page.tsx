'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ds/Button';
import { Tag } from '@/components/ds/Tag';
import { Card, CardKicker } from '@/components/ds/Card';
import { Field, Input, Select } from '@/components/ds/Field';
import { SegmentedControl } from '@/components/ds/SegmentedControl';
import { KasseForm, type KasseDraft } from '@/components/KasseForm';
import { SendDialog } from '@/components/SendDialog';
import { TeamDialog } from '@/components/TeamDialog';
import { calcKasse, validateSend } from '@/lib/calc';
import { fmt, fmtPlain, parseDE } from '@/lib/format';
import { KASSE_NAMES } from '@/lib/denoms';
import { useDebouncedSave } from '@/lib/useDebouncedSave';
import type { ApiDailyClosing, ApiKasseEntry, Mitarbeiter } from '@/lib/types';

const POLL_MS = 20000;
const EMPFAENGER = process.env.NEXT_PUBLIC_EMPFAENGER || 'buchhaltung@atlantis-berlin.de';

function toDraft(k: ApiKasseEntry): KasseDraft {
  return {
    id: k.id,
    index: k.index,
    counts: k.counts.map(String),
    anfang: fmtPlain(Number(k.anfang)),
    mit: k.mit || '',
    einBar: fmtPlain(Number(k.einBar)),
    einEC: fmtPlain(Number(k.einEC)),
    einVisa: fmtPlain(Number(k.einVisa)),
    einMC: fmtPlain(Number(k.einMC)),
    ausBar: fmtPlain(Number(k.ausBar)),
    ausEC: fmtPlain(Number(k.ausEC)),
    ausVisa: fmtPlain(Number(k.ausVisa)),
    ausMC: fmtPlain(Number(k.ausMC)),
    ecGiro: fmtPlain(Number(k.ecGiro)),
    ecMC: fmtPlain(Number(k.ecMC)),
    ecVisa: fmtPlain(Number(k.ecVisa)),
    ecSonst: fmtPlain(Number(k.ecSonst)),
    bank: fmtPlain(Number(k.bank)),
  };
}

function draftToCalcInput(d: KasseDraft) {
  return {
    counts: d.counts.map((c) => parseInt(c, 10) || 0),
    anfang: parseDE(d.anfang),
    einBar: parseDE(d.einBar),
    einEC: parseDE(d.einEC),
    einVisa: parseDE(d.einVisa),
    einMC: parseDE(d.einMC),
    ausBar: parseDE(d.ausBar),
    ausEC: parseDE(d.ausEC),
    ausVisa: parseDE(d.ausVisa),
    ausMC: parseDE(d.ausMC),
    ecGiro: parseDE(d.ecGiro),
    ecMC: parseDE(d.ecMC),
    ecVisa: parseDE(d.ecVisa),
    ecSonst: parseDE(d.ecSonst),
    bank: parseDE(d.bank),
  };
}

function formatDateLong(iso: string): string {
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'long',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Europe/Berlin',
  }).format(new Date(iso));
}
function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }).format(new Date(iso)) + ' Uhr';
}

export default function TagesabschlussPage() {
  const [day, setDay] = useState<ApiDailyClosing | null>(null);
  const [kassen, setKassen] = useState<KasseDraft[]>([]);
  const [kon, setKon] = useState('');
  const [mitarbeiter, setMitarbeiter] = useState<Mitarbeiter[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [testEmailSending, setTestEmailSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const focusedField = useRef<string | null>(null);
  const schedule = useDebouncedSave(500);

  const loadDay = useCallback(async () => {
    const res = await fetch('/api/today');
    const data: ApiDailyClosing = await res.json();
    const sorted = [...data.kassen].sort((a, b) => a.index - b.index);
    setDay(data);
    setKon(data.kon || '');
    setKassen((prev) =>
      sorted.map((k, i) => {
        const fresh = toDraft(k);
        const prevDraft = prev[i];
        if (!prevDraft || prevDraft.id !== fresh.id) return fresh;
        // Poll refresh: never clobber the one field the user is actively typing into.
        const merged = { ...fresh };
        if (focusedField.current?.startsWith(`${i}:`)) {
          const field = focusedField.current.slice(`${i}:`.length) as keyof KasseDraft;
          (merged as Record<string, unknown>)[field] = prevDraft[field];
        }
        return merged;
      })
    );
  }, []);

  const loadMitarbeiter = useCallback(async () => {
    const res = await fetch('/api/mitarbeiter');
    setMitarbeiter(await res.json());
  }, []);

  useEffect(() => {
    Promise.all([loadDay(), loadMitarbeiter()]).finally(() => setLoading(false));
  }, [loadDay, loadMitarbeiter]);

  useEffect(() => {
    const interval = setInterval(loadDay, POLL_MS);
    return () => clearInterval(interval);
  }, [loadDay]);

  function updateField(kasseIndex: number, field: keyof KasseDraft, value: string) {
    setKassen((prev) =>
      prev.map((k, i) => {
        if (i !== kasseIndex) return k;
        schedule(`${k.id}:${field}`, () => {
          fetch(`/api/kasse/${k.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ field, value }),
          });
        });
        return { ...k, [field]: value };
      })
    );
  }

  function updateCount(kasseIndex: number, denomIndex: number, value: string) {
    setKassen((prev) =>
      prev.map((k, i) => {
        if (i !== kasseIndex) return k;
        const counts = k.counts.map((c, ci) => (ci === denomIndex ? value : c));
        schedule(`${k.id}:counts`, () => {
          fetch(`/api/kasse/${k.id}/counts`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ counts: counts.map((c) => parseInt(c, 10) || 0) }),
          });
        });
        return { ...k, counts };
      })
    );
  }

  function updateKon(value: string) {
    setKon(value);
    if (!day) return;
    schedule(`day:${day.id}:kon`, () => {
      fetch(`/api/day/${day.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kon: value }),
      });
    });
  }

  async function startNewDay() {
    if (!day) return;
    if (
      !window.confirm(
        'Neuen Tag starten? Die aktuellen Kassen-Eingaben werden geleert (die neuen Kassenbestände wurden bereits für morgen gemerkt).'
      )
    ) {
      return;
    }
    const res = await fetch(`/api/day/${day.id}/new-day`, { method: 'POST' });
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({ error: 'Neuer Tag konnte nicht gestartet werden.' }));
      window.alert(error);
      return;
    }
    const created: ApiDailyClosing = await res.json();
    const sorted = [...created.kassen].sort((a, b) => a.index - b.index);
    setDay(created);
    setKon(created.kon || '');
    setKassen(sorted.map(toDraft));
    setActiveIndex(0);
  }

  const calcResults = useMemo(() => kassen.map((d) => calcKasse(draftToCalcInput(d))), [kassen]);

  const validation = validateSend({ mit: kassen.map((k) => k.mit || null), kon });

  // TEMPORARY — remove this together with app/api/test-email/route.ts once email delivery is confirmed working.
  async function sendTestEmail() {
    setTestEmailSending(true);
    try {
      const res = await fetch('/api/test-email', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        window.alert(data.error || 'Test-E-Mail fehlgeschlagen.');
      } else if (data.dryRun) {
        window.alert(`Dry-Run: SMTP ist nicht konfiguriert, es wurde keine echte E-Mail verschickt (Empfänger wäre ${data.recipient} gewesen).`);
      } else {
        window.alert(`Test-E-Mail an ${data.recipient} gesendet.`);
      }
    } finally {
      setTestEmailSending(false);
    }
  }

  async function confirmSend() {
    if (!day || validation.blocked) return;
    setSending(true);
    setSendError(null);
    const formData = new FormData();
    attachments.forEach((file) => formData.append('attachments', file, file.name));
    const res = await fetch(`/api/day/${day.id}/send`, { method: 'POST', body: formData });
    setSending(false);
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({ error: 'Senden fehlgeschlagen.' }));
      setSendError(error || 'Senden fehlgeschlagen.');
      return;
    }
    const updated: ApiDailyClosing = await res.json();
    setDay(updated);
    setAttachments([]);
    setDialogOpen(false);
  }

  if (loading || !day) {
    return <div className="min-h-screen grid place-items-center text-neutral-600">Lädt …</div>;
  }

  const active = kassen[activeIndex];
  const activeCalc = calcResults[activeIndex];
  const neuerActive = activeCalc ? activeCalc.neuer : 0;

  function onFieldFocusCapture(e: React.FocusEvent<HTMLElement>) {
    const field = (e.target as HTMLElement).dataset.field;
    if (field) focusedField.current = `${activeIndex}:${field}`;
  }
  function onFieldBlurCapture(e: React.FocusEvent<HTMLElement>) {
    const field = (e.target as HTMLElement).dataset.field;
    if (field && focusedField.current === `${activeIndex}:${field}`) focusedField.current = null;
  }

  return (
    <div
      className="max-w-[1080px] mx-auto px-8 py-9 pb-16"
      onFocusCapture={onFieldFocusCapture}
      onBlurCapture={onFieldBlurCapture}
    >
      <header className="flex items-end justify-between border-b border-divider pb-4">
        <div>
          <div className="font-heading text-[12px] uppercase tracking-[0.1em] text-accent-700">Atlantis Berlin</div>
          <h1>Tagesabschluss</h1>
        </div>
        <div className="flex items-center gap-[var(--space-3)]">
          <span className="text-neutral-700">{formatDateLong(day.date)}</span>
          <Tag variant={day.sent ? 'accent' : 'outline'}>{day.sent && day.sentAt ? `Gesendet ${formatTime(day.sentAt)}` : 'Entwurf'}</Tag>
          <Button variant="ghost" onClick={startNewDay}>
            Neuen Tag starten
          </Button>
        </div>
      </header>

      <div className="flex items-center gap-[var(--space-4)] py-5 flex-wrap">
        <SegmentedControl
          name="kasse"
          value={String(activeIndex)}
          onChange={(v) => setActiveIndex(Number(v))}
          options={KASSE_NAMES.map((name, i) => ({
            value: String(i),
            label: name,
            dot: calcResults[i] && Math.abs(calcResults[i].diff) < 0.005 ? 'neutral' : 'accent-2',
          }))}
        />
        {day.carried && <Tag variant="neutral">Anfangsbestände vom Vortag übernommen</Tag>}
        <span className="text-[13px] text-neutral-600">Alle Summen werden automatisch berechnet — Eingaben bleiben gespeichert.</span>
      </div>

      {active && activeCalc && (
        <KasseForm
          draft={active}
          calc={activeCalc}
          carried={Boolean(day.carried)}
          kasseName={KASSE_NAMES[activeIndex]}
          mitarbeiter={mitarbeiter}
          onField={(field, value) => updateField(activeIndex, field, value)}
          onCountChange={(denomIndex, value) => updateCount(activeIndex, denomIndex, value)}
        />
      )}

      <Card className="mt-5">
        <CardKicker>Abschluss &amp; Freigabe — {KASSE_NAMES[activeIndex]}</CardKicker>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <Field label="Bankeinzahlung">
            <Input data-field="bank" value={active?.bank ?? ''} onChange={(e) => updateField(activeIndex, 'bank', e.target.value)} />
          </Field>
          <Field label="Neuer Kassenbestand">
            <div className="min-h-9 px-[10px] py-[6px] border border-divider bg-transparent flex items-center justify-end tabular-nums">
              {fmt(neuerActive)}
            </div>
          </Field>
          <Field label="Kontrolle / Leitung (für alle Kassen)">
            <Select value={kon} onChange={(e) => updateKon(e.target.value)}>
              <option value="">— auswählen —</option>
              {mitarbeiter.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>
          <Button variant="secondary" onClick={() => setTeamOpen(true)}>
            Team verwalten
          </Button>
        </div>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-divider flex-wrap gap-3">
          <span className="text-[13px] text-neutral-600">Wird als PDF an {EMPFAENGER} übermittelt</span>
          <div className="flex gap-[var(--space-2)]">
            <Button variant="secondary" onClick={() => window.open(`/pdf/${day.id}`, '_blank')}>
              Als PDF speichern
            </Button>
            {/* TEMPORARY — remove together with app/api/test-email/route.ts once email delivery is confirmed working. */}
            <Button variant="ghost" onClick={sendTestEmail} disabled={testEmailSending}>
              {testEmailSending ? 'Sendet …' : 'Test-E-Mail senden'}
            </Button>
            <Button variant="primary" onClick={() => setDialogOpen(true)}>
              An Buchhaltung senden
            </Button>
          </div>
        </div>
      </Card>

      <SendDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        rows={calcResults.map((c, i) => ({ mit: kassen[i]?.mit || null, diff: c.diff, ausgeglichen: Math.abs(c.diff) < 0.005 }))}
        konAnzeige={kon || '— fehlt —'}
        blockGrund={validation.blocked ? validation.reason || sendError : sendError}
        empfaenger={EMPFAENGER}
        sending={sending}
        attachments={attachments}
        onAddAttachments={(files) => setAttachments((prev) => [...prev, ...files])}
        onRemoveAttachment={(index) => setAttachments((prev) => prev.filter((_, i) => i !== index))}
        onConfirm={confirmSend}
      />
      <TeamDialog
        open={teamOpen}
        onClose={() => setTeamOpen(false)}
        mitarbeiter={mitarbeiter}
        onAdd={async (name) => {
          const res = await fetch('/api/mitarbeiter', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name }),
          });
          if (res.ok) loadMitarbeiter();
        }}
        onRemove={async (id) => {
          await fetch(`/api/mitarbeiter/${id}`, { method: 'DELETE' });
          loadMitarbeiter();
        }}
      />
    </div>
  );
}
