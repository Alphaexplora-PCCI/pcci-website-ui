import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { deleteEvent, fetchAdminEvent, saveEvent } from '../../../shared/models/adminService';
import type { AgendaItem, ChamberEvent, EventStatus, EventVisibility, Speaker } from '../../../shared/models/types';
import { ApiError } from '../../../shared/models/http';
import { useAdminAction, useAdminData } from './adminStore';

export interface EventDraft {
  visibility: EventVisibility;
  title: string;
  subtitle: string;
  status: EventStatus;
  date: string;
  /** "HH:MM" from the time pickers; the website's time line is built from them. */
  startTime: string;
  endTime: string;
  /** Older events typed the time as text; kept when no start time is set. */
  timeLabel: string;
  venue: string;
  address: string;
  description: string;
  /** Off: one price for everyone (`memberRate`). On: guests pay `guestRate`. */
  differentPrices: boolean;
  memberRate: string;
  guestRate: string;
  capacity: string;
  allowGroup: boolean;
  photoUrl: string;
  photos: string[];
  tags: string;
  speakers: Speaker[];
  agenda: AgendaItem[];
  rsvpDeadline: string;
  guidelines: string;
  isPlaceholder: boolean;
}
export type EventDraftField = keyof EventDraft;

/** Digits only (prices, seats): anything else typed is dropped. */
export const digitsOnly = (v: string) => v.replace(/\D/g, '').slice(0, 7);

/** "18:30" → "6:30 PM" */
export const clock = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  if (h === undefined || m === undefined || Number.isNaN(h) || Number.isNaN(m)) return '';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

/** "6:00 PM to 9:00 PM", or just the start. */
export const timeLabelOf = (start: string, end: string) => (start ? (end ? `${clock(start)} to ${clock(end)}` : clock(start)) : '');

const toDraft = (e: ChamberEvent | null): EventDraft => ({
  visibility: e?.visibility ?? 'public',
  title: e?.title ?? '',
  subtitle: e?.subtitle ?? '',
  status: e?.status ?? 'upcoming',
  date: e?.date ?? '',
  startTime: e?.startTime ?? '',
  endTime: e?.endTime ?? '',
  timeLabel: e?.timeLabel ?? '',
  venue: e?.venue ?? '',
  address: e?.address ?? '',
  description: e?.description ?? '',
  differentPrices: !!e && e.memberRate !== e.guestRate,
  memberRate: String(e?.memberRate ?? 0),
  guestRate: String(e?.guestRate ?? 0),
  capacity: e?.capacity === null || e?.capacity === undefined ? '' : String(e.capacity),
  allowGroup: e?.allowGroup ?? true,
  photoUrl: e?.photoUrl ?? '',
  photos: e?.photos ?? [],
  tags: (e?.tags ?? []).join(', '),
  speakers: e?.speakers.length ? e.speakers.map((x) => ({ ...x })) : [],
  agenda: e?.agenda.length ? e.agenda.map((x) => ({ ...x })) : [],
  rsvpDeadline: e?.rsvpDeadline ?? '',
  guidelines: e?.guidelines ?? '',
  isPlaceholder: e?.isPlaceholder ?? false,
});

const dateLabel = (iso: string) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ' · ' +
      new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { weekday: 'long' })
    : 'Date to be confirmed';

/** API field paths ("agenda.2.item") → the draft field the Secretariat can fix. */
const FIELD_OF: Record<string, EventDraftField> = {
  title: 'title',
  subtitle: 'subtitle',
  description: 'description',
  tags: 'tags',
  photoUrl: 'photoUrl',
  photos: 'photos',
  date: 'date',
  dateLabel: 'date',
  timeLabel: 'startTime',
  startTime: 'startTime',
  endTime: 'endTime',
  venue: 'venue',
  address: 'address',
  memberRate: 'memberRate',
  guestRate: 'guestRate',
  capacity: 'capacity',
  slotsRemaining: 'capacity',
  rsvpDeadline: 'rsvpDeadline',
  guidelines: 'guidelines',
  speakers: 'speakers',
  agenda: 'agenda',
};

/** Phases follow the organizer flow: type → details → when & where → tickets or RSVP → programme → review. */
export const eventSteps = (visibility: EventVisibility) => [
  { label: 'Event type', hint: 'Public or members only' },
  { label: 'Details', hint: 'Name, description, photos' },
  { label: 'When & where', hint: 'Date, time, venue' },
  visibility === 'members' ? { label: 'RSVP settings', hint: 'Seats, deadline, guidelines' } : { label: 'Tickets', hint: 'Rates and capacity' },
  { label: 'Programme', hint: 'Speakers and agenda' },
  { label: 'Review', hint: 'Check, then publish' },
];
const LAST = 5;

