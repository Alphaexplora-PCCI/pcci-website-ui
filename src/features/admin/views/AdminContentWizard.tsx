import { useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { FileText } from 'lucide-react';
import { parsePhotos, sectionBySlug, serializePhotos, type ContentField, type SectionInfo } from '../viewModels/contentSchema';
import { fileSize } from '../viewModels/useImageUpload';
import { ImageUploadField, PhotosField } from './ImageUpload';
import { CONTENT_STEPS, useContentWizardViewModel, type ContentWizardViewModel } from '../viewModels/useContentWizardViewModel';
import { Btn, Check2, Content, EmptyState, Field, FormSection, FormSkeleton, Header, Panel, ReviewRow, StepIntro, Stepper, WizardBar } from './adminUi';

const ADD_NEW = '__add_new__';

/** A category / type picker whose list can grow: "Add new…" turns it into a text box. */
const CategoryPicker = ({ vm, f }: { vm: ContentWizardViewModel; f: ContentField }) => {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const value = String(vm.draft[f.key] ?? '');
  const options = vm.categories.includes(value) || !value ? vm.categories : [...vm.categories, value];
  const noun = f.label.toLowerCase();
  const save = () => {
    vm.addCategory(f.key, name);
    setName('');
    setAdding(false);
  };
  return (
    <Field label={f.label} required error={vm.errors[f.key]} hint={adding ? `Type the new ${noun}, then press Add.` : f.hint} className={f.half ? '' : 'sm:col-span-2'}>
      {adding ? (
        <span className="flex gap-2">
          <input
            autoFocus
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                save();
              }
              if (e.key === 'Escape') setAdding(false);
            }}
            placeholder={`New ${noun}`}
            className="adm-input"
          />
          <Btn onClick={save} disabled={!name.trim()}>
            Add
          </Btn>
          <Btn variant="ghost" onClick={() => setAdding(false)}>
            Cancel
          </Btn>
        </span>
      ) : (
        <select
          value={value}
          aria-invalid={vm.errors[f.key] ? true : undefined}
          onChange={(e) => (e.target.value === ADD_NEW ? setAdding(true) : vm.setField(f.key, e.target.value))}
          className="adm-input"
        >
          {!value && <option value="">Choose…</option>}
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
          <option value={ADD_NEW}>+ Add new {noun}…</option>
        </select>
      )}
    </Field>
  );
};

