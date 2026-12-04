import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowUpRight, Camera, CameraOff, CheckCircle2, Download, XCircle } from 'lucide-react';
import { useEventManageViewModel, type EventManageViewModel } from '../viewModels/useEventManageViewModel';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { formatDateTime, formatPesoStrict } from '../../../shared/utils/format';
import { AdminPage, Blank, Btn, Loading, RuledList, SearchField, Tabs, Toolbar } from './adminUi';
import { AdminEventEditor } from './AdminEventEditor';

const Attendees = ({ vm }: { vm: EventManageViewModel }) => (
  <>
    <Toolbar>
      <SearchField value={vm.query} onChange={vm.setQuery} placeholder="Search name or ticket code" />
      <Btn tone="ghost" size="sm" onClick={vm.exportCsv} disabled={!vm.attendees.length} className="self-start sm:self-auto">
        <Download className="h-4 w-4" /> Export CSV
      </Btn>
    </Toolbar>
    <div className="mt-6">
      {vm.isLoading ? (
        <Loading />
      ) : vm.visible.length === 0 ? (
        <Blank title="No attendees yet" body="Registrations from the website appear here." />
      ) : (
        <RuledList>
          {vm.visible.map((a) => (
            <li key={a.id} className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-[1fr_9rem_10rem_auto] sm:items-center sm:gap-5">
              <span className="min-w-0">
                <span className="block font-semibold text-night">{a.attendeeName}</span>
                <span className="block truncate text-sm text-slate">
                  {a.rate} · registered by {a.buyer}
                </span>
              </span>
              <code className="text-sm text-ink">{a.code}</code>
              <StatusBadge status={a.status} className="justify-self-start" />
              <span className="sm:text-right">
                {a.status === 'USED' && (
                  <Btn tone="quiet" className="text-sm" busy={vm.busy === `undo-${a.id}`} onClick={() => void vm.undo(a)}>
                    Undo check-in
                  </Btn>
                )}
              </span>
            </li>
          ))}
        </RuledList>
      )}
    </div>
  </>
);

const CheckIn = ({ vm }: { vm: EventManageViewModel }) => {
  const video = useRef<HTMLVideoElement>(null);
  // Turn the camera off when leaving the check-in tab.
  const stop = vm.stopCamera;
  useEffect(() => stop, [stop]);
  return (
    <div className="mt-6 grid gap-10 lg:grid-cols-2">
      <div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-night">
          <video ref={video} muted playsInline className={`h-full w-full object-cover ${vm.cameraOn ? '' : 'hidden'}`} />
          {vm.cameraOn ? (
            <span className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-gold-400/90" aria-hidden />
          ) : (
            <div className="absolute inset-0 grid place-items-center px-8 text-center text-white/70">
              <p className="text-[15px]">
                {vm.cameraSupported ? 'Point the camera at the QR code on the guest’s e-ticket.' : 'This browser can’t scan QR codes. Type the code printed under the QR instead.'}
              </p>
            </div>
          )}
        </div>
        {vm.cameraSupported && (
          <div className="mt-3">
            {vm.cameraOn ? (
              <Btn tone="ghost" onClick={vm.stopCamera}>
                <CameraOff className="h-4 w-4" /> Stop camera
              </Btn>
            ) : (
              <Btn tone="primary" onClick={() => void vm.startCamera(video.current)}>
                <Camera className="h-4 w-4" /> Start scanning
              </Btn>
            )}
          </div>
        )}
        {vm.cameraError && <p className="mt-2 text-sm text-maroon-700">{vm.cameraError}</p>}

        <form
          className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            void vm.submitCode(vm.code);
          }}
        >
          <label className="block flex-1">
            <span className="mb-1.5 block text-sm font-semibold text-ink">Ticket code</span>
            <input value={vm.code} onChange={(e) => vm.setCode(e.target.value.toUpperCase())} placeholder="EV-XMAS-7Q2K" className="field-input font-mono uppercase" autoCapitalize="characters" />
          </label>
          <Btn type="submit" tone="gold" busy={vm.checking} disabled={!vm.code.trim()}>
            Check in
          </Btn>
        </form>
      </div>

      <div>
        <h2 className="font-display text-2xl font-bold text-night">At the door</h2>
        <p className="mt-1 text-[15px] text-slate">
          <span className="font-semibold text-ink tabular-nums">{vm.checkedIn}</span> of {vm.attendees.length} checked in
          {vm.awaitingPayment > 0 && ` · ${vm.awaitingPayment} awaiting payment`}
        </p>
        {vm.results.length === 0 ? (
          <p className="mt-6 border-y border-line py-8 text-center text-sm text-slate">Scans appear here.</p>
        ) : (
          <RuledList className="mt-6">
            {vm.results.map((r) => (
              <li key={r.id} className="flex items-start gap-3 py-3.5" role="status">
                {r.ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-jade" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" />}
                <span className={`flex-1 text-[15px] ${r.ok ? 'font-semibold text-night' : 'text-ink'}`}>{r.message}</span>
                <span className="text-sm text-slate">{formatDateTime(r.at).split(', ').pop()}</span>
              </li>
            ))}
          </RuledList>
        )}
      </div>
    </div>
  );
};

