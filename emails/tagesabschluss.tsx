import { Body, Column, Container, Head, Heading, Hr, Html, Preview, Row, Section, Text, Button as EmailButton } from '@react-email/components';
import type { ClosingSummary } from '@/lib/summary';

export interface TagesabschlussEmailProps {
  summary: ClosingSummary;
  dateLabel: string; // e.g. "Donnerstag, 23.07.2026"
  sentTimeLabel: string; // e.g. "18:47 Uhr"
  pdfFilename: string;
  asanaUrl?: string | null;
  emailMode: 'test' | 'prod';
  testRecipient: string;
  prodRecipient: string;
}

const colors = {
  bg: '#ececee',
  card: '#f9f9fa',
  border: '#d8d8db',
  dark: '#1d1f20',
  kicker: '#9db6cf',
  accent: '#5980a6',
  accentTint: '#e3ecf5',
  text: '#1d1f20',
  muted: '#5d5d60',
  footerBg: '#e9e9ea',
};

export default function TagesabschlussEmail({
  summary,
  dateLabel,
  sentTimeLabel,
  pdfFilename,
  asanaUrl,
  emailMode,
  testRecipient,
  prodRecipient,
}: TagesabschlussEmailProps) {
  const statusText = summary.alleAusgeglichen
    ? `ALLE KASSEN AUSGEGLICHEN — DIFFERENZ ${summary.fmt.diff}`
    : `KONTROLLE NÖTIG — DIFFERENZ ${summary.fmt.diff}`;

  return (
    <Html>
      <Head />
      <Preview>
        Tagesabschluss {dateLabel} — {summary.alleAusgeglichen ? 'alle Kassen ausgeglichen' : 'Differenz vorhanden'}, Differenz{' '}
        {summary.fmt.diff}, Bankeinzahlung {summary.fmt.bank}.
      </Preview>
      <Body style={{ backgroundColor: colors.bg, fontFamily: 'Arial, Helvetica, sans-serif', margin: 0, padding: '24px 0' }}>
        <Container style={{ backgroundColor: colors.card, border: `1px solid ${colors.border}`, maxWidth: 600 }}>
          <Section style={{ backgroundColor: colors.dark, padding: '20px 24px' }}>
            <Row>
              <Column>
                <Text style={{ color: colors.kicker, fontSize: 11, letterSpacing: 1, margin: 0, textTransform: 'uppercase' }}>
                  Atlantis Berlin
                </Text>
              </Column>
              <Column align="right">
                <Text style={{ color: '#c9d3da', fontSize: 12, margin: 0 }}>
                  {dateLabel} · {sentTimeLabel}
                </Text>
              </Column>
            </Row>
            <Heading style={{ color: '#ffffff', fontSize: 20, margin: '8px 0 0' }}>Tagesabschluss — {dateLabel}</Heading>
          </Section>

          <Section style={{ padding: '20px 24px 0' }}>
            <Text
              style={{
                display: 'inline-block',
                backgroundColor: colors.accentTint,
                border: `1px solid ${colors.accent}`,
                color: colors.text,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 0.4,
                padding: '6px 12px',
                margin: 0,
              }}
            >
              {statusText}
            </Text>

            <Text style={{ fontSize: 14, color: colors.text, marginTop: 20 }}>Hallo Buchhaltung,</Text>
            <Text style={{ fontSize: 14, color: colors.text }}>
              der Tagesabschluss vom {dateLabel} wurde von <strong>{summary.kontrolleAnzeige}</strong> abgeschlossen und
              freigegeben. Das vollständige Protokoll liegt als PDF bei.
            </Text>

            <table width="100%" cellPadding={0} cellSpacing={0} style={{ marginTop: 16, borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th
                    align="left"
                    style={{ fontSize: 11, textTransform: 'uppercase', color: colors.muted, borderBottom: `2px solid ${colors.dark}`, padding: '6px 4px' }}
                  >
                    Kasse
                  </th>
                  <th
                    align="right"
                    style={{ fontSize: 11, textTransform: 'uppercase', color: colors.muted, borderBottom: `2px solid ${colors.dark}`, padding: '6px 4px' }}
                  >
                    Summe
                  </th>
                  <th
                    align="right"
                    style={{ fontSize: 11, textTransform: 'uppercase', color: colors.muted, borderBottom: `2px solid ${colors.dark}`, padding: '6px 4px' }}
                  >
                    Differenz
                  </th>
                </tr>
              </thead>
              <tbody>
                {summary.kassen.map((k) => (
                  <tr key={k.index}>
                    <td style={{ fontSize: 14, padding: '6px 4px', borderBottom: `1px solid ${colors.border}` }}>{k.name}</td>
                    <td align="right" style={{ fontSize: 14, padding: '6px 4px', borderBottom: `1px solid ${colors.border}` }}>
                      {k.fmt.summeKasse}
                    </td>
                    <td
                      align="right"
                      style={{ fontSize: 14, padding: '6px 4px', borderBottom: `1px solid ${colors.border}`, color: colors.accent, fontWeight: 700 }}
                    >
                      {k.fmt.diff}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td style={{ fontSize: 14, fontWeight: 700, padding: '8px 4px 0' }}>Gesamt</td>
                  <td align="right" style={{ fontSize: 14, fontWeight: 700, padding: '8px 4px 0' }}>
                    {summary.fmt.summeKasse}
                  </td>
                  <td align="right" style={{ fontSize: 14, fontWeight: 700, padding: '8px 4px 0', color: colors.accent }}>
                    {summary.fmt.diff}
                  </td>
                </tr>
              </tbody>
            </table>

            <Row style={{ marginTop: 20 }}>
              <Column>
                <Text style={{ fontSize: 13, color: colors.muted, margin: 0 }}>Bankeinzahlung</Text>
                <Text style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>{summary.fmt.bank}</Text>
              </Column>
              <Column align="right">
                <Text style={{ fontSize: 13, color: colors.muted, margin: 0 }}>Neuer Bestand gesamt</Text>
                <Text style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>{summary.fmt.neuer}</Text>
              </Column>
            </Row>

            <Section
              style={{
                border: `1px dashed ${colors.border}`,
                padding: 12,
                marginTop: 20,
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: 700, margin: 0 }}>📎 {pdfFilename}</Text>
              <Text style={{ fontSize: 12, color: colors.muted, margin: 0 }}>
                Vollständiges Protokoll: Stückelung, EC-Abgleich, Unterschriften · 1 Seite
              </Text>
            </Section>

            {asanaUrl && (
              <Section style={{ marginTop: 20 }}>
                <EmailButton
                  href={asanaUrl}
                  style={{ backgroundColor: colors.accent, color: '#ffffff', fontSize: 14, fontWeight: 700, padding: '12px 20px' }}
                >
                  Asana-Aufgabe öffnen
                </EmailButton>
              </Section>
            )}
          </Section>

          <Hr style={{ borderColor: colors.border, margin: '24px 0 0' }} />
          <Section style={{ backgroundColor: colors.footerBg, padding: '16px 24px' }}>
            <Text style={{ fontSize: 11, color: colors.muted, margin: 0 }}>
              Automatisch erstellt aus dem digitalen Tagesabschluss.
              <br />
              {emailMode === 'test'
                ? `Testversand an ${testRecipient} — produktiv geht diese Mail an ${prodRecipient}.`
                : `Versand an ${prodRecipient}.`}
              <br />
              Atlantis Berlin · Antwort an diese Mail erreicht die Ladenleitung.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
