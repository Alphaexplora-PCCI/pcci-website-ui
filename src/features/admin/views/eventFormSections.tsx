/**
 * The event form, section by section. The wizard shows one section per
 * phase; the Event settings tab shows them all on one page. Both use the
 * same ViewModel (useEventEditorViewModel), so they behave the same.
 */
import { Plus, X } from 'lucide-react';
import { digitsOnly, type EventDraftField, type EventEditorViewModel } from '../viewModels/useEventEditorViewModel';
import { Btn, Check2, Field, FormSection, IconBtn } from './adminUi';
import { ImageUploadField, PhotosField } from './ImageUpload';

type InputDef = { key: EventDraftField; label: string; required?: boolean; hint?: string; type?: string; placeholder?: string; full?: boolean; numeric?: boolean };

const input = (vm: EventEditorViewModel, f: InputDef) => (
  <Field key={f.key} label={f.label} required={f.required} error={vm.errors[f.key]} hint={f.hint} className={f.full ? 'sm:col-span-2' : ''}>
    <input
      type={f.numeric ? 'text' : (f.type ?? 'text')}
      inputMode={f.numeric ? 'numeric' : undefined}
      pattern={f.numeric ? '[0-9]*' : undefined}
      placeholder={f.placeholder}
      value={String(vm.draft[f.key])}
      // Numeric fields take digits only; letters and symbols are dropped as they are typed.
      onChange={(e) => vm.set(f.key, (f.numeric ? digitsOnly(e.target.value) : e.target.value) as never)}
      aria-invalid={vm.errors[f.key] ? true : undefined}
      className="adm-input"
    />
  </Field>
);

const area = (vm: EventEditorViewModel, key: EventDraftField, label: string, rows: number, opts: { required?: boolean; hint?: string } = {}) => (
  <Field label={label} required={opts.required} error={vm.errors[key]} hint={opts.hint} className="sm:col-span-2">
    <textarea rows={rows} value={String(vm.draft[key])} onChange={(e) => vm.set(key, e.target.value as never)} aria-invalid={vm.errors[key] ? true : undefined} className="adm-input resize-y" />
  </Field>
);

export const DetailsFields = ({ vm }: { vm: EventEditorViewModel }) => (
  <>
    <FormSection title="Name and description">
      {input(vm, { key: 'title', label: 'Event name', required: true, full: true })}
      {input(vm, { key: 'subtitle', label: 'Subtitle', hint: 'One line under the title (optional).', full: true })}
      {area(vm, 'description', 'Description', 5, { required: true })}
      {input(vm, { key: 'tags', label: 'Tags', hint: 'Comma-separated, e.g. Networking, Seminar', full: true })}
    </FormSection>
    <FormSection title="Photos" hint="The header photo shows on the event card and page. Extra photos appear in a strip on the event page.">
      <ImageUploadField
        label="Header photo"
        value={vm.draft.photoUrl}
        onChange={(url) => vm.set('photoUrl', url)}
        role="hero"
        folder="events"
        name={vm.draft.title}
        error={vm.errors.photoUrl}
      />
      <PhotosField
        label="More photos"
        photos={vm.draft.photos.map((src) => ({ src, caption: '' }))}
        onChange={(list) => vm.set('photos', list.map((p) => p.src))}
        folder="events"
        name={vm.draft.title}
        max={20}
      />
    </FormSection>
  </>
);

export const WhenFields = ({ vm }: { vm: EventEditorViewModel }) => (
  <FormSection
    title="Date and place"
    hint={
      vm.membersOnly
        ? 'For members-only events, the venue is shown only to members who RSVP “attending”. Door check-in opens 2 hours before the start time.'
        : 'Door check-in opens 2 hours before the start time.'
    }
  >
    {input(vm, { key: 'date', label: 'Date', type: 'date' })}
    <div className="grid grid-cols-2 gap-3">
      {input(vm, { key: 'startTime', label: 'Starts', type: 'time' })}
      {input(vm, { key: 'endTime', label: 'Ends', type: 'time' })}
    </div>
    {!vm.draft.startTime && vm.draft.timeLabel && (
      <p className="text-[13px] text-adm-muted sm:col-span-2">Currently shown as “{vm.draft.timeLabel}”. Set the start time so door check-in knows when to open.</p>
    )}
    {input(vm, { key: 'venue', label: 'Venue', required: true, placeholder: 'Venue to be announced' })}
    {input(vm, { key: 'address', label: 'Address' })}
    {!vm.isNew && (
      <Field label="Stage">
        <select value={vm.draft.status} onChange={(e) => vm.set('status', e.target.value as 'upcoming' | 'past')} className="adm-input">
          <option value="upcoming">Upcoming</option>
          <option value="past">Completed (shown as a past event)</option>
        </select>
      </Field>
    )}
  </FormSection>
);

