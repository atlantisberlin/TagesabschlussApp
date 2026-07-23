'use client';

import { Card, CardKicker } from '@/components/ds/Card';
import { Field, Input, Select } from '@/components/ds/Field';
import { Tag } from '@/components/ds/Tag';
import { DENOMS, EIN, AUS, EC } from '@/lib/denoms';
import { fmt, parseDE } from '@/lib/format';
import type { KasseResult } from '@/lib/calc';
import type { Mitarbeiter } from '@/lib/types';

export interface KasseDraft {
  id: string;
  index: number;
  counts: string[];
  anfang: string;
  mit: string;
  einBar: string;
  einEC: string;
  einVisa: string;
  einMC: string;
  ausBar: string;
  ausEC: string;
  ausVisa: string;
  ausMC: string;
  ecGiro: string;
  ecMC: string;
  ecVisa: string;
  ecSonst: string;
  bank: string;
}

type MoneyKey = Exclude<keyof KasseDraft, 'id' | 'index' | 'counts' | 'mit'>;

export function KasseForm({
  draft,
  calc,
  carried,
  kasseName,
  mitarbeiter,
  onField,
  onCountChange,
}: {
  draft: KasseDraft;
  calc: KasseResult;
  carried: boolean;
  kasseName: string;
  mitarbeiter: Mitarbeiter[];
  onField: (field: MoneyKey | 'mit', value: string) => void;
  onCountChange: (denomIndex: number, value: string) => void;
}) {
  const diffOk = Math.abs(calc.diff) < 0.005;
  const ecOk = Math.abs(calc.ecDiff) < 0.005;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      {/* Left: Stückelung */}
      <Card>
        <CardKicker>Stückelung — Bargeld zählen</CardKicker>

        <div className="flex items-center justify-between bg-accent-100 border border-accent-300 px-[var(--space-3)] py-[var(--space-2)]">
          <div className="flex items-center gap-[var(--space-2)]">
            <span className="font-semibold">Anfangsbestand (Bar)</span>
            {carried && <Tag variant="accent">vom Vortag</Tag>}
          </div>
          <Input
            className="w-[140px] text-right"
            data-field="anfang"
            value={draft.anfang}
            onChange={(e) => onField('anfang', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-3 text-[11px] uppercase tracking-[0.06em] text-neutral-600 px-[2px] pt-[var(--space-2)]">
          <span>Nennwert</span>
          <span className="text-right">Stück</span>
          <span className="text-right">Betrag</span>
        </div>
        {DENOMS.map((denom, i) => (
          <div key={denom} className="grid grid-cols-3 items-center gap-2 border-b border-divider py-[6px]">
            <span className="tabular-nums">{fmt(denom)}</span>
            <Input
              className="text-right"
              inputMode="numeric"
              data-field="counts"
              value={draft.counts[i]}
              onChange={(e) => onCountChange(i, e.target.value)}
            />
            <span className="text-right tabular-nums">{fmt((parseInt(draft.counts[i], 10) || 0) * denom)}</span>
          </div>
        ))}
        <div className="flex justify-between font-semibold pt-[var(--space-2)]">
          <span>Summe Bargeld gezählt</span>
          <span className="tabular-nums">{fmt(calc.sumBar)}</span>
        </div>

        <Field label={`Gezählt von — ${kasseName}`} className="mt-[var(--space-2)]">
          <Select data-field="mit" value={draft.mit} onChange={(e) => onField('mit', e.target.value)}>
            <option value="">— auswählen —</option>
            {mitarbeiter.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name}
              </option>
            ))}
          </Select>
        </Field>
      </Card>

      {/* Right: 3 stacked cards */}
      <div className="flex flex-col gap-5">
        <Card>
          <CardKicker>Einnahmen &amp; Ausgaben (laut Kassensystem)</CardKicker>
          <div className="flex justify-between text-accent-700 font-semibold text-[11px] uppercase tracking-[0.06em] mt-[var(--space-1)]">
            <span>+ Einnahmen</span>
            <span className="tabular-nums">
              {fmt(EIN.reduce((a, [key]) => a + parseDE(draft[key]), 0))}
            </span>
          </div>
          {EIN.map(([key, label]) => (
            <MoneyRow key={key} field={key} label={label} value={draft[key]} onChange={(v) => onField(key, v)} />
          ))}
          <div className="flex justify-between text-neutral-700 font-semibold text-[11px] uppercase tracking-[0.06em] mt-[var(--space-2)]">
            <span>− Ausgaben</span>
            <span className="tabular-nums">
              {fmt(AUS.reduce((a, [key]) => a + parseDE(draft[key]), 0))}
            </span>
          </div>
          {AUS.map(([key, label]) => (
            <MoneyRow key={key} field={key} label={label} value={draft[key]} onChange={(v) => onField(key, v)} tinted />
          ))}
        </Card>

        <Card>
          <CardKicker>EC-Terminal-Abschluss (laut Bon)</CardKicker>
          {EC.map(([key, label]) => (
            <MoneyRow key={key} field={key} label={label} value={draft[key]} onChange={(v) => onField(key, v)} />
          ))}
          <div className="flex justify-between font-semibold pt-[var(--space-1)]">
            <span>EC-Gerät gesamt</span>
            <span className="tabular-nums">{fmt(calc.ecGesamt)}</span>
          </div>
          <Tag variant={ecOk ? 'accent' : 'outline'}>
            {ecOk ? 'Stimmt mit Karten-Einnahmen überein' : `Abweichung zu Karten-Einnahmen: ${fmt(calc.ecDiff)}`}
          </Tag>
        </Card>

        <Card>
          <CardKicker>Ergebnis</CardKicker>
          <ResultRow label="Bargeld gezählt" value={calc.sumBar} />
          <ResultRow label="EC-Gerät gesamt" value={calc.ecGesamt} />
          <ResultRow label="Summe Kasse" value={calc.summeKasse} />
          <ResultRow label="Tageseinnahme IST" value={calc.ist} />
          <ResultRow label="Tageseinnahme SOLL" value={calc.soll} />
          <div className="flex items-center justify-between pt-[var(--space-2)]">
            <span className="font-heading text-[16px]">Differenz (IST − SOLL)</span>
            <span className="font-heading text-[30px] tabular-nums">{fmt(calc.diff)}</span>
          </div>
          <Tag variant={diffOk ? 'neutral' : 'accent-2'}>{diffOk ? 'ausgeglichen' : 'Kontrolle nötig'}</Tag>
        </Card>
      </div>
    </div>
  );
}

function MoneyRow({
  field,
  label,
  value,
  onChange,
  tinted,
}: {
  field: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  tinted?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between gap-2 py-[4px] ${tinted ? 'bg-[color-mix(in_srgb,var(--color-text)_3%,transparent)] px-[6px] -mx-[6px]' : ''}`}>
      <span>{label}</span>
      <Input className="w-[140px] text-right" data-field={field} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function ResultRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between py-[2px]">
      <span>{label}</span>
      <span className="tabular-nums">{fmt(value)}</span>
    </div>
  );
}
