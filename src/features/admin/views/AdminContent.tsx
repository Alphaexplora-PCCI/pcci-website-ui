import { Link } from 'react-router';
import { ArrowUpRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAdminContentViewModel, CONTENT_TABS, type ContentField } from '../viewModels/useAdminContentViewModel';
import { Modal } from '../../../shared/components/Modal';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { AdminPage, Blank, Btn, Field, Loading, RuledList, SearchField, Tabs, Toolbar } from './adminUi';

/** Website content: news, resources, gallery, officers, affiliates. */
export const AdminContent = () => {
  const vm = useAdminContentViewModel();

  const control = (f: ContentField) => {
    const v = vm.draft[f.key];
    if (f.type === 'checkbox')
      return (
        <label key={f.key} className="flex items-center gap-3 text-[15px] text-ink sm:col-span-2">
          <input type="checkbox" checked={Boolean(v)} onChange={(e) => vm.setField(f.key, e.target.checked)} className="h-5 w-5 accent-cobalt" />
          {f.label}
        </label>
      );
    const common = { value: String(v ?? ''), 'aria-invalid': vm.errors[f.key] ? true : undefined, className: 'field-input' };
    return (
      <Field key={f.key} label={f.label} error={vm.errors[f.key]} hint={f.hint} className={f.half ? '' : 'sm:col-span-2'}>
        {f.type === 'select' ? (
          <select {...common} onChange={(e) => vm.setField(f.key, e.target.value)}>
            {f.options!.map((o) => (
              <option key={o} value={o}>
                {o === 'public' ? 'Everyone' : o === 'members' ? 'Active members only' : o}
              </option>
            ))}
          </select>
        ) : f.type === 'text' || f.type === 'date' ? (
          <input {...common} type={f.type} onChange={(e) => vm.setField(f.key, e.target.value)} />
        ) : (
          <textarea {...common} rows={f.type === 'paragraphs' ? 9 : f.type === 'lines' ? 5 : 3} onChange={(e) => vm.setField(f.key, e.target.value)} className="field-input resize-y" />
        )}
      </Field>
    );
  };

  return (
    <AdminPage
      title="Website content"
      intro="Changes appear on the public website right away."
      actions={
        <Btn onClick={vm.startNew}>
          <Plus className="h-4 w-4" /> New {vm.tabInfo.noun}
        </Btn>
      }
    >
      <Tabs label="Content type" items={CONTENT_TABS.map((t) => ({ id: t.id, label: t.label }))} value={vm.kind} onChange={vm.setKind} />
      <Toolbar>
        <SearchField value={vm.query} onChange={vm.setQuery} placeholder={`Search ${vm.tabInfo.label.toLowerCase()}`} />
        <Link to={vm.tabInfo.publicPath} className="inline-flex items-center gap-1 self-start text-sm font-semibold text-cobalt hover:text-night sm:self-auto">
          See it on the website <ArrowUpRight className="h-4 w-4" />
        </Link>
      </Toolbar>

      <div className="mt-6">
        {vm.isLoading ? (
          <Loading />
        ) : vm.visible.length === 0 ? (
          <Blank title={vm.total ? 'No matches' : `No ${vm.tabInfo.label.toLowerCase()} yet`} />
        ) : (
          <RuledList>
            {vm.visible.map((r) => (
              <li key={r.key} className="flex items-center gap-3 py-3.5 sm:gap-5">
                <button type="button" onClick={() => vm.startEdit(r)} className="group min-w-0 flex-1 text-left">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg font-bold text-night group-hover:text-cobalt">{r.title}</span>
                    {r.isSample && <PlaceholderBadge />}
                  </span>
                  <span className="block truncate text-sm text-slate">{r.meta}</span>
                </button>
                <button type="button" onClick={() => vm.startEdit(r)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate hover:bg-surface hover:text-night" aria-label={`Edit ${r.title}`}>
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => vm.setConfirmDelete(r)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate hover:bg-maroon-700/5 hover:text-maroon-700" aria-label={`Delete ${r.title}`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </RuledList>
        )}
      </div>

      <Modal
        open={!!vm.editing}
        onClose={vm.closeEditor}
        title={vm.isNew ? `New ${vm.tabInfo.noun}` : `Edit ${vm.tabInfo.noun}`}
        size="lg"
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Btn tone="ghost" onClick={vm.closeEditor}>Cancel</Btn>
            <Btn busy={vm.busy === 'save'} onClick={() => void vm.save()}>
              {vm.isNew ? 'Publish' : 'Save changes'}
            </Btn>
          </div>
        }
      >
        <form
          noValidate
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            void vm.save();
          }}
        >
          {vm.fields.map(control)}
        </form>
      </Modal>

      <Modal
        open={!!vm.confirmDelete}
        onClose={() => vm.setConfirmDelete(null)}
        title={`Delete this ${vm.tabInfo.noun}?`}
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Btn tone="ghost" onClick={() => vm.setConfirmDelete(null)}>Keep it</Btn>
            <Btn tone="danger" busy={vm.busy === 'delete'} onClick={() => void vm.remove()}>Delete</Btn>
          </div>
        }
      >
        <p className="text-[15px] text-ink">
          “{vm.confirmDelete?.title}” will be removed from the website. This can’t be undone.
        </p>
      </Modal>
    </AdminPage>
  );
};
