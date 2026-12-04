import { useState } from 'react';
import { useNavigate } from 'react-router';
import { deleteEvent, saveEvent } from '../../../shared/models/adminService';
import type { ChamberEvent, EventStatus } from '../../../shared/models/types';
import { useAdminAction } from './adminStore';

export interface EventDraft {
  title: string;
  subtitle: string;
  status: EventStatus;
  date: string;
  timeLabel: string;
  venue: string;
  address: string;
  description: string;
  memberRate: string;
  guestRate: string;
  capacity: string;
  allowGroup: boolean;
  photoUrl: string;
  tags: string;
  speakers: string;
  agenda: string;
  isPlaceholder: boolean;
}
export type EventDraftField = keyof EventDraft;

const SEP = ' — ';

const toDraft = (e: ChamberEvent | null): EventDraft => ({
  title: e?.title ?? '',
  subtitle: e?.subtitle ?? '',
  status: e?.status ?? 'upcoming',
  date: e?.date ?? '',
  timeLabel: e?.timeLabel ?? '',
  venue: e?.venue ?? '',
  address: e?.address ?? '',
  description: e?.description ?? '',
  memberRate: String(e?.memberRate ?? 0),
  guestRate: String(e?.guestRate ?? 0),
  capacity: e?.capacity === null || e?.capacity === undefined ? '' : String(e.capacity),
  allowGroup: e?.allowGroup ?? true,
  photoUrl: e?.photoUrl ?? '',
  tags: (e?.tags ?? []).join(', '),
  speakers: (e?.speakers ?? []).map((s) => `${s.name}${SEP}${s.role}`).join('\n'),
  agenda: (e?.agenda ?? []).map((a) => `${a.time}${SEP}${a.item}`).join('\n'),
  isPlaceholder: e?.isPlaceholder ?? false,
});

const pairs = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [a, ...rest] = l.split(/\s+[—–-]\s+/);
      return [a!.trim(), rest.join(' — ').trim()] as const;
    });

const dateLabel = (iso: string) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ' · ' +
      new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { weekday: 'long' })
    : 'Date to be confirmed';

/** ViewModel for creating or editing an event. */
export const useEventEditorViewModel = (event: ChamberEvent | null) => {
  const navigate = useNavigate();
  const { busy, run } = useAdminAction();
  const [draft, setDraft] = useState<EventDraft>(() => toDraft(event));
  const [errors, setErrors] = useState<Partial<Record<EventDraftField, string>>>({});
  const [loadedFor, setLoadedFor] = useState(event?.id ?? '');
  if ((event?.id ?? '') !== loadedFor) {
    setLoadedFor(event?.id ?? '');
    setDraft(toDraft(event));
  }

  const set = <K extends EventDraftField>(k: K, v: EventDraft[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<EventDraftField, string>> = {};
    if (draft.title.trim().length < 4) e.title = 'Add the event title.';
    if (!draft.venue.trim()) e.venue = 'Add the venue (or “Venue to be announced”).';
    if (draft.description.trim().length < 20) e.description = 'Describe the event in at least 20 characters.';
    (['memberRate', 'guestRate'] as const).forEach((k) => {
      if (!/^\d+$/.test(draft[k].trim())) e[k] = 'Whole pesos only (0 = free).';
    });
    if (draft.capacity.trim() && !/^\d+$/.test(draft.capacity.trim())) e.capacity = 'A number, or leave blank for no limit.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) return;
    const capacity = draft.capacity.trim() ? Number(draft.capacity) : null;
    const used = event && event.capacity !== null && event.slotsRemaining !== null ? event.capacity - event.slotsRemaining : 0;
    const next: ChamberEvent = {
      ...(event ?? { id: '', slug: '', posterUrl: undefined, partners: [], highlight: undefined }),
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim() || undefined,
      status: draft.status,
      date: draft.date || null,
      dateLabel: dateLabel(draft.date),
      timeLabel: draft.timeLabel.trim() || undefined,
      venue: draft.venue.trim(),
      address: draft.address.trim() || undefined,
      description: draft.description.trim(),
      memberRate: Number(draft.memberRate),
      guestRate: Number(draft.guestRate),
      capacity,
      slotsRemaining: capacity === null ? null : Math.max(0, capacity - used),
      allowGroup: draft.allowGroup,
      photoUrl: draft.photoUrl.trim() || null,
      tags: draft.tags.split(',').map((t) => t.trim()).filter(Boolean),
      speakers: pairs(draft.speakers).map(([name, role]) => ({ name, role })),
      agenda: pairs(draft.agenda).map(([time, item]) => ({ time, item })),
      isPlaceholder: draft.isPlaceholder,
    };
    let saved: ChamberEvent | null = null;
    const ok = await run('save', async () => {
      saved = await saveEvent(next);
    }, event ? 'Event updated on the website.' : 'Event published on the website.');
    if (ok && !event && saved) navigate(`/admin/events/${(saved as ChamberEvent).id}`, { replace: true });
  };

  const remove = async () => {
    if (!event) return;
    const ok = await run('delete', () => deleteEvent(event.id), 'Event deleted.');
    if (ok) navigate('/admin/events', { replace: true });
  };

  return { draft, set, errors, save, remove, busy, isNew: !event, publicPath: event ? `/events/${event.slug}` : null };
};

export type EventEditorViewModel = ReturnType<typeof useEventEditorViewModel>;
