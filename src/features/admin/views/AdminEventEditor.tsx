import { useState, type ReactNode } from 'react';
import { useEventEditorViewModel, type EventDraftField } from '../viewModels/useEventEditorViewModel';
import type { ChamberEvent } from '../../../shared/models/types';
import { Btn, Field } from './adminUi';

type InputDef = { key: EventDraftField; label: string; hint?: string; type?: string; inputMode?: 'numeric'; half?: boolean; placeholder?: string };

const BASICS: InputDef[] = [
  { key: 'title', label: 'Title' },
  { key: 'subtitle', label: 'Subtitle', hint: 'One line under the title (optional).' },
];
const WHEN: InputDef[] = [
  { key: 'date', label: 'Date', type: 'date', hint: 'Leave blank if not yet confirmed.', half: true },
  { key: 'timeLabel', label: 'Time', placeholder: '6:00 PM – 10:00 PM', half: true },
  { key: 'venue', label: 'Venue', placeholder: 'Venue to be announced', half: true },
  { key: 'address', label: 'Address', half: true },
];
const TICKETS: InputDef[] = [
  { key: 'memberRate', label: 'Member rate (₱)', inputMode: 'numeric', hint: '0 = free', half: true },
  { key: 'guestRate', label: 'Guest rate (₱)', inputMode: 'numeric', hint: '0 = free', half: true },
  { key: 'capacity', label: 'Capacity', inputMode: 'numeric', hint: 'Blank = no limit', half: true },
];

/** Create / edit an event (title, schedule, rates, programme). */
export const AdminEventEditor = ({ event }: { event: ChamberEvent | null }) => {
  const vm = useEventEditorViewModel(event);
  const [confirm, setConfirm] = useState(false);
  const input = (f: InputDef) => (
    <Field key={f.key} label={f.label} error={vm.errors[f.key]} hint={f.hint} className={f.half ? '' : 'sm:col-span-2'}>
      <input
        type={f.type ?? 'text'}
        inputMode={f.inputMode}
        placeholder={f.placeholder}
        value={String(vm.draft[f.key])}
        onChange={(e) => vm.set(f.key, e.target.value as never)}
        aria-invalid={vm.errors[f.key] ? true : undefined}
        className="field-input"
      />
    </Field>
  );
  const section = (title: string, body: ReactNode) => (
    <section className="grid gap-5 border-t border-line py-7 lg:grid-cols-[13rem_1fr] lg:gap-10">
      <h2 className="font-display text-xl font-bold text-night">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{body}</div>
    </section>
  );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void vm.save();
      }}
    >
      {section(
        'The event',
        <>
          {BASICS.map(input)}
          <Field label="Description" error={vm.errors.description} className="sm:col-span-2">
            <textarea rows={4} value={vm.draft.description} onChange={(e) => vm.set('description', e.target.value)} aria-invalid={vm.errors.description ? true : undefined} className="field-input resize-y" />
          </Field>
          <Field label="Status">
            <select value={vm.draft.status} onChange={(e) => vm.set('status', e.target.value as 'upcoming' | 'past')} className="field-input">
              <option value="upcoming">Upcoming</option>
              <option value="past">Past</option>
            </select>
          </Field>
          <Field label="Tags" hint="Comma-separated, e.g. Networking, Seminar">
            <input value={vm.draft.tags} onChange={(e) => vm.set('tags', e.target.value)} className="field-input" />
          </Field>
          <Field label="Photo path" hint="e.g. /images/community-seminar.webp" className="sm:col-span-2">
            <input value={vm.draft.photoUrl} onChange={(e) => vm.set('photoUrl', e.target.value)} className="field-input" />
          </Field>
        </>,
      )}
      {section('When & where', WHEN.map(input))}
      {section(
        'Tickets',
        <>
          {TICKETS.map(input)}
          <label className="flex items-center gap-3 self-center pt-2 text-[15px] text-ink">
            <input type="checkbox" checked={vm.draft.allowGroup} onChange={(e) => vm.set('allowGroup', e.target.checked)} className="h-5 w-5 accent-cobalt" />
            Allow group registration
          </label>
        </>,
      )}
      {section(
        'Programme',
        <>
          <Field label="Speakers" hint="One per line: Name — Role" className="sm:col-span-2">
            <textarea rows={3} value={vm.draft.speakers} onChange={(e) => vm.set('speakers', e.target.value)} className="field-input resize-y" />
          </Field>
          <Field label="Agenda" hint="One per line: 6:00 PM — Registration" className="sm:col-span-2">
            <textarea rows={5} value={vm.draft.agenda} onChange={(e) => vm.set('agenda', e.target.value)} className="field-input resize-y" />
          </Field>
          <label className="flex items-center gap-3 text-[15px] text-ink sm:col-span-2">
            <input type="checkbox" checked={vm.draft.isPlaceholder} onChange={(e) => vm.set('isPlaceholder', e.target.checked)} className="h-5 w-5 accent-cobalt" />
            Show a “Sample” badge on the website
          </label>
        </>,
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {!vm.isNew &&
            (confirm ? (
              <span className="flex flex-wrap items-center gap-2 text-sm">
                Delete this event?
                <Btn size="sm" tone="danger" busy={vm.busy === 'delete'} onClick={() => void vm.remove()}>
                  Yes, delete
                </Btn>
                <Btn size="sm" tone="ghost" onClick={() => setConfirm(false)}>
                  Cancel
                </Btn>
              </span>
            ) : (
              <Btn tone="quiet" className="text-sm !text-maroon-700" onClick={() => setConfirm(true)}>
                Delete event
              </Btn>
            ))}
        </div>
        <Btn type="submit" busy={vm.busy === 'save'}>
          {vm.isNew ? 'Publish event' : 'Save changes'}
        </Btn>
      </div>
    </form>
  );
};
