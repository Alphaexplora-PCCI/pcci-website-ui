import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  cancelEvent,
  cancelTicket,
  CHECK_IN_TIMEOUT_MS,
  checkInTicket,
  completeEvent,
  correctTicket,
  deleteEvent,
  duplicateEvent,
  fetchAdminEventSummary,
  fetchAllAttendees,
  fetchAllRsvps,
  fetchAttendeesPage,
  fetchRsvpsPage,
  publishEvent,
  sendRsvpReminders,
  setEventArchived,
  setEventSalesPaused,
  undoCheckIn,
  type RsvpFilter,
} from '../../../shared/models/adminService';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { ApiError } from '../../../shared/models/http';
import type { AdminAttendee, AdminEventDetail, AdminRsvpEntry, ChamberEvent } from '../../../shared/models/types';
import { downloadCsv } from '../../../shared/utils/csv';
import { notify, useAdminAction, useAdminData, useAdminList } from './adminStore';

export type ManageTab = 'rsvps' | 'attendees' | 'checkin' | 'settings';

export interface ScanResult {
  id: number;
  ok: boolean;
  message: string;
  at: string;
}

interface Detector {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
}
type DetectorCtor = (new (opts: { formats: string[] }) => Detector) & { getSupportedFormats?: () => Promise<string[]> };

/**
 * Reads a QR code from the current video frame. Uses the browser's own
 * detector where there is one (Android Chrome), otherwise jsQR (iPhone,
 * Windows, Firefox), which is loaded only when the camera starts.
 */
