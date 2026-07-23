'use client';

import { useState } from 'react';
import { Card, CardKicker, CardTitle } from '@/components/ds/Card';
import { Field, Input } from '@/components/ds/Field';
import { Button } from '@/components/ds/Button';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (!res.ok) {
      setError('Falsches Passwort.');
      return;
    }
    const params = new URLSearchParams(window.location.search);
    window.location.href = params.get('next') || '/';
  }

  return (
    <div className="min-h-screen grid place-items-center bg-bg px-4">
      <Card className="w-full max-w-[360px]">
        <CardKicker>Atlantis Berlin</CardKicker>
        <CardTitle>Tagesabschluss</CardTitle>
        <form onSubmit={onSubmit} className="flex flex-col gap-[var(--space-3)] mt-[var(--space-2)]">
          <Field label="Passwort">
            <Input
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Passwort eingeben"
            />
          </Field>
          {error && <p className="text-[13px] text-accent-2-800">{error}</p>}
          <Button type="submit" variant="primary" block disabled={loading || !password}>
            Anmelden
          </Button>
        </form>
      </Card>
    </div>
  );
}