/** One event: attendees, door check-in, and the event details editor. */
export const AdminEventManage = () => {
  const { id = '' } = useParams();
  const vm = useEventManageViewModel(id);
  const back = (
    <Link to="/admin/events" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate hover:text-night">
      <ArrowLeft className="h-4 w-4" /> All events
    </Link>
  );

  if (id === 'new')
    return (
      <AdminPage title="New event" intro="It appears on the website’s Events page as soon as you publish." back={back}>
        <AdminEventEditor event={null} />
      </AdminPage>
    );

  if (!vm.summary)
    return (
      <AdminPage title={vm.loadingEvent ? 'Loading…' : 'Event not found'} back={back}>
        {vm.loadingEvent ? <Loading /> : <Blank title="This event no longer exists" />}
      </AdminPage>
    );

  const { event, ticketsSold, collected } = vm.summary;
  const figures: [string, string][] = [
    ['Tickets', `${ticketsSold}${event.capacity ? ` / ${event.capacity}` : ''}`],
    ['Checked in', String(vm.checkedIn)],
    ['Awaiting payment', String(vm.awaitingPayment)],
    ['Collected', formatPesoStrict(collected)],
  ];

  return (
    <AdminPage
      title={event.title}
      intro={`${event.dateLabel}${event.timeLabel ? ` · ${event.timeLabel}` : ''} · ${event.venue}`}
      back={back}
      actions={
        <Link to={`/events/${event.slug}`} className="inline-flex h-11 items-center gap-1.5 rounded-full border border-night/15 bg-white px-5 text-[15px] font-semibold text-night hover:border-night">
          View on website <ArrowUpRight className="h-4 w-4" />
        </Link>
      }
    >
      <dl className="grid grid-cols-2 border-y border-line sm:grid-cols-4">
        {figures.map(([k, v], i) => (
          <div key={k} className={`border-line py-4 pr-3 ${i % 2 === 1 ? 'border-l pl-4' : ''} ${i >= 2 ? 'border-t sm:border-t-0' : ''} ${i === 2 ? 'sm:border-l sm:pl-4' : ''}`}>
            <dd className="font-display text-3xl leading-none font-extrabold text-night tabular-nums">{v}</dd>
            <dt className="mt-1.5 text-sm text-slate">{k}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-8">
        <Tabs
          label="Event sections"
          items={[
            { id: 'attendees' as const, label: 'Attendees', count: vm.attendees.length },
            { id: 'checkin' as const, label: 'Check-in' },
            { id: 'details' as const, label: 'Details' },
          ]}
          value={vm.tab}
          onChange={vm.setTab}
        />
        {vm.tab === 'attendees' && <Attendees vm={vm} />}
        {vm.tab === 'checkin' && <CheckIn vm={vm} />}
        {vm.tab === 'details' && (
          <div className="mt-6">
            <AdminEventEditor event={event} />
          </div>
        )}
      </div>
    </AdminPage>
  );
};