const qrReader = async (): Promise<(video: HTMLVideoElement) => Promise<string | null>> => {
  const Ctor = (globalThis as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;
  if (Ctor) {
    try {
      const formats = (await Ctor.getSupportedFormats?.()) ?? ['qr_code'];
      if (formats.includes('qr_code')) {
        const detector = new Ctor({ formats: ['qr_code'] });
        return async (video) => (await detector.detect(video))[0]?.rawValue ?? null;
      }
    } catch {
      /* fall back to jsQR */
    }
  }
  const { default: jsQR } = await import('jsqr');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  return async (video) => {
    const w = video.videoWidth;
    const h = video.videoHeight;
    if (!ctx || !w || !h) return null;
    // A smaller frame reads faster and a printed or on-screen QR is still sharp enough.
    const scale = Math.min(1, 800 / Math.max(w, h));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' })?.data ?? null;
  };
};

/** How long the camera rests after each scan, with the answer on screen. */
export const SCAN_REST_MS = 2000;

const TABS: ManageTab[] = ['rsvps', 'attendees', 'checkin', 'settings'];

/**
 * ViewModel for one event in the admin: the RSVP manager (members-only) or
 * registrations (public), door check-in by QR camera or typed code (open
 * from 2 hours before the start), and the event's settings and actions.
 */
export const useEventManageViewModel = (eventId: string) => {
  const navigate = useNavigate();
  // Bumped after each door check-in: reloads this event's figures only, not every admin screen
  // (one scan = two requests, so a busy door stays far below the API's rate limit).
  const [doorTick, setDoorTick] = useState(0);
  const { data: loaded, isLoading: loadingEvent } = useAdminData<AdminEventDetail | null>((signal) => fetchAdminEventSummary(eventId, signal).catch(() => null), null, [eventId, doorTick]);
  const summary = loaded?.event.id === eventId ? loaded : null;
  const event = summary?.event ?? null;
  const membersOnly = event?.visibility === 'members';
  const { busy, run } = useAdminAction();

  const [params, setParams] = useSearchParams();
  const raw = params.get('tab') as ManageTab | null;
  const firstTab: ManageTab = membersOnly ? 'rsvps' : 'attendees';
  const tab: ManageTab = raw && TABS.includes(raw) && (raw !== 'rsvps' || membersOnly) ? raw : firstTab;
  const setTab = (t: ManageTab) => setParams(t === firstTab ? {} : { tab: t }, { replace: true });

  /* ── Door check-in window: from 2 hours before the start to the end of the event day ── */
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  const win = summary?.checkIn ?? null;
  const opensAt = win?.opensAt ? Date.parse(win.opensAt) : null;
  const closesAt = win?.closesAt ? Date.parse(win.closesAt) : null;
  const checkInOpen = opensAt !== null && closesAt !== null && now >= opensAt && now <= closesAt;

  /* ── Attendees (tickets) ─────────────────────────── */
  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
  // The guest list catches up with door check-ins when its tab is opened.
  const list = useAdminList<AdminAttendee>((cursor, signal) => fetchAttendeesPage(eventId, q, cursor, signal), [eventId, q, tab === 'attendees' ? doorTick : 0]);
  const ticketCount = summary?.ticketsSold ?? 0;
  const checkedIn = summary?.checkedIn ?? 0;
  const [exporting, setExporting] = useState(false);

  const undo = (a: AdminAttendee) => run(`undo-${a.id}`, () => undoCheckIn(a.id), `${a.attendeeName}’s check-in was undone.`);

  const [toCorrect, setToCorrect] = useState<AdminAttendee | null>(null);
  const [correction, setCorrection] = useState({ name: '', email: '' });
  const openCorrect = (a: AdminAttendee) => {
    setToCorrect(a);
    setCorrection({ name: a.attendeeName, email: a.attendeeEmail });
  };
  const saveCorrection = async () => {
    if (!toCorrect || correction.name.trim().length < 2) return;
    if (await run('correct', () => correctTicket(toCorrect.id, correction.name, correction.email), 'Ticket corrected.')) setToCorrect(null);
  };

  const [toCancelTicket, setToCancelTicket] = useState<AdminAttendee | null>(null);
  const confirmCancelTicket = async () => {
    if (!toCancelTicket) return;
    if (await run('cancel-ticket', () => cancelTicket(toCancelTicket.id), `Ticket ${toCancelTicket.code} cancelled. The seat is free again.`)) setToCancelTicket(null);
  };

  /** Every attendee, fetched only when the button is pressed. */
  const exportCsv = async () => {
    if (!event) return;
    setExporting(true);
    try {
      const all = await fetchAllAttendees(eventId);
      downloadCsv(
        `${event.slug}-registrations.csv`,
        ['Attendee', 'Email', 'Ticket code', 'Rate', 'Status', 'Registered by', 'Buyer email', 'Reference'],
        all.map((a) => [a.attendeeName, a.attendeeEmail, a.code, a.rate, a.status, a.buyer, a.buyerEmail, a.registrationRef]),
      );
    } catch (e) {
      notify((e as Error).message, 'error');
    } finally {
      setExporting(false);
    }
  };

  /* ── RSVP manager (members-only) ─────────────────── */
  const [rsvpFilter, setRsvpFilter] = useState<RsvpFilter>('attending');
  const [rsvpQuery, setRsvpQuery] = useState('');
  const rq = useDebouncedValue(rsvpQuery.trim(), 300);
  const rsvpList = useAdminList<AdminRsvpEntry>(
    (cursor, signal) => (membersOnly ? fetchRsvpsPage(eventId, rsvpFilter, rq, cursor, signal) : Promise.resolve({ items: [], nextCursor: null, total: 0, meta: {} })),
    [eventId, rsvpFilter, rq, membersOnly],
  );
  const remind = () =>
    run('remind', async () => {
      const sent = await sendRsvpReminders(eventId);
      notify(sent ? `Reminder emailed to ${sent} member(s) who haven’t answered.` : 'Everyone has already answered.');
    });
  const exportRsvps = async () => {
    if (!event) return;
    setExporting(true);
    try {
      const all = await fetchAllRsvps(eventId, rsvpFilter);
      const label = { attending: 'attending', declined: 'not-attending', pending: 'no-reply' }[rsvpFilter];
      downloadCsv(
        `${event.slug}-rsvp-${label}.csv`,
        ['Name', 'Business', 'Member ID', 'Email', 'Answer', 'Answered on', 'Ticket code', 'Checked in'],
        all.map((r) => [r.name, r.businessName, r.memberId ?? '', r.email, r.response, r.respondedAt ?? '', r.ticketCode ?? '', r.checkedIn ? 'Yes' : 'No']),
      );
    } catch (e) {
      notify((e as Error).message, 'error');
    } finally {
      setExporting(false);
    }
  };
  /** The link members open (they sign in to see it). */
  const invitationLink = event ? `${window.location.origin}/events/${event.slug}` : '';
  const copyInvitation = async () => {
    try {
      await navigator.clipboard.writeText(invitationLink);
      notify('Invitation link copied. Only active members who sign in can open it.');
    } catch {
      notify(invitationLink);
    }
  };

  /* ── Lifecycle ───────────────────────────────────── */
  const publish = () => run('publish', () => publishEvent(eventId), membersOnly ? 'Published. Members can see it now.' : 'Published. It’s on the website now.');
  const toggleSales = () => event && run('sales', () => setEventSalesPaused(eventId, !event.salesPaused), event.salesPaused ? 'Registration is open again.' : 'Registration paused.');
  const complete = () => run('complete', () => completeEvent(eventId), 'Marked completed.');
  const toggleArchive = () => event && run('archive', () => setEventArchived(eventId, !event.archived), event.archived ? 'Restored to the event lists.' : 'Archived.');
  const duplicate = async () => {
    let copy: ChamberEvent | null = null;
    const ok = await run('duplicate', async () => {
      copy = await duplicateEvent(eventId);
    }, 'Copied as a draft. Set the new date, then publish.');
    if (ok && copy) navigate(`/admin/events/${(copy as ChamberEvent).id}?tab=settings`);
  };
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const confirmCancel = async () => {
    if (cancelReason.trim().length < 5) return;
    if (await run('cancel', () => cancelEvent(eventId, cancelReason), 'Event cancelled. Ticket holders were emailed.')) {
      setCancelOpen(false);
      setCancelReason('');
    }
  };
  const [deleteOpen, setDeleteOpen] = useState(false);
  const remove = async () => {
    if (await run('delete', () => deleteEvent(eventId), 'Event deleted.')) navigate('/admin/events', { replace: true });
  };

  /* ── Check-in ─────────────────────────────────────── */
  const [code, setCode] = useState('');
  const [results, setResults] = useState<ScanResult[]>([]);
  const [checking, setChecking] = useState(false);

  // The latest answer, shown over the camera for a few seconds (the list is below it on phones).
  const [flash, setFlash] = useState<ScanResult | null>(null);
  const flashTimer = useRef<number | undefined>(undefined);
  const report = useCallback((ok: boolean, message: string) => {
    const r: ScanResult = { id: Date.now(), ok, message, at: new Date().toISOString() };
    setResults((list) => [r, ...list].slice(0, 8));
    setFlash(r);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 3500);
    // A short buzz for "in", three for "no", where the phone supports it.
    navigator.vibrate?.(ok ? 90 : [70, 60, 70, 60, 70]);
  }, []);
  useEffect(() => () => window.clearTimeout(flashTimer.current), []);

  const submitCode = useCallback(
    async (raw: string) => {
      if (!raw.trim()) return;
      setChecking(true);
      try {
        const res = await checkInTicket(eventId, raw);
        report(res.ok, res.message);
        if (res.ok) {
          setCode('');
          setDoorTick((n) => n + 1);
        }
      } catch (e) {
        report(
          false,
          e instanceof ApiError && e.code === 'NETWORK_ERROR'
            ? `No answer from the server within ${CHECK_IN_TIMEOUT_MS / 1000} seconds. Scan the ticket again; a guest is never counted twice.`
            : (e as Error).message,
        );
      } finally {
        setChecking(false);
      }
    },
    [eventId, report],
  );

  const cameraSupported = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const stream = useRef<MediaStream | null>(null);
  // After each scan the camera rests for a moment (result on screen), so one ticket isn't read twice.
  const [resting, setResting] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const last = useRef<{ value: string; at: number }>({ value: '', at: 0 });

  const stopCamera = useCallback(() => {
    window.clearTimeout(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setResting(false);
    setCameraOn(false);
  }, []);

  const startCamera = useCallback(
    async (video: HTMLVideoElement | null) => {
      if (!video) return;
      setCameraError(null);
      if (!window.isSecureContext) {
        setCameraError('The camera only works on the secure (https://) website. Type the ticket code instead.');
        return;
      }
      try {
        stream.current = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch (e) {
        const name = (e as DOMException).name;
        setCameraError(
          name === 'NotAllowedError' || name === 'SecurityError'
            ? 'Camera access was blocked. Allow the camera for this site in the browser settings, then try again, or type the ticket code.'
            : name === 'NotFoundError' || name === 'OverconstrainedError'
              ? 'No camera was found on this device. Type the ticket code instead.'
              : name === 'NotReadableError'
                ? 'The camera is being used by another app. Close it and try again.'
                : 'The camera could not start. Type the ticket code instead.',
        );
        stopCamera();
        return;
      }
      // iPhones only show the live picture inline when the video is muted and plays inline.
      video.muted = true;
      video.setAttribute('playsinline', 'true');
      video.srcObject = stream.current;
      setCameraOn(true);
      try {
        await video.play();
      } catch {
        /* plays once it is on screen */
      }
      const read = await qrReader();
      const scan = async () => {
        if (!stream.current) return;
        try {
          const value = await read(video);
          const now = Date.now();
          // The same code again within 5 s is the same ticket still in view: skip it.
          if (value && (value !== last.current.value || now - last.current.at > 5000)) {
            last.current = { value, at: now };
            // Stop reading, check the ticket, show the answer for 2 s, then scan the next one.
            setResting(true);
            await submitCode(value);
            timer.current = window.setTimeout(() => {
              if (!stream.current) return;
              last.current.at = Date.now();
              setResting(false);
              setFlash(null);
              void scan();
            }, SCAN_REST_MS);
            return;
          }
        } catch {
          /* frame not ready */
        }
        if (stream.current) timer.current = window.setTimeout(() => void scan(), 200);
      };
      void scan();
    },
    [submitCode, stopCamera],
  );

  useEffect(() => stopCamera, [stopCamera]);

  const live = !!event && !event.isDraft && !event.cancelled && !event.archived && event.status === 'upcoming';

  return {
    summary, event, membersOnly, live, loadingEvent, busy, tab, setTab,
    checkInOpen: live && checkInOpen,
    checkInOpensAt: win?.opensAt ?? null,
    checkInClosed: closesAt !== null && now > closesAt,
    // attendees
    isLoading: list.isLoading, more: list, visible: list.items, query, setQuery, exporting, exportCsv, ticketCount, checkedIn, undo,
    toCorrect, setToCorrect, correction, setCorrection, openCorrect, saveCorrection,
    toCancelTicket, setToCancelTicket, confirmCancelTicket,
    // rsvps
    rsvpFilter, setRsvpFilter, rsvpQuery, setRsvpQuery, rsvpList, rsvps: rsvpList.items, remind, exportRsvps, invitationLink, copyInvitation,
    // lifecycle
    publish, toggleSales, complete, toggleArchive, duplicate, cancelOpen, setCancelOpen, cancelReason, setCancelReason, confirmCancel, deleteOpen, setDeleteOpen, remove,
    // check-in
    code, setCode, submitCode, checking, results, flash, resting, cameraSupported, cameraOn, cameraError, startCamera, stopCamera,
  };
};

export type EventManageViewModel = ReturnType<typeof useEventManageViewModel>;