/** Resources: one PDF, uploaded right after the resource is saved. */
const PdfPicker = ({ vm, f }: { vm: ContentWizardViewModel; f: ContentField }) => {
  const current = vm.currentFile;
  return (
    <div className="sm:col-span-2">
      <span className="mb-1.5 block text-[13px] font-medium text-adm-text">
        {f.label} <span className="text-adm-danger-text">*</span>
      </span>
      <div className="flex flex-wrap items-center gap-3 rounded-[3px] border border-adm-line px-4 py-3">
        <FileText className="h-5 w-5 shrink-0 text-adm-muted" aria-hidden />
        <span className="min-w-0 flex-1 text-sm text-adm-text">
          {vm.pdf ? (
            <>
              <span className="font-medium">{vm.pdf.name}</span> <span className="text-adm-muted">· PDF · {fileSize(vm.pdf.size)} · uploads when you publish</span>
            </>
          ) : current?.hasFile ? (
            <>
              <span className="font-medium">Current file</span> <span className="text-adm-muted">· PDF{current.size ? ` · ${current.size}` : ''}</span>
            </>
          ) : (
            <span className="text-adm-muted">No PDF chosen yet.</span>
          )}
        </span>
        <label className="inline-flex h-9 cursor-pointer items-center rounded-[3px] border border-adm-line bg-adm-panel px-3 text-sm font-medium text-adm-strong hover:bg-adm-subtle">
          {vm.pdf || current?.hasFile ? 'Replace PDF' : 'Choose PDF'}
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => {
              vm.choosePdf(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
      </div>
      {vm.pdfError || vm.errors[f.key] ? (
        <p className="mt-1.5 text-[13px] text-adm-danger-text" role="alert">
          {vm.pdfError ?? vm.errors[f.key]}
        </p>
      ) : (
        <p className="mt-1.5 text-[13px] text-adm-muted">{f.hint}</p>
      )}
    </div>
  );
};

const control = (vm: ContentWizardViewModel, f: ContentField) => {
  const v = vm.draft[f.key];
  if (f.type === 'checkbox')
    return (
      <div key={f.key} className="sm:col-span-2">
        <Check2 checked={Boolean(v)} onChange={(x) => vm.setField(f.key, x)}>
          {f.label}
        </Check2>
      </div>
    );
  if (f.type === 'image')
    return (
      <ImageUploadField
        key={f.key}
        label={f.label}
        value={String(v ?? '')}
        onChange={(url) => vm.setField(f.key, url)}
        role={f.image!.role}
        folder={f.image!.folder}
        aspect={f.image!.aspect}
        name={vm.imageName}
        error={vm.errors[f.key]}
      />
    );
  if (f.type === 'photos')
    return (
      <PhotosField
        key={f.key}
        label={f.label}
        photos={parsePhotos(v)}
        onChange={(photos) => vm.setField(f.key, serializePhotos(photos))}
        folder={f.image!.folder}
        name={vm.imageName}
        captions
      />
    );
  if (f.type === 'category') return <CategoryPicker key={f.key} vm={vm} f={f} />;
  if (f.type === 'pdf') return <PdfPicker key={f.key} vm={vm} f={f} />;
  const common = { value: String(v ?? ''), 'aria-invalid': vm.errors[f.key] ? true : undefined };
  return (
    <Field key={f.key} label={f.label} required={f.required} error={vm.errors[f.key]} hint={f.hint} className={f.half ? '' : 'sm:col-span-2'}>
      {f.type === 'select' ? (
        <select {...common} onChange={(e) => vm.setField(f.key, e.target.value)} className="adm-input">
          {f.options!.map((o) => (
            <option key={o} value={o}>
              {o === 'public' ? 'Everyone' : o === 'members' ? 'Active members only' : o}
            </option>
          ))}
        </select>
      ) : f.type === 'tel' ? (
        <input
          {...common}
          type="tel"
          inputMode="numeric"
          maxLength={15}
          placeholder="09171234567"
          // Numbers only.
          onChange={(e) => vm.setField(f.key, e.target.value.replace(/\D/g, ''))}
          className="adm-input"
        />
      ) : f.type === 'text' || f.type === 'date' || f.type === 'email' ? (
        <input {...common} type={f.type} onChange={(e) => vm.setField(f.key, e.target.value)} className="adm-input" />
      ) : (
        <textarea {...common} rows={f.type === 'paragraphs' ? 10 : f.type === 'lines' ? 5 : 3} onChange={(e) => vm.setField(f.key, e.target.value)} className="adm-input resize-y" />
      )}
    </Field>
  );
};


const Wizard = ({ section, itemKey }: { section: SectionInfo; itemKey: string | null }) => {
  const vm = useContentWizardViewModel(section, itemKey);
  const listPath = `/admin/content/${section.slug}`;
  const title = vm.isNew ? `New ${section.noun}` : `Edit ${section.noun}`;
  const back = { to: vm.returnTo ?? listPath, label: vm.returnTo ? 'Search results' : `All ${section.label.toLowerCase()}`, onClick: (e: React.MouseEvent) => !vm.confirmLeave() && e.preventDefault() };

  if (vm.notFound) return <><Header title="Not found" back={back} /><Content><EmptyState title={`This ${section.noun} no longer exists.`} /></Content></>;
  if (vm.loading) return <><Header title={title} back={back} /><Content><FormSkeleton fields={5} aside={false} /></Content></>;

  const main = vm.fields.filter((f) => f.type !== 'checkbox');
  const flags = vm.fields.filter((f) => f.type === 'checkbox');

  return (
    <>
      <Header title={title} subtitle={vm.isNew ? 'Two short phases. Nothing goes live until you press Publish.' : 'Change anything below, check it on Review, and publish.'} back={back} />
      <Content className="space-y-6">
        <Stepper steps={CONTENT_STEPS} current={vm.step} reached={vm.reached} onGo={vm.go} />
        {vm.step === 0 ? (
          <>
            <StepIntro title={`${section.label} details`}>Fields marked * are required. Nothing is saved until you publish on the next phase.</StepIntro>
            <FormSection n={1} title="Contents">
              {main.map((f) => control(vm, f))}
            </FormSection>
            {flags.length > 0 && (
              <FormSection n={2} title="On the website">
                {flags.map((f) => control(vm, f))}
              </FormSection>
            )}
          </>
        ) : (
          <>
            <StepIntro title="Check everything before publishing">Use Edit on any line, or Back, to change something.</StepIntro>
            <div className="grid items-start gap-4 lg:grid-cols-[5fr_7fr] lg:gap-6">
              <Panel className="p-4">
                <p className="adm-sigma">Website preview</p>
                {('coverUrl' in vm.draft || 'photoUrl' in vm.draft) && (
                  <div className="mt-3 aspect-video overflow-hidden bg-adm-subtle">
                    {vm.previewImage ? (
                      <img src={vm.previewImage} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center p-4 text-center text-[13px] text-adm-muted">
                        No image. The website shows its plain placeholder.
                      </div>
                    )}
                  </div>
                )}
                <p className="mt-3 adm-head text-[17px] font-semibold text-adm-strong">{vm.previewTitle}</p>
                {typeof vm.draft.excerpt === 'string' && <p className="mt-1 text-[13px] text-adm-muted">{vm.draft.excerpt}</p>}
              </Panel>
              <Panel className="px-5 py-2 sm:px-6">
                {vm.fields.map((f) => (
                  <ReviewRow key={f.key} label={f.type === 'checkbox' ? 'Sample badge' : f.label} value={f.type === 'paragraphs' ? <span className="line-clamp-4">{vm.display(f)}</span> : vm.display(f)} onEdit={() => vm.go(0)} />
                ))}
              </Panel>
            </div>
          </>
        )}
        {vm.errorCount > 0 && (
          <p className="text-sm text-adm-danger-text" role="status">
            {vm.errorCount === 1 ? 'One thing needs fixing before you can continue.' : `${vm.errorCount} things need fixing before you can continue.`}
          </p>
        )}
        <WizardBar step={vm.step} total={CONTENT_STEPS.length} onBack={() => vm.go(vm.step - 1)} busy={!!vm.busy}>
          {vm.step === 0 ? (
            <Btn size="L" onClick={vm.next}>
              Next
            </Btn>
          ) : (
            <Btn size="L" loading={vm.busy === 'publish'} onClick={() => void vm.publish()}>
              {vm.isNew ? 'Publish' : 'Publish changes'}
            </Btn>
          )}
        </WizardBar>
      </Content>
    </>
  );
};

/** Two-phase content wizard (Contents → Review) for any content section. */
export const AdminContentWizard = () => {
  const { section: slug, key } = useParams();
  const section = sectionBySlug(slug);
  if (!section) return <Navigate to="/admin/content" replace />;
  const itemKey = key ? decodeURIComponent(key) : null;
  return <Wizard key={`${section.id}:${itemKey ?? 'new'}`} section={section} itemKey={itemKey} />;
};
