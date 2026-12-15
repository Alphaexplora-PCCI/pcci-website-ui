import { Globe, Lock } from 'lucide-react';
import type { EventEditorViewModel } from '../viewModels/useEventEditorViewModel';
import { formatDate, formatPeso } from '../../../shared/utils/format';
import { Notice, Panel, ReviewRow, StepIntro, Stepper } from './adminUi';
import { DetailsFields, ProgrammeFields, RsvpFields, TicketFields, WhenFields } from './eventFormSections';

/*
 * The event phases, shared by the event wizard (new / edit) and the Event
 * settings tab: type → details → when & where → tickets or RSVP → programme →
 * review. Each page adds its own action bar.
 */

const TYPES = [
  {
    id: 'public' as const,
    icon: Globe,
    title: 'Public event',
    body: 'Listed on the website’s Events page for everyone. People register, pay online and get a QR e-ticket.',
    points: ['Member and guest rates', 'Online payment and e-tickets', 'Registrations, pause or resume sales'],
  },
  {
    id: 'members' as const,
    icon: Lock,
    title: 'Members only',
    body: 'Seen only by active PCCI members in the Member Portal. Members RSVP; the venue and schedule are shown to those attending.',
    points: ['Free RSVP, one seat per member', 'RSVP deadline and reminders', 'Invitation link for members'],
  },
];

const TypeStep = ({ vm, locked }: { vm: EventEditorViewModel; locked?: boolean }) => (
  <>
    <StepIntro title="What kind of event is this?">This decides who can see it. You can change it until the first registration or RSVP comes in.</StepIntro>
    {locked && <Notice title="The type can’t be changed any more.">People have already registered or answered the RSVP.</Notice>}
    <div role="radiogroup" aria-label="Event type" aria-disabled={locked || undefined} className="grid gap-4 md:grid-cols-2">
      {TYPES.map((t) => {
        const on = vm.draft.visibility === t.id;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={locked && !on}
            onClick={() => !locked && vm.set('visibility', t.id)}
            className={`adm-panel flex flex-col items-start gap-3 px-5 py-5 text-left transition-colors disabled:opacity-50 ${on ? 'border-adm-strong ring-1 ring-adm-strong' : 'enabled:hover:border-adm-line-strong'}`}
          >
            <span className="flex w-full items-center justify-between gap-3">
              <span className="flex items-center gap-2.5 text-[17px] text-adm-strong">
                <Icon className="h-4 w-4" aria-hidden />
                {t.title}
              </span>
              <span aria-hidden className={`grid h-4 w-4 place-items-center rounded-full border ${on ? 'border-adm-strong' : 'border-adm-line-strong'}`}>
                {on && <span className="h-2 w-2 rounded-full bg-adm-strong" />}
              </span>
            </span>
            <span className="text-sm text-adm-text">{t.body}</span>
            <ul className="space-y-1 text-[13px] text-adm-muted">
              {t.points.map((p) => (
                <li key={p} className="flex gap-2">
                  <span aria-hidden>·</span>
                  {p}
                </li>
              ))}
            </ul>
          </button>
        );
      })}
    </div>
  </>
);

const DetailsStep = ({ vm }: { vm: EventEditorViewModel }) => (
  <>
    <StepIntro title="Event details">
      Fields marked * are required. {vm.isDraftEvent ? 'Nothing goes live until you publish on the last phase.' : 'Changes show on the website once you save on the last phase.'}
    </StepIntro>
    <DetailsFields vm={vm} />
  </>
);

const WhenStep = ({ vm }: { vm: EventEditorViewModel }) => (
  <>
    <StepIntro title="When and where">Leave the date blank if it isn’t confirmed yet. The event then shows “Date to be confirmed”.</StepIntro>
    <WhenFields vm={vm} />
  </>
);

const TicketsStep = ({ vm }: { vm: EventEditorViewModel }) => (
  <>
    <StepIntro title="Tickets">One price for everyone, or tick the box to charge members and guests differently.</StepIntro>
    <TicketFields vm={vm} />
  </>
);

const RsvpStep = ({ vm }: { vm: EventEditorViewModel }) => (
  <>
    <StepIntro title="RSVP settings">Active members see this event in the Member Portal and answer Attending or Not attending. Each “attending” gets a free ticket for door check-in.</StepIntro>
    <RsvpFields vm={vm} />
  </>
);

const ProgrammeStep = ({ vm }: { vm: EventEditorViewModel }) => (
  <>
    <StepIntro title="Programme">Optional. Shown on the event page under Speakers and Agenda. Add one line per speaker or agenda item.</StepIntro>
    <ProgrammeFields vm={vm} />
  </>
);

