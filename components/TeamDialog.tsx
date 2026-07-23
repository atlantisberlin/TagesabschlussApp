'use client';

import { useState } from 'react';
import { Dialog, DialogActions, DialogBody, DialogTitle } from '@/components/ds/Dialog';
import { Button } from '@/components/ds/Button';
import { Input } from '@/components/ds/Field';
import type { Mitarbeiter } from '@/lib/types';

export function TeamDialog({
  open,
  onClose,
  mitarbeiter,
  onAdd,
  onRemove,
}: {
  open: boolean;
  onClose: () => void;
  mitarbeiter: Mitarbeiter[];
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
}) {
  const [newName, setNewName] = useState('');

  function submitAdd() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setNewName('');
  }

  return (
    <Dialog open={open} onClose={onClose} width={420}>
      <DialogTitle>Team verwalten</DialogTitle>
      <DialogBody>
        <p>Diese Namen stehen in allen Auswahlfeldern und werden für das ganze Team gespeichert.</p>
        <div className="flex flex-col gap-[var(--space-2)] mt-[var(--space-2)]">
          {mitarbeiter.map((m) => (
            <div key={m.id} className="flex items-center justify-between border-b border-divider pb-[var(--space-1)]">
              <span>{m.name}</span>
              <Button variant="ghost" onClick={() => onRemove(m.id)}>
                Entfernen
              </Button>
            </div>
          ))}
          {mitarbeiter.length === 0 && <p className="text-neutral-600">Noch niemand im Team.</p>}
        </div>
        <div className="flex gap-[var(--space-2)] mt-[var(--space-2)]">
          <Input
            placeholder="Neuer Name, z. B. Anna Schmidt"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitAdd()}
          />
          <Button variant="primary" onClick={submitAdd} disabled={!newName.trim()}>
            Hinzufügen
          </Button>
        </div>
      </DialogBody>
      <DialogActions>
        <Button variant="secondary" onClick={onClose}>
          Fertig
        </Button>
      </DialogActions>
    </Dialog>
  );
}
