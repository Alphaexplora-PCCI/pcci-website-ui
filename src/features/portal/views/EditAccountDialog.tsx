import { Modal } from '../../../shared/components/Modal';
import { formatDateTimeFull } from '../../../shared/utils/format';
import type { useEditAccountViewModel } from '../viewModels/useEditAccountViewModel';

type Vm = ReturnType<typeof useEditAccountViewModel>;

const btn = 'inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold disabled:opacity-50';

/** "Edit profile": the member's own name (saved now) and login email (approved by the Secretariat). */
export const EditAccountDialog = ({ vm }: { vm: Vm }) => {
  const r = vm.request;
  return (
    <Modal open={vm.open} onClose={() => vm.setOpen(false)} title="Edit profile">
      <div className="space-y-6 text-sm text-ink">
        {vm.message && (
          <p role="status" className={`rounded-lg px-3 py-2 ${vm.message.tone === 'ok' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-maroon-700'}`}>
            {vm.message.text}
          </p>
        )}

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void vm.saveName();
          }}
        >
          <h3 className="font-semibold text-navy-900">Your name</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block font-medium">First name</span>
              <input value={vm.firstName} onChange={(e) => vm.setFirstName(e.target.value)} autoComplete="given-name" maxLength={80} aria-invalid={vm.errors.firstName ? true : undefined} className="field-input" />
              {vm.errors.firstName && <span className="mt-1 block text-maroon-700">{vm.errors.firstName}</span>}
            </label>
            <label>
              <span className="mb-1.5 block font-medium">Last name</span>
              <input value={vm.lastName} onChange={(e) => vm.setLastName(e.target.value)} autoComplete="family-name" maxLength={80} aria-invalid={vm.errors.lastName ? true : undefined} className="field-input" />
              {vm.errors.lastName && <span className="mt-1 block text-maroon-700">{vm.errors.lastName}</span>}
            </label>
          </div>
          <button type="submit" disabled={!vm.nameChanged || vm.busy !== null} className={`${btn} bg-navy-900 text-white hover:bg-navy-800`}>
            {vm.busy === 'name' ? 'Saving…' : 'Save name'}
          </button>
        </form>

        <div className="space-y-3 border-t border-line pt-5">
          <h3 className="font-semibold text-navy-900">Login email</h3>
          <p className="text-slate">
            Currently <span className="font-semibold text-ink">{vm.currentEmail}</span>. For your security, a new email takes effect only after the Secretariat approves it. We email both
            addresses when it changes.
          </p>

          {r?.status === 'PENDING' ? (
            <div className="rounded-lg border border-line bg-surface px-4 py-3">
              <p>
                Waiting for approval: <span className="font-semibold">{r.newEmail}</span>
                <span className="text-slate"> (asked {formatDateTimeFull(r.createdAt)})</span>
              </p>
              <button type="button" onClick={() => void vm.withdraw()} disabled={vm.busy !== null} className="mt-2 font-semibold text-royal-600 underline disabled:opacity-50">
                {vm.busy === 'cancel' ? 'Withdrawing…' : 'Withdraw request'}
              </button>
            </div>
          ) : (
            <>
              {r?.status === 'REJECTED' && (
                <p className="rounded-lg bg-surface px-3 py-2 text-slate">
                  Your request to use {r.newEmail} was not approved{r.reason ? `: ${r.reason}` : '.'} You can send a new request.
                </p>
              )}
              <form
                className="flex flex-col gap-2 sm:flex-row sm:items-start"
                onSubmit={(e) => {
                  e.preventDefault();
                  void vm.sendEmailChange();
                }}
              >
                <label className="flex-1">
                  <span className="sr-only">New email</span>
                  <input
                    type="email"
                    value={vm.email}
                    onChange={(e) => vm.setEmail(e.target.value)}
                    placeholder="New email address"
                    autoComplete="email"
                    aria-invalid={vm.errors.email ? true : undefined}
                    className="field-input"
                  />
                  {vm.errors.email && <span className="mt-1 block text-maroon-700">{vm.errors.email}</span>}
                </label>
                <button type="submit" disabled={!vm.email.trim() || vm.busy !== null} className={`${btn} border border-navy-900 text-navy-900 hover:bg-surface`}>
                  {vm.busy === 'email' ? 'Sending…' : 'Request change'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};
