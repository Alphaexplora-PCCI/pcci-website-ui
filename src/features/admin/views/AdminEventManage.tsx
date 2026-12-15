import { useEffect, useRef, type ReactNode } from 'react';
import { CheckCircle2, Loader2, Pencil, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useParams } from 'react-router';
import { SCAN_REST_MS, useEventManageViewModel, type EventManageViewModel } from '../viewModels/useEventManageViewModel';
import { useEventEditorViewModel } from '../viewModels/useEventEditorViewModel';
import { formatDateTime } from '../../../shared/utils/format';
import { Btn, Confirm, Content, EmptyState, Field, FormSkeleton, Header, IconBtn, LinkBtn, Modal, Notice, Searchbar, Section, Table, Tabs, Td, TextAction, Tooltip, Tr, TableSkeleton, WizardBar } from './adminUi';
import { EventPhases } from './eventWizardSteps';
import { StatusBadge } from './adminStatus';
import { AudienceBadge, StateBadge } from './eventLabels';
import { Skel } from '../../../shared/components/Skeleton';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';

const ActionRow = ({ title, body, children }: { title: string; body: string; children: ReactNode }) => (
  <li className="flex flex-col gap-2 border-t border-adm-line py-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
    <span className="min-w-0">
      <span className="block text-sm text-adm-strong">{title}</span>
      <span className="block text-[13px] text-adm-muted">{body}</span>
    </span>
    <span className="shrink-0">{children}</span>
  </li>
);

/** Draft, cancelled, paused or archived: said once, above the tabs. */
const StateNotices = ({ vm }: { vm: EventManageViewModel }) => {
  const e = vm.summary!.event;
  return (
    <>
      {e.isDraft && (
        <Notice tone="warning" title="Draft. Only the Secretariat can see this.">
          {vm.membersOnly ? 'Publish it under Event settings to show it to active members in the Member Portal.' : 'Publish it under Event settings to list it on the website’s Events page.'}
        </Notice>
      )}
      {e.cancelled && <Notice tone="danger" title="This event was cancelled.">{e.cancelReason}</Notice>}
      {!e.cancelled && e.salesPaused && !vm.membersOnly && <Notice tone="warning" title="Registration is paused.">The event stays on the website, but nobody can register until you resume.</Notice>}
      {e.archived && <Notice title="Archived.">It’s out of your working lists. Restore it under Event settings to bring it back.</Notice>}
    </>
  );
};

/* ── Event settings: the event's phases (saved in place) and its actions ── */

const EventActions = ({ vm }: { vm: EventManageViewModel }) => {
  const s = vm.summary!;
  const e = s.event;
  return (
    <Section title="Event actions">
      <ul>
        {e.isDraft && (
          <ActionRow title="Publish" body={vm.membersOnly ? 'Show it to active members.' : 'List it on the website.'}>
            <Btn size="S" loading={vm.busy === 'publish'} onClick={() => void vm.publish()}>
              Publish
            </Btn>
          </ActionRow>
        )}
        {vm.live && !vm.membersOnly && (
          <ActionRow title={e.salesPaused ? 'Resume registration' : 'Pause registration'} body={e.salesPaused ? 'Let people register again.' : 'Stop new registrations for now.'}>
            <Btn size="S" variant="tertiary" loading={vm.busy === 'sales'} onClick={() => void vm.toggleSales()}>
              {e.salesPaused ? 'Resume' : 'Pause'}
            </Btn>
          </ActionRow>
        )}
        {vm.live && vm.membersOnly && s.rsvpOpen && (
          <ActionRow title="Remind members" body={`Email the ${s.rsvp?.pending ?? 0} active member(s) who haven’t answered.`}>
            <Btn size="S" variant="tertiary" loading={vm.busy === 'remind'} disabled={!s.rsvp?.pending} onClick={() => void vm.remind()}>
              Send reminder
            </Btn>
          </ActionRow>
        )}
        {vm.live && (
          <ActionRow title="Mark completed" body="After the event: moves it to Completed and closes registration.">
            <Btn size="S" variant="tertiary" loading={vm.busy === 'complete'} onClick={() => void vm.complete()}>
              Mark completed
            </Btn>
          </ActionRow>
        )}
        {!e.isDraft && (e.status === 'past' || e.cancelled || e.archived) && (
          <ActionRow title={e.archived ? 'Restore' : 'Archive'} body={e.archived ? 'Bring it back to the event lists.' : 'Tidy it out of your working lists. The website is unaffected.'}>
            <Btn size="S" variant="tertiary" loading={vm.busy === 'archive'} onClick={() => void vm.toggleArchive()}>
              {e.archived ? 'Restore' : 'Archive'}
            </Btn>
          </ActionRow>
        )}
        {vm.live && (
          <ActionRow title="Cancel event" body="Closes registration and emails everyone holding a ticket.">
            <Btn size="S" variant="danger-light" onClick={() => vm.setCancelOpen(true)}>
              Cancel event
            </Btn>
          </ActionRow>
        )}
        {(e.isDraft || (s.ticketsSold === 0 && s.cancelledTickets === 0)) && (
          <ActionRow title="Delete" body="Only for events with no registrations.">
            <Btn size="S" variant="danger-light" onClick={() => vm.setDeleteOpen(true)}>
              Delete
            </Btn>
          </ActionRow>
        )}
      </ul>
    </Section>
  );
};

