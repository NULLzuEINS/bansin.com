/**
 * Belegungskalender zur Build-Zeit.
 *
 * TypeScript-Port von cron/BelegungParser.php: liest die Belegungstabellen von
 * ostsee-ferienwohnungen.de. Läuft ausschließlich beim `astro build` (bzw. im
 * Dev-Server) – nichts davon landet im Client-Bundle.
 *
 * Fail-soft: Ist die Quelle nicht erreichbar oder liefert sie keine Tabellen,
 * gibt `loadBelegung()` `null` zurück und die Seite zeigt nur die Saisonpreise.
 */
import { parse, type HTMLElement } from 'node-html-parser';

export const BELEGUNG_SOURCE = 'https://www.ostsee-ferienwohnungen.de/o1397';

export type DayStatus = 'free' | 'reserved' | 'arrival_only' | 'departure_only';
/** Monatskürzel wie in der Quelle bzw. in data/belegung.json der PHP-Seite. */
export const MONTH_KEYS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'] as const;
export type Calendar = Record<number, Record<string, Record<number, DayStatus>>>;

export interface Belegung {
  updated: Date;
  years: Calendar;
}

const KNOWN: ReadonlySet<string> = new Set(['free', 'reserved', 'arrival_only', 'departure_only']);

/** Reiner Parser – separat exportiert, damit er ohne Netzwerk testbar ist. */
export function parseBelegung(html: string): Calendar {
  if (!html.trim()) return {};
  const root = parse(html);
  const data: Calendar = {};

  // Nur Desktop-Tabellen – mobile und Legende ausschließen (wie im PHP-Parser).
  const tables = root
    .querySelectorAll('table.occupancy_calendar')
    .filter((t) => !t.classList.contains('mobile') && !t.classList.contains('legend'));

  for (const table of tables) {
    const [year, calendar] = parseTable(table);
    if (year !== null && Object.keys(calendar).length > 0) data[year] = calendar;
  }
  return data;
}

function parseTable(table: HTMLElement): [number | null, Record<string, Record<number, DayStatus>>] {
  let year: number | null = null;
  const dayMap = new Map<number, number>();
  const calendar: Record<string, Record<number, DayStatus>> = {};

  table.querySelectorAll('tr').forEach((row, rowIdx) => {
    const cells = row.querySelectorAll('td');

    // Kopfzeile: Jahr + Spalte → Tag
    if (rowIdx === 0) {
      cells.forEach((cell, col) => {
        const cls = (cell.getAttribute('class') ?? '').trim();
        if (cls === 'year') year = Number.parseInt(cell.text.trim(), 10);
        else if (cls === 'day') dayMap.set(col, Number.parseInt(cell.text.trim(), 10));
      });
      return;
    }

    let month: string | null = null;
    const days: Record<number, DayStatus> = {};
    cells.forEach((cell, col) => {
      const cls = (cell.getAttribute('class') ?? '').trim();
      if (cls === 'month') {
        month = cell.text.trim();
        return;
      }
      const day = dayMap.get(col);
      if (day !== undefined && KNOWN.has(cls)) days[day] = cls as DayStatus;
    });
    if (month !== null && Object.keys(days).length > 0) calendar[month] = days;
  });

  return [year, calendar];
}

/** Lädt und parst die Quelle; `null` bei jedem Fehler (Build bricht nie ab). */
export async function loadBelegung(timeoutMs = 10_000): Promise<Belegung | null> {
  try {
    const res = await fetch(BELEGUNG_SOURCE, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; bansin-demo-build/1.0)' },
    });
    if (!res.ok) {
      console.warn(`[belegung] Quelle antwortet mit ${res.status} – zeige nur Saisonpreise.`);
      return null;
    }
    const years = parseBelegung(await res.text());
    if (Object.keys(years).length === 0) {
      console.warn('[belegung] keine Kalendertabellen gefunden – zeige nur Saisonpreise.');
      return null;
    }
    return { updated: new Date(), years };
  } catch (err) {
    console.warn('[belegung] Quelle nicht erreichbar – zeige nur Saisonpreise.', err);
    return null;
  }
}
