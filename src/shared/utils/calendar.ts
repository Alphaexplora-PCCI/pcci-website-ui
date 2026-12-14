/**
 * "Add to calendar" for an event: a Google Calendar link and an .ics file
 * (Apple Calendar, Outlook). Event times are free text ("6:00 PM – 10:00 PM"),
 * so they are read best-effort; without a readable time it's an all-day entry.
 * Times are Philippine time (UTC+8).
 */
import type { ChamberEvent } from '../models/types';

type CalEvent = Pick<ChamberEvent, 'title' | 'date' | 'timeLabel' | 'venue' | 'address' | 'slug'>;

const to24 = (h: number, m: number, ap?: string) => {
  let hh = h % 12;
  if (ap?.toLowerCase().startsWith('p')) hh += 12;
  else if (!ap) hh = h;
  return [hh, m] as const;
};

/** [start, end] as "HHMM" pairs, or null when the time can't be read. */
const readTimes = (label?: string) => {
  if (!label) return null;
  const found = [...label.matchAll(/(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?/gi)].filter((m) => m[1] && Number(m[1]) <= 24);
  if (!found.length) return null;
  const lastAp = found.at(-1)?.[3];
  const parts = found.slice(0, 2).map((m) => to24(Number(m[1]), Number(m[2] ?? 0), m[3] ?? lastAp));
  const [sh, sm] = parts[0]!;
  const [eh, em] = parts[1] ?? [Math.min(23, sh + 2), sm];
  return { sh, sm, eh, em };
};

const pad = (n: number) => String(n).padStart(2, '0');

/** UTC stamps for Manila wall-clock times. */
const utcStamp = (ymd: string, h: number, m: number) => {
  const d = new Date(`${ymd}T${pad(h)}:${pad(m)}:00+08:00`);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
};

const span = (e: CalEvent) => {
  if (!e.date) return null;
  const t = readTimes(e.timeLabel);
  if (!t) {
    const start = e.date.replace(/-/g, '');
    const next = new Date(`${e.date}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    return { allDay: true, start, end: next.toISOString().slice(0, 10).replace(/-/g, '') };
  }
  return { allDay: false, start: utcStamp(e.date, t.sh, t.sm), end: utcStamp(e.date, t.eh, t.em) };
};

const where = (e: CalEvent) => [e.venue, e.address].filter(Boolean).join(', ');
const pageUrl = (e: CalEvent) => `${window.location.origin}/events/${e.slug}`;

export const canAddToCalendar = (e: CalEvent) => Boolean(e.date);

export const googleCalendarUrl = (e: CalEvent) => {
  const s = span(e);
  if (!s) return null;
  const q = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${s.start}/${s.end}`, location: where(e), details: pageUrl(e), ctz: 'Asia/Manila' });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
};

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

export const downloadIcs = (e: CalEvent) => {
  const s = span(e);
  if (!s) return;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PCCI New Marikina//Events//EN',
    'BEGIN:VEVENT',
    `UID:${e.slug}@pccinewmarikina.ph`,
    `DTSTAMP:${stamp}`,
    s.allDay ? `DTSTART;VALUE=DATE:${s.start}` : `DTSTART:${s.start}`,
    s.allDay ? `DTEND;VALUE=DATE:${s.end}` : `DTEND:${s.end}`,
    `SUMMARY:${esc(e.title)}`,
    `LOCATION:${esc(where(e))}`,
    `URL:${pageUrl(e)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${e.slug}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const directionsUrl = (e: Pick<CalEvent, 'venue' | 'address'>) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where(e as CalEvent))}`;

/** YYYY-MM-DD in Manila. */
export const manilaToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date());
