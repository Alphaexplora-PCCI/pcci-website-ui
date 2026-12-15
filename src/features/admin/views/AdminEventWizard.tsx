import { useParams } from 'react-router';
import { useEventEditorViewModel } from '../viewModels/useEventEditorViewModel';
import { Btn, Content, EmptyState, FormSkeleton, Header, Notice, WizardBar } from './adminUi';
import { EventPhases } from './eventWizardSteps';

/** Event wizard (new / edit): event type first, then the phases for that type, with a sticky action bar. */
export const AdminEventWizard = () => {
  const { id } = useParams();
  const vm = useEventEditorViewModel(id ?? null);
  const back = id ? `/admin/events/${id}` : '/admin/events';
  const title = vm.isNew ? 'New event' : vm.isDraftEvent ? 'Edit draft' : 'Edit event';

  if (vm.loading)
    return (
      <>
        <Header title={title} back={{ to: back, label: 'Back' }} />
        <Content>
          <FormSkeleton fields={6} aside={false} />
        </Content>
      </>
    );
  if (vm.notFound)
    return (
      <>
        <Header title="Event not found" back={{ to: '/admin/events', label: 'All events' }} />
        <Content>
          <EmptyState title="This event no longer exists." />
        </Content>
      </>
    );

  const last = vm.steps.length - 1;
  return (
    <>
      <Header
        title={title}
        subtitle={vm.isNew ? 'Choose the type, fill in the phases, then publish, or save it as a draft.' : 'Change anything below, check it on Review, and save.'}
        back={{ to: vm.returnTo ?? back, label: vm.returnTo ? 'Back' : vm.isNew ? 'All events' : (vm.event?.title ?? 'Back'), onClick: (e) => !vm.confirmLeave() && e.preventDefault() }}
      />
      <Content className="space-y-6">
        {vm.event?.cancelled && <Notice tone="danger" title="This event was cancelled.">Changes are saved, but registration and RSVPs stay closed.</Notice>}
        <EventPhases vm={vm} />
        <WizardBar step={vm.step} total={vm.steps.length} onBack={() => vm.go(vm.step - 1)} busy={!!vm.busy}>
          <div className="flex items-center gap-2">
            {vm.isDraftEvent && vm.step > 0 && (
              <Btn variant="tertiary" size="L" loading={vm.busy === 'draft'} disabled={!!vm.busy} onClick={() => void vm.save(true)}>
                Save draft
              </Btn>
            )}
            {vm.step < last ? (
              <Btn size="L" onClick={vm.next}>
                Next
              </Btn>
            ) : (
              <Btn size="L" loading={vm.busy === 'save'} disabled={!!vm.busy} onClick={() => void vm.save(false)}>
                {vm.isDraftEvent ? 'Publish' : 'Save changes'}
              </Btn>
            )}
          </div>
        </WizardBar>
      </Content>
    </>
  );
};
