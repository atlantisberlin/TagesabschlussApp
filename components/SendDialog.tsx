'use client';

import { Dialog, DialogActions, DialogBody, DialogTitle } from '@/components/ds/Dialog';
import { Button } from '@/components/ds/Button';
import { Tag } from '@/components/ds/Tag';
import { fmt } from '@/lib/format';
import { KASSE_NAMES } from '@/lib/denoms';

export interface SendDialogRow {
  mit: string | null;
  diff: number;
  ausgeglichen: boolean;
}

export function SendDialog({
  open,
  onClose,
  rows,
  konAnzeige,
  blockGrund,
  empfaenger,
  sending,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  rows: SendDialogRow[];
  konAnzeige: string;
  blockGrund: string | null;
  empfaenger: string;
  sending: boolean;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} width={520}>
      <DialogTitle>An Buchhaltung senden?</DialogTitle>
      <DialogBody>
        {rows.map((row, i) => (
          <div key={i} className="flex items-center justify-between border-b border-divider py-[var(--space-1)]">
            <span>{KASSE_NAMES[i]}</span>
            <span className="text-neutral-700">{row.mit || '— kein Zähler —'}</span>
            <span className="tabular-nums">{fmt(row.diff)}</span>
            <Tag variant={row.ausgeglichen ? 'neutral' : 'accent-2'}>{row.ausgeglichen ? 'ausgeglichen' : 'Differenz'}</Tag>
          </div>
        ))}
        <div className="flex items-center justify-between py-[var(--space-1)]">
          <span>Kontrolle / Leitung</span>
          <span>{konAnzeige}</span>
        </div>
        {blockGrund && <p className="text-accent-2-800">{blockGrund}</p>}
        <p>
          Der Abschluss aller drei Kassen wird als PDF an <strong>{empfaenger}</strong> gesendet. Die neuen Kassenbestände
          werden für morgen als Anfangsbestand gemerkt.
        </p>
      </DialogBody>
      <DialogActions>
        <Button variant="secondary" onClick={onClose}>
          Abbrechen
        </Button>
        <Button variant="primary" onClick={onConfirm} disabled={!!blockGrund || sending}>
          {sending ? 'Sende …' : 'Jetzt senden'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