/** Which phase each field lives on (for errors and Review's Edit links). */
const PHASE_OF: Partial<Record<EventDraftField, number>> = {
  visibility: 0,
  title: 1, subtitle: 1, description: 1, tags: 1, photoUrl: 1, photos: 1,
  date: 2, startTime: 2, endTime: 2, timeLabel: 2, venue: 2, address: 2, status: 2,
  differentPrices: 3, memberRate: 3, guestRate: 3, capacity: 3, allowGroup: 3, rsvpDeadline: 3, guidelines: 3,
  speakers: 4, agenda: 4, isPlaceholder: 4,
};

interface EditorOptions {
  /** Event settings tab: one long form, saved in place (no navigation, no phases). */
  inline?: boolean;
}

/** ViewModel for the event wizard (create or edit) and the Event settings tab. */
export const useEventEditorViewModel = (eventId: string | null, { inline = false }: EditorOptions = {}) => {
  // Just this event, not the whole list.
  const { data: loaded, isLoading: loading } = useAdminData<ChamberEvent | null>((signal) => (eventId ? fetchAdminEvent(eventId, signal) : Promise.resolve(null)), null, [eventId]);
  const event = eventId && loaded?.id === eventId ? loaded : null;
  const isLoading = !!eventId && loading;
  const navigate = useNavigate();
  // Opened from a search result: go back to those results afterwards.
  const returnTo = (useLocation().state as { returnTo?: string } | null)?.returnTo ?? null;
  const { busy, run } = useAdminAction();
  const [draft, setDraft] = useState<EventDraft>(() => toDraft(event));
  const [errors, setErrors] = useState<Partial<Record<EventDraftField, string>>>({});
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(event ? LAST : 0);
  const [dirty, setDirty] = useState(false);
  const [loadedFor, setLoadedFor] = useState(event?.id ?? '');
  if ((event?.id ?? '') !== loadedFor) {
    setLoadedFor(event?.id ?? '');
    setDraft(toDraft(event));
    setReached(event ? LAST : 0);
    // An existing event opens on its details, not the type question.
    setStep(event ? 1 : 0);
  }

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = <K extends EventDraftField>(k: K, v: EventDraft[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setDirty(true);
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  /* ── Speakers and agenda: one row each, so nothing has to be typed in a special format ── */
  const setSpeaker = (i: number, patch: Partial<Speaker>) => set('speakers', draft.speakers.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  const addSpeaker = () => set('speakers', [...draft.speakers, { name: '', role: '' }]);
  const removeSpeaker = (i: number) => set('speakers', draft.speakers.filter((_, idx) => idx !== i));
  const setAgenda = (i: number, patch: Partial<AgendaItem>) => set('agenda', draft.agenda.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  const addAgenda = () => set('agenda', [...draft.agenda, { time: '', item: '' }]);
  const removeAgenda = (i: number) => set('agenda', draft.agenda.filter((_, idx) => idx !== i));

  const membersOnly = draft.visibility === 'members';

  const validate = (phase?: number) => {
    const e: Partial<Record<EventDraftField, string>> = {};
    if (draft.title.trim().length < 4) e.title = 'Add the event title.';
    if (draft.description.trim().length < 20) e.description = 'Describe the event in at least 20 characters.';
    if (!draft.venue.trim()) e.venue = 'Add the venue (or “Venue to be announced”).';
    if (!membersOnly) {
      if (!/^\d+$/.test(draft.memberRate.trim())) e.memberRate = 'Whole pesos only (0 = free).';
      if (draft.differentPrices && !/^\d+$/.test(draft.guestRate.trim())) e.guestRate = 'Whole pesos only (0 = free).';
    }
    if (draft.capacity.trim() && (!/^\d+$/.test(draft.capacity.trim()) || Number(draft.capacity) < 1)) e.capacity = 'At least 1 seat, or leave blank for no limit.';
    if (draft.startTime && draft.endTime && draft.endTime <= draft.startTime) e.endTime = 'The end time should be after the start time.';
    if (draft.agenda.some((a) => a.time.trim() && !a.item.trim())) e.agenda = 'Each agenda line with a time needs what happens then.';
    if (draft.agenda.some((a) => a.time.trim().length > 40)) e.agenda = 'Keep the agenda time short, like 6:00 PM.';
    if (draft.speakers.some((x) => x.role.trim() && !x.name.trim())) e.speakers = 'Each speaker with a role needs a name.';
    const tooLong = draft.tags.split(',').find((t) => t.trim().length > 40);
    if (tooLong) e.tags = 'Each tag can be up to 40 characters.';
    if (membersOnly && draft.rsvpDeadline && draft.date && draft.rsvpDeadline > draft.date) e.rsvpDeadline = 'The RSVP deadline should be on or before the event date.';
    const scoped = phase === undefined ? e : Object.fromEntries(Object.entries(e).filter(([k]) => PHASE_OF[k as EventDraftField] === phase));
    setErrors(scoped);
    return scoped;
  };

  const go = (i: number) => {
    setStep(i);
    setReached((r) => Math.max(r, i));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const next = () => {
    if (Object.keys(validate(step)).length) return;
    go(step + 1);
  };

  /** `asDraft`: keep it out of sight (admin only). Otherwise it goes live. */
  const save = async (asDraft: boolean) => {
    const found = validate();
    if (Object.keys(found).length) {
      const first = Math.min(...Object.keys(found).map((k) => PHASE_OF[k as EventDraftField] ?? 0));
      return inline ? undefined : go(first);
    }
    const capacity = draft.capacity.trim() ? Number(draft.capacity) : null;
    const used = event && event.capacity !== null && event.slotsRemaining !== null ? event.capacity - event.slotsRemaining : 0;
    const next: ChamberEvent = {
      ...(event ?? {
        id: '',
        slug: '',
        posterUrl: undefined,
        partners: [],
        highlight: undefined,
        salesPaused: false,
        cancelled: false,
        cancelReason: null,
        archived: false,
      }),
      visibility: draft.visibility,
      isDraft: asDraft,
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim() || undefined,
      status: draft.status,
      date: draft.date || null,
      dateLabel: dateLabel(draft.date),
      startTime: draft.startTime || null,
      endTime: draft.startTime ? draft.endTime || null : null,
      timeLabel: timeLabelOf(draft.startTime, draft.endTime) || draft.timeLabel.trim() || undefined,
      venue: draft.venue.trim(),
      address: draft.address.trim() || undefined,
      description: draft.description.trim(),
      memberRate: membersOnly ? 0 : Number(draft.memberRate),
      // One price for everyone unless "different prices" is ticked.
      guestRate: membersOnly ? 0 : Number(draft.differentPrices ? draft.guestRate : draft.memberRate),
      capacity,
      slotsRemaining: capacity === null ? null : Math.max(0, capacity - used),
      allowGroup: membersOnly ? false : draft.allowGroup,
      photoUrl: draft.photoUrl.trim() || null,
      photos: draft.photos,
      tags: draft.tags.split(',').map((t) => t.trim()).filter(Boolean),
      speakers: draft.speakers.map((x) => ({ name: x.name.trim(), role: x.role.trim() })).filter((x) => x.name),
      agenda: draft.agenda.map((a) => ({ time: a.time.trim(), item: a.item.trim() })).filter((a) => a.item),
      rsvpDeadline: membersOnly ? draft.rsvpDeadline || null : null,
      guidelines: draft.guidelines.trim() || null,
      isPlaceholder: draft.isPlaceholder,
    };
    const where = membersOnly ? 'visible to members in the Member Portal' : 'on the website';
    const message = asDraft ? 'Draft saved. Only the Secretariat can see it.' : event && !event.isDraft ? 'Event updated.' : `Event published. It is now ${where}.`;
    let saved: ChamberEvent | null = null;
    const ok = await run(
      asDraft ? 'draft' : 'save',
      async () => {
        try {
          saved = await saveEvent(next);
        } catch (err) {
          // Point at the field the API refused, so it can be fixed.
          if (err instanceof ApiError && Array.isArray(err.details.fields)) {
            const found: Partial<Record<EventDraftField, string>> = {};
            for (const f of err.details.fields as { path: string; message: string }[]) {
              const field = FIELD_OF[String(f.path).split('.')[0] ?? ''];
              if (field && !found[field]) found[field] = f.message;
            }
            if (Object.keys(found).length) {
              setErrors(found);
              if (!inline) go(Math.min(...Object.keys(found).map((k) => PHASE_OF[k as EventDraftField] ?? 0)));
            }
          }
          throw err;
        }
      },
      message,
    );
    if (ok && saved) {
      setDirty(false);
      if (inline) setDraft(toDraft(saved));
      else navigate(returnTo ?? `/admin/events/${(saved as ChamberEvent).id}`, { replace: true });
    }
  };

  const remove = async () => {
    if (!event) return;
    const ok = await run('delete', () => deleteEvent(event.id), 'Event deleted.');
    if (ok) navigate('/admin/events', { replace: true });
  };

  const confirmLeave = () => !dirty || window.confirm('Leave without saving? Your changes on this page will be lost.');
  const errorCount = Object.keys(errors).filter((k) => errors[k as EventDraftField]).length;

  return {
    returnTo,
    loading: !!eventId && isLoading,
    notFound: !!eventId && !isLoading && !event,
    event,
    /** Still a draft (new, or saved without publishing). */
    isDraftEvent: !event || event.isDraft,
    draft,
    set,
    membersOnly,
    errors,
    errorCount,
    save,
    remove,
    busy,
    dirty,
    reset: () => {
      setDraft(toDraft(event));
      setErrors({});
      setDirty(false);
    },
    setSpeaker,
    addSpeaker,
    removeSpeaker,
    setAgenda,
    addAgenda,
    removeAgenda,
    previewTimeLabel: timeLabelOf(draft.startTime, draft.endTime) || draft.timeLabel,
    isNew: !eventId,
    publicPath: event ? `/events/${event.slug}` : null,
    steps: eventSteps(draft.visibility),
    step,
    reached,
    go,
    next,
    confirmLeave,
    previewDateLabel: dateLabel(draft.date),
  };
};

export type EventEditorViewModel = ReturnType<typeof useEventEditorViewModel>;