export const TicketFields = ({ vm }: { vm: EventEditorViewModel }) => (
  <FormSection title="Price and seats">
    <div className="sm:col-span-2">
      <Check2 checked={vm.draft.differentPrices} onChange={(v) => vm.set('differentPrices', v)}>
        Members and non-members (guests) pay different prices
      </Check2>
    </div>
    {input(vm, {
      key: 'memberRate',
      label: vm.draft.differentPrices ? 'Member price (₱)' : 'Price (₱)',
      numeric: true,
      hint: vm.draft.differentPrices ? 'For signed-in active members. 0 = free.' : 'Everyone pays this. 0 = free.',
    })}
    {vm.draft.differentPrices && input(vm, { key: 'guestRate', label: 'Guest price (₱)', numeric: true, hint: 'For non-members. 0 = free.' })}
    {input(vm, { key: 'capacity', label: 'Seats', numeric: true, hint: 'Numbers only. Blank = no limit.' })}
    <div className="self-center pt-5">
      <Check2 checked={vm.draft.allowGroup} onChange={(v) => vm.set('allowGroup', v)}>
        Allow group registration (up to 10 tickets)
      </Check2>
    </div>
    {area(vm, 'guidelines', 'Guidelines', 3, { hint: 'Optional: dress code, what to bring, parking. Shown on the event page.' })}
  </FormSection>
);

export const RsvpFields = ({ vm }: { vm: EventEditorViewModel }) => (
  <FormSection title="Seats and deadline">
    {input(vm, { key: 'capacity', label: 'Seats', numeric: true, hint: 'Numbers only. Blank = no limit.' })}
    {input(vm, { key: 'rsvpDeadline', label: 'RSVP deadline', type: 'date', hint: 'Last day members can answer. Blank = until the event.' })}
    {area(vm, 'guidelines', 'Guidelines', 4, { hint: 'Dress code, what to bring, parking. Shown only to members attending, with the venue and agenda.' })}
  </FormSection>
);

const RowError = ({ text }: { text?: string }) =>
  text ? (
    <p className="mt-1.5 text-[13px] text-adm-danger-text" role="alert">
      {text}
    </p>
  ) : null;

export const ProgrammeFields = ({ vm }: { vm: EventEditorViewModel }) => (
  <FormSection title="Speakers and agenda">
    <div className="sm:col-span-2">
      <span className="mb-1.5 block text-[13px] font-medium text-adm-text">Speakers</span>
      <ul className="space-y-2">
        {vm.draft.speakers.map((sp, i) => (
          <li key={i} className="flex items-center gap-2">
            <input value={sp.name} onChange={(e) => vm.setSpeaker(i, { name: e.target.value })} placeholder="Name" aria-label={`Speaker ${i + 1} name`} className="adm-input" maxLength={120} />
            <input value={sp.role} onChange={(e) => vm.setSpeaker(i, { role: e.target.value })} placeholder="Role or company" aria-label={`Speaker ${i + 1} role`} className="adm-input" maxLength={160} />
            <IconBtn label={`Remove speaker ${i + 1}`} onClick={() => vm.removeSpeaker(i)}>
              <X className="h-4 w-4" />
            </IconBtn>
          </li>
        ))}
      </ul>
      <RowError text={vm.errors.speakers} />
      <Btn variant="tertiary" className="mt-2" startIcon={<Plus className="h-4 w-4" />} onClick={vm.addSpeaker}>
        Add speaker
      </Btn>
    </div>
    <div className="sm:col-span-2">
      <span className="mb-1.5 block text-[13px] font-medium text-adm-text">Agenda</span>
      <ul className="space-y-2">
        {vm.draft.agenda.map((a, i) => (
          <li key={i} className="flex items-center gap-2">
            <input value={a.time} onChange={(e) => vm.setAgenda(i, { time: e.target.value })} placeholder="6:00 PM" aria-label={`Agenda line ${i + 1} time`} className="adm-input !w-32 shrink-0" maxLength={40} />
            <input value={a.item} onChange={(e) => vm.setAgenda(i, { item: e.target.value })} placeholder="Registration" aria-label={`Agenda line ${i + 1}`} className="adm-input" maxLength={200} />
            <IconBtn label={`Remove agenda line ${i + 1}`} onClick={() => vm.removeAgenda(i)}>
              <X className="h-4 w-4" />
            </IconBtn>
          </li>
        ))}
      </ul>
      <RowError text={vm.errors.agenda} />
      <Btn variant="tertiary" className="mt-2" startIcon={<Plus className="h-4 w-4" />} onClick={vm.addAgenda}>
        Add agenda line
      </Btn>
    </div>
    <div className="sm:col-span-2">
      <Check2 checked={vm.draft.isPlaceholder} onChange={(v) => vm.set('isPlaceholder', v)}>
        Show a “Sample” badge on the website
      </Check2>
    </div>
  </FormSection>
);
