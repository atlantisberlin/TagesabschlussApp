'use client';

import { useRef } from 'react';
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

function formatFileSize(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function SendDialog({
  open,
  onClose,
  rows,
  konAnzeige,
  blockGrund,
  empfaenger,
  sending,
  attachments,
  onAddAttachments,
  onRemoveAttachment,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  rows: SendDialogRow[];
  konAnzeige: string;
  blockGrund: string | null;
  empfaenger: string;
  sending: boolean;
  attachments: File[];
  onAddAttachments: (files: File[]) => void;
  onRemoveAttachment: (index: number) => void;
  onConfirm: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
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

        <div className="flex flex-col gap-[var(--space-1)] border-t border-divider pt-[var(--space-2)]">
          <div className="flex items-center justify-between">
            <span>Anhänge (Belege, Fotos)</span>
            <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
              Datei hinzufügen
            </Button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) onAddAttachments(Array.from(e.target.files));
              e.target.value = '';
            }}
          />
          {attachments.length > 0 && (
            <ul className="flex flex-col gap-[2px]">
              {attachments.map((file, i) => (
                <li key={`${file.name}-${i}`} className="flex items-center justify-between text-[13px] text-neutral-700">
                  <span className="truncate">
                    {file.name} <span className="text-neutral-500">({formatFileSize(file.size)})</span>
                  </span>
                  <button type="button" className="text-accent hover:underline" onClick={() => onRemoveAttachment(i)}>
                    Entfernen
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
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