const WhoCanSee = ({ vm, typeLocked }: { vm: EventManageViewModel; typeLocked: boolean }) => {
  const e = vm.summary!.event;
  return (
    <Section title="Who can see it">
      <div className="space-y-3 text-sm text-adm-text">
        {vm.membersOnly ? (
          <>
            <p>
              <strong className="font-medium text-adm-strong">Members only.</strong> Active members see it in the Member Portal under Events &amp; tickets. It is not listed on the website, and anyone else who opens the link is asked to log in.
            </p>
            <code className="adm-num block truncate border border-adm-line bg-adm-subtle px-3 py-1.5 text-[13px]">{vm.invitationLink}</code>
            <Btn size="S" variant="tertiary" onClick={() => void vm.copyInvitation()}>
              Copy invitation link
            </Btn>
          </>
        ) : (
          <p>
            <strong className="font-medium text-adm-strong">Public.</strong> {e.isDraft ? 'Once published, it is listed' : 'Listed'} on the website’s Events page for everyone. Members get the member price when signed in.
          </p>
        )}
        <p className="text-[13px] text-adm-muted">
          {typeLocked ? 'The type is fixed now that people have registered or answered.' : 'To change it, open phase 1, Event type, then save on Review.'}
        </p>
      </div>
    </Section>
  );
};

/** Event settings: the same phases as the event wizard, saved in place, with the event's actions beside them. */
const EventSettings = ({ vm }: { vm: EventManageViewModel }) => {
  const editor = useEventEditorViewModel(vm.summary!.event.id, { inline: true });
  if (editor.loading) return <FormSkeleton fields={6} aside />;
  const s = vm.summary!;
  // The type can change only until the first registration or RSVP.
  const typeLocked = s.ticketsSold > 0 || s.cancelledTickets > 0 || !!(s.rsvp && s.rsvp.attending + s.rsvp.declined > 0);
  const last = editor.steps.length - 1;
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0 space-y-6">
        <EventPhases vm={editor} typeLocked={typeLocked} />
        <WizardBar step={editor.step} total={editor.steps.length} onBack={() => editor.go(editor.step - 1)} busy={!!editor.busy}>
          <div className="flex items-center gap-2">
            {editor.dirty && (
              <Btn variant="tertiary" onClick={editor.reset} disabled={!!editor.busy}>
                Discard
              </Btn>
            )}
            {editor.step < last ? (
              <Btn onClick={editor.next}>Next</Btn>
            ) : (
              <Btn loading={editor.busy === 'save' || editor.busy === 'draft'} disabled={!editor.dirty} onClick={() => void editor.save(editor.isDraftEvent)}>
                Save changes
              </Btn>
            )}
          </div>
        </WizardBar>
        <p className="text-[13px] text-adm-muted" role="status">
          {editor.dirty ? 'Unsaved changes. Save them on Review.' : s.event.isDraft ? 'Saved as a draft. Publish it under Event actions.' : 'All changes saved. They show on the website right away.'}
        </p>
      </div>
      <div className="space-y-6 xl:sticky xl:top-6">
        <EventActions vm={vm} />
        <WhoCanSee vm={vm} typeLocked={typeLocked} />
      </div>
    </div>
  );
};

