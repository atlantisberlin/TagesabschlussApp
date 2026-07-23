export interface AsanaTaskResult {
  gid: string;
  url: string;
}

/**
 * Creates an Asana task for a sent Tagesabschluss. Entirely optional and undecided by the team
 * (see design/README.md) — a no-op whenever ASANA_TOKEN isn't configured, and callers must never
 * let a failure here block the send flow.
 */
export async function createAsanaTask(opts: { name: string; notes: string }): Promise<AsanaTaskResult | null> {
  const token = process.env.ASANA_TOKEN;
  if (!token) return null;

  const res = await fetch('https://app.asana.com/api/1.0/tasks', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      data: {
        name: opts.name,
        notes: opts.notes,
        projects: process.env.ASANA_PROJECT_GID ? [process.env.ASANA_PROJECT_GID] : undefined,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Asana API error ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  return { gid: json.data.gid, url: json.data.permalink_url };
}