const ReviewStep = ({ vm }: { vm: EventEditorViewModel }) => {
  const d = vm.draft;
  return (
    <>
      <StepIntro title={vm.isDraftEvent ? 'Check everything before publishing' : 'Check everything before saving'}>Use Edit on any line, or Back, to change something.</StepIntro>
      <div className="grid items-start gap-4 lg:grid-cols-[5fr_7fr] lg:gap-6">
        <Panel className="p-4">
          <p className="adm-sigma">{vm.membersOnly ? 'As members see it' : 'Website preview'}</p>
          <div className="mt-3 aspect-video overflow-hidden bg-adm-subtle">
            {d.photoUrl ? (
              <img src={d.photoUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center p-4 text-center text-[13px] text-adm-muted">No photo. The event shows its plain ticket card.</div>
            )}
          </div>
          <p className="mt-3 adm-head text-[17px] font-semibold text-adm-strong">{d.title || 'Untitled event'}</p>
          <p className="text-[13px] text-adm-muted">{[vm.previewDateLabel, vm.previewTimeLabel].filter(Boolean).join(' · ')}</p>
          <p className="text-[13px] text-adm-muted">{vm.membersOnly ? 'Venue shown after RSVP' : d.venue}</p>
        </Panel>
        <Panel className="px-5 py-2 sm:px-6">
          <ReviewRow label="Who can see" value={vm.membersOnly ? 'Members only: active members, in the Member Portal' : 'Public: the website’s Events page'} onEdit={() => vm.go(0)} />
          <ReviewRow label="Event name" value={d.title || 'Not set'} onEdit={() => vm.go(1)} />
          <ReviewRow label="Description" value={d.description || 'Not set'} onEdit={() => vm.go(1)} />
          <ReviewRow label="Photos" value={`${d.photoUrl ? 'Header photo' : 'No header photo'} · ${d.photos.length} more`} onEdit={() => vm.go(1)} />
          <ReviewRow label="Date & time" value={[vm.previewDateLabel, vm.previewTimeLabel].filter(Boolean).join(' · ')} onEdit={() => vm.go(2)} />
          <ReviewRow label="Venue" value={[d.venue, d.address].filter(Boolean).join(', ') || 'Not set'} onEdit={() => vm.go(2)} />
          {vm.membersOnly ? (
            <ReviewRow
              label="RSVP"
              value={`${d.capacity ? `${d.capacity} seats` : 'No seat limit'} · ${d.rsvpDeadline ? `answers until ${formatDate(d.rsvpDeadline)}` : 'answers until the event'}`}
              onEdit={() => vm.go(3)}
            />
          ) : (
            <>
              <ReviewRow
                label="Price"
                value={d.differentPrices ? `Members ${formatPeso(Number(d.memberRate) || 0)} · Guests ${formatPeso(Number(d.guestRate) || 0)}` : `${formatPeso(Number(d.memberRate) || 0)} for everyone`}
                onEdit={() => vm.go(3)}
              />
              <ReviewRow label="Capacity" value={d.capacity ? `${d.capacity} seats${d.allowGroup ? ' · group registration on' : ''}` : 'No limit'} onEdit={() => vm.go(3)} />
            </>
          )}
          {d.guidelines.trim() && <ReviewRow label="Guidelines" value={d.guidelines} onEdit={() => vm.go(3)} />}
          <ReviewRow label="Programme" value={`${d.speakers.filter((x) => x.name.trim()).length} speaker(s) · ${d.agenda.filter((a) => a.item.trim()).length} agenda item(s)`} onEdit={() => vm.go(4)} />
        </Panel>
      </div>
    </>
  );
};

/** The step bar, the current phase and the "needs fixing" line. `typeLocked`: people already registered, so the type stays. */
export const EventPhases = ({ vm, typeLocked }: { vm: EventEditorViewModel; typeLocked?: boolean }) => (
  <>
    <Stepper steps={vm.steps} current={vm.step} reached={vm.reached} onGo={vm.go} />
    {vm.step === 0 && <TypeStep vm={vm} locked={typeLocked} />}
    {vm.step === 1 && <DetailsStep vm={vm} />}
    {vm.step === 2 && <WhenStep vm={vm} />}
    {vm.step === 3 && (vm.membersOnly ? <RsvpStep vm={vm} /> : <TicketsStep vm={vm} />)}
    {vm.step === 4 && <ProgrammeStep vm={vm} />}
    {vm.step === 5 && <ReviewStep vm={vm} />}
    {vm.errorCount > 0 && (
      <p className="text-sm text-adm-danger-text" role="status">
        {vm.errorCount === 1 ? 'One thing needs fixing before you can continue.' : `${vm.errorCount} things need fixing before you can continue.`}
      </p>
    )}
  </>
);