/** What each ticket status means (shown on hover or focus). */
const STATUS_HINT: Record<string, string> = {
  VALID: 'Valid: paid (or free). The guest can be checked in at the door.',
  USED: 'Checked in: already admitted at the door. Use Undo check-in if it was scanned by mistake.',
  CANCELLED: 'Cancelled: this ticket can no longer be used and its seat went back on sale.',
};

/* ── RSVP manager ─────────────────────────────────────── */

const RSVP_HEAD = ['Member', { label: 'Email', className: 'hidden lg:table-cell' }, { label: 'Answered', className: 'hidden md:table-cell' }, { label: 'Ticket', className: 'hidden sm:table-cell' }];

const Rsvps = ({ vm }: { vm: EventManageViewModel }) => {
  const s = vm.summary!;
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="RSVP answer" className="flex gap-1 text-[13px]">
          {(
            [
              ['attending', 'Attending', s.rsvp?.attending],
              ['declined', 'Not attending', s.rsvp?.declined],
              ['pending', 'No reply', s.rsvp?.pending],
            ] as const
          ).map(([id, label, n]) => (
            <button
              key={id}
              type="button"
              aria-pressed={vm.rsvpFilter === id}
              onClick={() => vm.setRsvpFilter(id)}
              className={`h-8 rounded-[3px] px-3 ${vm.rsvpFilter === id ? 'bg-adm-strong text-adm-on-primary' : 'text-adm-text hover:bg-adm-subtle'}`}
            >
              {label} <span className="adm-num opacity-70">{n ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {vm.live && s.rsvpOpen && (
            <Btn variant="tertiary" loading={vm.busy === 'remind'} disabled={!s.rsvp?.pending} onClick={() => void vm.remind()}>
              Remind no-replies
            </Btn>
          )}
          <Btn variant="tertiary" onClick={() => void vm.exportRsvps()} loading={vm.exporting}>
            Export CSV
          </Btn>
        </div>
      </div>
      <Searchbar value={vm.rsvpQuery} onChange={vm.setRsvpQuery} placeholder="Search name, business or member ID…" />
      {vm.rsvpList.isLoading ? (
        <TableSkeleton head={RSVP_HEAD} label="Loading RSVPs" />
      ) : vm.rsvps.length === 0 ? (
        <EmptyState
          title={
            vm.rsvpQuery
              ? `No members match “${vm.rsvpQuery}”.`
              : vm.rsvpFilter === 'pending'
                ? 'Every active member has answered.'
                : vm.rsvpFilter === 'attending'
                  ? 'No one has said yes yet.'
                  : 'No one has declined.'
          }
        />
      ) : (
        <>
          <Table head={RSVP_HEAD}>
            {vm.rsvps.map((r) => (
              <Tr key={r.id}>
                <Td className="w-full max-w-0">
                  <span className="block truncate font-medium text-adm-strong">{r.name}</span>
                  <span className="block truncate text-[13px] text-adm-muted">
                    {r.businessName}
                    {r.memberId ? ` · ${r.memberId}` : ''}
                  </span>
                </Td>
                <Td className="hidden text-[13px] lg:table-cell">{r.email}</Td>
                <Td className="adm-num hidden text-[13px] md:table-cell">{r.respondedAt ? formatDateTime(r.respondedAt) : 'Not yet'}</Td>
                <Td className="hidden sm:table-cell">
                  {r.ticketCode ? (
                    <span className="adm-num text-[13px]">
                      {r.ticketCode}
                      {r.checkedIn && <span className="ml-2 text-adm-success-text">checked in</span>}
                    </span>
                  ) : (
                    <span className="text-[13px] text-adm-faint">None</span>
                  )}
                </Td>
              </Tr>
            ))}
          </Table>
          <LoadMoreSentinel list={vm.rsvpList} tone="admin" />
        </>
      )}
    </div>
  );
};

/* ── Registrations / attendees ────────────────────────── */

const HEAD = ['Attendee', { label: 'Ticket code', className: 'hidden sm:table-cell' }, { label: 'Registered by', className: 'hidden lg:table-cell' }, 'Status', { label: 'Actions', srOnly: true }];

const Attendees = ({ vm }: { vm: EventManageViewModel }) => (
  <div className="space-y-4">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Searchbar value={vm.query} onChange={vm.setQuery} placeholder="Search name or ticket code…" />
      <Btn variant="tertiary" onClick={() => void vm.exportCsv()} loading={vm.exporting} disabled={!vm.ticketCount}>
        Export CSV
      </Btn>
    </div>
    {vm.isLoading ? (
      <TableSkeleton head={HEAD} label="Loading attendees" />
    ) : vm.visible.length === 0 ? (
      <EmptyState title={vm.query ? `No attendees match “${vm.query}”.` : vm.membersOnly ? 'No tickets yet. Each member who RSVPs “attending” gets one.' : 'No registrations yet. Registrations from the website appear here.'} />
    ) : (
      <>
        <Table head={HEAD}>
          {vm.visible.map((a) => (
            <Tr key={a.id}>
              <Td className="w-full max-w-0">
                <span className={`block truncate font-medium ${a.status === 'CANCELLED' ? 'text-adm-muted line-through' : 'text-adm-strong'}`}>{a.attendeeName}</span>
                <span className="block text-[13px] text-adm-muted">
                  {a.fromRsvp ? 'RSVP' : `${a.rate} rate`}
                  <span className="sm:hidden"> · {a.code}</span>
                </span>
              </Td>
              <Td className="adm-num hidden text-[13px] sm:table-cell">{a.code}</Td>
              <Td className="hidden lg:table-cell">
                <span className="block">{a.buyer}</span>
                <span className="block text-[13px] text-adm-muted">{a.registrationRef}</span>
              </Td>
              <Td>
                <Tooltip text={STATUS_HINT[a.status]}>
                  <span tabIndex={0} className="cursor-help rounded-[3px] focus-visible:outline-2 focus-visible:outline-adm-accent">
                    <StatusBadge status={a.status} />
                  </span>
                </Tooltip>
              </Td>
              <Td className="text-right">
                <div className="flex items-center justify-end gap-3">
                  {a.status === 'USED' && (
                    <Tooltip text="Undo check-in: mark the guest as not yet admitted (if the ticket was scanned by mistake).">
                      <TextAction disabled={vm.busy === `undo-${a.id}`} onClick={() => void vm.undo(a)}>
                        Undo check-in
                      </TextAction>
                    </Tooltip>
                  )}
                  {a.status !== 'CANCELLED' && (
                    <Tooltip text="Edit (correct) the name or email on this ticket, for example a typo or a colleague attending instead.">
                      <IconBtn label={`Edit ticket of ${a.attendeeName}`} onClick={() => vm.openCorrect(a)}>
                        <Pencil className="h-4 w-4" />
                      </IconBtn>
                    </Tooltip>
                  )}
                  {a.status === 'VALID' && (
                    <Tooltip text="Cancel this ticket: it can no longer be used at the door and the seat goes back on sale. Refunds are handled by the Treasurer.">
                      <TextAction label={`Cancel ticket ${a.code}`} tone="danger" onClick={() => vm.setToCancelTicket(a)}>
                        Cancel
                      </TextAction>
                    </Tooltip>
                  )}
                </div>
              </Td>
            </Tr>
          ))}
        </Table>
        <LoadMoreSentinel list={vm.more} tone="admin" />
      </>
    )}
  </div>
);

/* ── Door check-in ────────────────────────────────────── */

const CheckIn = ({ vm }: { vm: EventManageViewModel }) => {
  const video = useRef<HTMLVideoElement>(null);
  // Turn the camera off when leaving the check-in tab.
  const stop = vm.stopCamera;
  useEffect(() => stop, [stop]);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Section title="Scan or search a ticket">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#151514]">
          <video ref={video} muted playsInline autoPlay className={`absolute inset-0 h-full w-full object-cover ${vm.cameraOn ? '' : 'opacity-0'}`} />
          {vm.cameraOn ? (
            <span className="pointer-events-none absolute inset-[18%] border-2 border-white/80" aria-hidden />
          ) : (
            <p className="absolute inset-0 grid place-items-center px-8 text-center text-sm text-white/70">
              {vm.cameraSupported ? 'Start the camera, then point it at the QR code on the guest’s e-ticket.' : 'This browser can’t use the camera. Type the code printed under the QR instead.'}
            </p>
          )}
          {vm.cameraOn && vm.resting && (
            <div role="status" className={`absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-white ${vm.checking || !vm.flash ? 'bg-[#151514]/95' : vm.flash.ok ? 'bg-[#0b7a3e]' : 'bg-[#b42318]'}`}>
              {vm.checking || !vm.flash ? (
                <>
                  <Loader2 className="h-8 w-8 animate-spin" aria-hidden />
                  <p className="text-[15px]">Checking ticket…</p>
                </>
              ) : (
                <>
                  {vm.flash.ok ? <CheckCircle2 className="h-10 w-10" aria-hidden /> : <XCircle className="h-10 w-10" aria-hidden />}
                  <p className="text-lg font-medium">{vm.flash.message}</p>
                  <p className="text-[13px] text-white/80">Next scan in a moment…</p>
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-white/25" aria-hidden>
                    <motion.span key={vm.flash.id} className="block h-full origin-left bg-white" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: SCAN_REST_MS / 1000, ease: 'linear' }} />
                  </span>
                </>
              )}
            </div>
          )}
          {vm.flash && !vm.resting && (
            <p
              role="status"
              className={`absolute inset-x-0 bottom-0 px-4 py-3 text-center text-[15px] font-medium text-white ${vm.flash.ok ? 'bg-[#0b7a3e]/95' : 'bg-[#b42318]/95'}`}
            >
              {vm.flash.ok ? '✓ ' : '✕ '}
              {vm.flash.message}
            </p>
          )}
        </div>
        {vm.cameraSupported && (
          <div className="mt-3">
            {vm.cameraOn ? (
              <Btn variant="tertiary" size="L" onClick={vm.stopCamera}>
                Stop camera
              </Btn>
            ) : (
              <Btn size="L" onClick={() => void vm.startCamera(video.current)} disabled={!vm.live}>
                Start scanning
              </Btn>
            )}
          </div>
        )}
        {vm.cameraError && <p className="mt-2 text-[13px] text-adm-danger-text">{vm.cameraError}</p>}
        <form
          className="mt-6 flex flex-col gap-2 border-t border-adm-line pt-5 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            void vm.submitCode(vm.code);
          }}
        >
          <label className="block flex-1">
            <span className="mb-1.5 block text-[13px] font-medium text-adm-text">Ticket code</span>
            <input value={vm.code} onChange={(e) => vm.setCode(e.target.value.toUpperCase())} placeholder="EV-XMAS-7Q2K" className="adm-input adm-num uppercase" autoCapitalize="characters" />
          </label>
          <Btn type="submit" size="L" loading={vm.checking} disabled={!vm.code.trim()}>
            Check in
          </Btn>
        </form>
        <p className="mt-3 text-[13px] text-adm-muted">
          No ticket on hand? Find the guest by name under{' '}
          <TextAction tone="link" onClick={() => vm.setTab('attendees')}>
            {vm.membersOnly ? 'Attendees' : 'Registrations'}
          </TextAction>{' '}
          and use their ticket code.
        </p>
      </Section>

      <Section title="At the door" aside={<span className="adm-num text-[13px] text-adm-muted">{vm.checkedIn} of {vm.ticketCount} in</span>}>
        <div className="h-1 bg-adm-line">
          <div className="h-full bg-adm-strong transition-[width]" style={{ width: `${vm.ticketCount ? (vm.checkedIn / vm.ticketCount) * 100 : 0}%` }} />
        </div>
        {vm.results.length === 0 ? (
          <p className="mt-6 text-[13px] text-adm-muted">Each scan is listed here.</p>
        ) : (
          <ul className="mt-4">
            {vm.results.map((r) => (
              <li key={r.id} className="flex items-start gap-3 border-t border-adm-line py-3" role="status">
                <span className="adm-num w-16 shrink-0 text-[13px] text-adm-muted">{formatDateTime(r.at).split(', ').pop()}</span>
                <span className={`flex-1 text-sm ${r.ok ? 'text-adm-success-text' : 'text-adm-danger-text'}`}>{r.message}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
};

/** One event: RSVPs or registrations, door check-in (from 2 hours before the start) and event settings. */
export const AdminEventManage = () => {
  const { id = '' } = useParams();
  const vm = useEventManageViewModel(id);
  const back = { to: '/admin/events', label: 'All events' };

  if (!vm.summary)
    return (
      <>
        <Header title={vm.loadingEvent ? <Skel className="h-8 w-80 max-w-full" /> : 'Event not found'} subtitle={vm.loadingEvent ? <Skel className="h-4 w-56" /> : undefined} back={back} />
        <Content>
          {vm.loadingEvent ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="adm-panel space-y-3 px-4 py-4">
                    <Skel className="h-3 w-20" />
                    <Skel className="h-6 w-16" />
                  </div>
                ))}
              </div>
              <TableSkeleton head={HEAD} rows={5} label="Loading the event" />
            </div>
          ) : (
            <EmptyState title="This event no longer exists." />
          )}
        </Content>
      </>
    );

  const e = vm.summary.event;
  const opens = vm.checkInOpensAt ? formatDateTime(vm.checkInOpensAt) : null;
  const checkInHint = vm.checkInOpen
    ? undefined
    : !vm.live
      ? 'Door check-in is only for published, upcoming events.'
      : vm.checkInClosed
        ? 'Door check-in is closed. The event day has ended.'
        : opens
          ? `Door check-in opens ${opens}, 2 hours before the event starts.`
          : 'Set the event date and start time first.';
  const tabs = [
    ...(vm.membersOnly ? [{ id: 'rsvps' as const, label: 'RSVPs', count: (vm.summary.rsvp?.attending ?? 0) + (vm.summary.rsvp?.declined ?? 0) }] : []),
    { id: 'attendees' as const, label: vm.membersOnly ? 'Attendees' : 'Registrations', count: vm.ticketCount },
    { id: 'checkin' as const, label: 'Door check-in', disabled: !vm.checkInOpen, hint: checkInHint },
    { id: 'settings' as const, label: 'Event settings' },
  ];

  return (
    <>
      <Header
        title={e.title}
        subtitle={
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span>{[e.dateLabel, e.timeLabel, e.venue].filter(Boolean).join(', ')}</span>
            <AudienceBadge event={e} />
            <StateBadge event={e} />
          </span>
        }
        back={back}
        actions={
          <>
            <Tooltip text="Start a new draft with the same details, tickets and programme. Set its date, then publish it.">
              <Btn variant="tertiary" loading={vm.busy === 'duplicate'} onClick={() => void vm.duplicate()}>
                Duplicate
              </Btn>
            </Tooltip>
            {vm.membersOnly ? (
              <Btn variant="tertiary" onClick={() => void vm.copyInvitation()}>
                Copy invitation link
              </Btn>
            ) : (
              !e.isDraft && (
                <LinkBtn to={`/events/${e.slug}`} variant="tertiary">
                  View on website
                </LinkBtn>
              )
            )}
          </>
        }
      />
      <Content className="space-y-5">
        <StateNotices vm={vm} />
        <Tabs label="Event sections" items={tabs} value={vm.tab} onChange={vm.setTab} />
        {vm.tab === 'rsvps' && <Rsvps vm={vm} />}
        {vm.tab === 'attendees' && <Attendees vm={vm} />}
        {vm.tab === 'checkin' &&
          (vm.checkInOpen ? (
            <CheckIn vm={vm} />
          ) : (
            <Notice title={vm.live && !vm.checkInClosed ? 'Door check-in isn’t open yet.' : 'Door check-in is not available.'}>
              {checkInHint}
              {vm.live && !vm.checkInClosed ? ' The tab unlocks on its own when the time comes.' : ''}
            </Notice>
          ))}
        {vm.tab === 'settings' && <EventSettings vm={vm} />}
      </Content>

      <Modal
        open={vm.cancelOpen}
        onClose={() => vm.setCancelOpen(false)}
        title="Cancel this event?"
        footer={
          <>
            <Btn variant="tertiary" onClick={() => vm.setCancelOpen(false)} disabled={vm.busy === 'cancel'}>
              Keep event
            </Btn>
            <Btn variant="danger" loading={vm.busy === 'cancel'} disabled={vm.cancelReason.trim().length < 5} onClick={() => void vm.confirmCancel()}>
              Cancel event
            </Btn>
          </>
        }
      >
        <p className="text-sm text-adm-text">
          Registration and RSVPs close, the event page shows it as cancelled, and everyone holding a ticket gets an email with your reason. Refunds are handled by the Treasurer.
        </p>
        <Field label="Reason" required hint="Shown on the event page and in the email." className="mt-4">
          <textarea rows={3} value={vm.cancelReason} onChange={(ev) => vm.setCancelReason(ev.target.value)} className="adm-input resize-y" />
        </Field>
      </Modal>

      <Modal
        open={!!vm.toCorrect}
        onClose={() => vm.setToCorrect(null)}
        title="Correct ticket"
        footer={
          <>
            <Btn variant="tertiary" onClick={() => vm.setToCorrect(null)} disabled={vm.busy === 'correct'}>
              Cancel
            </Btn>
            <Btn loading={vm.busy === 'correct'} disabled={vm.correction.name.trim().length < 2} onClick={() => void vm.saveCorrection()}>
              Save
            </Btn>
          </>
        }
      >
        <p className="adm-num mb-4 text-[13px] text-adm-muted">{vm.toCorrect?.code}</p>
        <div className="space-y-4">
          <Field label="Name on ticket" required>
            <input value={vm.correction.name} onChange={(ev) => vm.setCorrection({ ...vm.correction, name: ev.target.value })} className="adm-input" />
          </Field>
          <Field label="Email">
            <input type="email" value={vm.correction.email} onChange={(ev) => vm.setCorrection({ ...vm.correction, email: ev.target.value })} className="adm-input" />
          </Field>
        </div>
      </Modal>

      <Confirm open={!!vm.toCancelTicket} onClose={() => vm.setToCancelTicket(null)} title="Cancel this ticket?" confirmLabel="Cancel ticket" busy={vm.busy === 'cancel-ticket'} onConfirm={() => void vm.confirmCancelTicket()}>
        <strong>{vm.toCancelTicket?.attendeeName}</strong> ({vm.toCancelTicket?.code}) can no longer check in and the seat goes back on sale.
        {vm.toCancelTicket?.fromRsvp ? ' Their RSVP changes to “not attending”.' : ' A refund, if any, is handled by the Treasurer.'}
      </Confirm>

      <Confirm open={vm.deleteOpen} onClose={() => vm.setDeleteOpen(false)} title="Delete this event?" confirmLabel="Delete" busy={vm.busy === 'delete'} onConfirm={() => void vm.remove()}>
        <strong>{e.title}</strong> will be removed for good. This can’t be undone.
      </Confirm>
    </>
  );
};
