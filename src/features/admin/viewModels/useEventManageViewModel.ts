import { useCallback, useEffect, useRef, useState } from 'react';
import { checkInTicket, fetchAdminEvents, fetchEventAttendees, undoCheckIn } from '../../../shared/models/adminService';
import type { AdminAttendee, AdminEventSummary } from '../../../shared/models/types';
import { downloadCsv } from '../../../shared/utils/csv';
import { bumpAdmin, useAdminAction, useAdminData } from './adminStore';

export type ManageTab = 'attendees' | 'checkin' | 'details';

export interface ScanResult {
  id: number;
  ok: boolean;
  message: string;
  at: string;
}

interface Detector {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
}
type DetectorCtor = new (opts: { formats: string[] }) => Detector;

/** ViewModel for one event in the admin: attendee list, CSV export, QR check-in. */
export const useEventManageViewModel = (eventId: string) => {
  const { data: events, isLoading: loadingEvent } = useAdminData<AdminEventSummary[]>(fetchAdminEvents, []);
  const summary = events.find((e) => e.event.id === eventId) ?? null;
  const { data: attendees, isLoading } = useAdminData<AdminAttendee[]>(() => fetchEventAttendees(eventId), [], [eventId]);
  const { busy, run } = useAdminAction();
  const [tab, setTab] = useState<ManageTab>('attendees');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const visible = attendees.filter((a) => !q || `${a.attendeeName} ${a.buyer} ${a.code} ${a.attendeeEmail}`.toLowerCase().includes(q));
  const checkedIn = attendees.filter((a) => a.status === 'USED').length;
  const awaitingPayment = attendees.filter((a) => a.status === 'PENDING_PAYMENT').length;

  const undo = (a: AdminAttendee) => run(`undo-${a.id}`, () => undoCheckIn(a.id), `${a.attendeeName}’s check-in was undone.`);

  const exportCsv = () =>
    summary &&
    downloadCsv(
      `${summary.event.slug}-attendees.csv`,
      ['Attendee', 'Email', 'Ticket code', 'Rate', 'Status', 'Registered by', 'Buyer email', 'Reference'],
      attendees.map((a) => [a.attendeeName, a.attendeeEmail, a.code, a.rate, a.status, a.buyer, a.buyerEmail, a.registrationRef]),
    );

  /* ── Check-in ─────────────────────────────────────── */
  const [code, setCode] = useState('');
  const [results, setResults] = useState<ScanResult[]>([]);
  const [checking, setChecking] = useState(false);

  const submitCode = useCallback(
    async (raw: string) => {
      if (!raw.trim()) return;
      setChecking(true);
      const res = await checkInTicket(eventId, raw);
      setChecking(false);
      setResults((r) => [{ id: Date.now(), ok: res.ok, message: res.message, at: new Date().toISOString() }, ...r].slice(0, 8));
      if (res.ok) {
        setCode('');
        bumpAdmin();
      }
    },
    [eventId],
  );

  const Ctor = (globalThis as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;
  const cameraSupported = !!Ctor && typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const last = useRef<{ value: string; at: number }>({ value: '', at: 0 });

  const stopCamera = useCallback(() => {
    window.clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCameraOn(false);
  }, []);

  const startCamera = useCallback(
    async (video: HTMLVideoElement | null) => {
      if (!Ctor || !video) return;
      setCameraError(null);
      try {
        stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        video.srcObject = stream.current;
        await video.play();
        setCameraOn(true);
        const detector = new Ctor({ formats: ['qr_code'] });
        timer.current = window.setInterval(async () => {
          try {
            const found = await detector.detect(video);
            const value = found[0]?.rawValue;
            const now = Date.now();
            // Ignore the same code for 3 s so one ticket isn't scanned twice.
            if (value && (value !== last.current.value || now - last.current.at > 3000)) {
              last.current = { value, at: now };
              void submitCode(value);
            }
          } catch {
            /* frame not ready */
          }
        }, 450);
      } catch {
        setCameraError('Camera access was blocked. Type the ticket code instead.');
        stopCamera();
      }
    },
    [Ctor, submitCode, stopCamera],
  );

  useEffect(() => stopCamera, [stopCamera]);

  return {
    summary, loadingEvent, isLoading, tab, setTab, query, setQuery, visible, attendees, checkedIn, awaitingPayment, undo, busy, exportCsv,
    code, setCode, submitCode, checking, results, cameraSupported, cameraOn, cameraError, startCamera, stopCamera,
  };
};

export type EventManageViewModel = ReturnType<typeof useEventManageViewModel>;
