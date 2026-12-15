import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { fetchAdminCategories, fetchContentItem, saveContent, uploadResourceFile } from '../../../shared/models/adminService';
import type { Resource } from '../../../shared/models/types';
import { isAbort } from '../../../shared/models/http';
import { DEFAULT_CATEGORIES, EMPTY, SCHEMA, fromDraft, parsePhotos, toDraft, type AnyItem, type ContentField, type Draft, type SectionInfo } from './contentSchema';
import { fileSize } from './useImageUpload';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
import { useAdminAction } from './adminStore';

export const CONTENT_STEPS = [
  { label: 'Contents', hint: 'Fill in the details' },
  { label: 'Review', hint: 'Check, then publish' },
];

/** ViewModel for the two-phase content wizard (Contents → Review). */
export const useContentWizardViewModel = (section: SectionInfo, key: string | null) => {
  const navigate = useNavigate();
  // Opened from the Manage content search: go back to those results afterwards.
  const returnTo = (useLocation().state as { returnTo?: string } | null)?.returnTo ?? null;
  const { busy, run } = useAdminAction();
  const fields = SCHEMA[section.id];
  // A new item starts blank straight away; an existing one loads below.
  // (The view remounts this per section/key, so initial state is enough.)
  const [base, setBase] = useState<AnyItem | null>(() => (key ? null : EMPTY[section.id]()));
  const [notFound, setNotFound] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => (key ? {} : toDraft(section.id, EMPTY[section.id]())));
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [dirty, setDirty] = useState(false);
  // Resources: the PDF chosen in this session (uploaded right after the item is saved).
  const [pdf, setPdf] = useState<File | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  // Categories / types in use (they can be added), for the "category" fields.
  const catKind = section.id === 'articles' || section.id === 'albums' || section.id === 'resources' || section.id === 'affiliates' ? section.id : null;
  const [categories, setCategories] = useState<string[]>(() => (catKind ? (DEFAULT_CATEGORIES[catKind] ?? []) : []));

  useEffect(() => {
    if (!catKind) return;
    let live = true;
    fetchAdminCategories(catKind).then(
      (list) => live && setCategories((cur) => Array.from(new Set([...cur, ...list]))),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [catKind]);

  // Load an existing item once per section/key.
  useEffect(() => {
    if (!key) return;
    // Just this one item, not the whole section.
    const ctrl = new AbortController();
    fetchContentItem(section.id, key, ctrl.signal).then(
      (item) => {
        setBase(item);
        setDraft(toDraft(section.id, item));
        setReached(1);
      },
      (e) => {
        if (!isAbort(e)) setNotFound(true);
      },
    );
    return () => ctrl.abort();
  }, [section.id, key]);

  // Warn before closing the tab with unsaved work.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const hasFile = Boolean((base as Resource | null)?.hasFile);

  const validate = () => {
    const e: Record<string, string> = {};
    fields.forEach((f) => {
      const v = String(draft[f.key] ?? '').trim();
      if (f.required && !v) e[f.key] = `Add the ${f.label.toLowerCase()}.`;
      if (f.type === 'email' && v && !EMAIL_RE.test(v)) e[f.key] = 'Enter a valid email address.';
      if (f.type === 'category' && !v) e[f.key] = `Choose or add a ${f.label.toLowerCase()}.`;
      if (f.type === 'pdf' && !pdf && !hasFile) e[f.key] = 'Choose the PDF to publish.';
    });
    return e;
  };
  const errors = showErrors ? validate() : {};

  const setField = (k: string, v: string | boolean) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setDirty(true);
  };

  /** A new category or type typed by the Secretariat: added to the picker and chosen. */
  const addCategory = (k: string, name: string) => {
    const clean = name.trim().replace(/[<>]/g, '').slice(0, 60);
    if (!clean) return;
    setCategories((c) => (c.some((x) => x.toLowerCase() === clean.toLowerCase()) ? c : [...c, clean]));
    setField(k, categories.find((x) => x.toLowerCase() === clean.toLowerCase()) ?? clean);
  };

  /** Resources: one PDF. */
  const choosePdf = (file: File | undefined) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setPdfError('Only PDF files can be uploaded.');
      return;
    }
    setPdfError(null);
    setPdf(file);
    setDirty(true);
  };

  const go = (i: number) => {
    setStep(i);
    setReached((r) => Math.max(r, i));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const next = () => {
    if (Object.keys(validate()).length) return setShowErrors(true);
    go(1);
  };

  const publish = async () => {
    if (!base) return;
    if (Object.keys(validate()).length) {
      setShowErrors(true);
      return go(0);
    }
    const ok = await run(
      'publish',
      async () => {
        const saved = await saveContent(section.id, fromDraft(section.id, base, draft), key ?? '');
        // The resource exists now, so its PDF can be attached (type and size are filled in by the server).
        if (section.id === 'resources' && pdf) await uploadResourceFile((saved as Resource).id, pdf);
        return saved;
      },
      key ? 'Changes published.' : `New ${section.noun} is live on the website.`,
    );
    if (ok) {
      setDirty(false);
      navigate(returnTo ?? `/admin/content/${section.slug}`);
    }
  };

  const confirmLeave = () => !dirty || window.confirm('Leave without publishing? Your changes on this page will be lost.');

  /** A field's value as the Review phase shows it. */
  const display = (f: ContentField): string => {
    const v = draft[f.key];
    if (f.type === 'checkbox') return v ? 'Yes' : 'No';
    if (f.type === 'pdf') {
      const r = base as Resource | null;
      return pdf ? `${pdf.name} (${fileSize(pdf.size)})` : r?.hasFile ? `Current PDF${r.size ? `, ${r.size}` : ''}` : 'Not set';
    }
    if (f.type === 'photos') {
      const n = parsePhotos(v).length;
      return n === 1 ? '1 photo' : `${n} photos`;
    }
    if (f.type === 'image') return v ? 'Uploaded' : 'Not set';
    const s = String(v ?? '').trim();
    if (f.key === 'access') return s === 'members' ? 'Active members only' : 'Everyone';
    return s || 'Not set';
  };

  return {
    returnTo,
    loading: !base && !notFound,
    notFound,
    isNew: !key,
    fields,
    draft,
    setField,
    errors,
    errorCount: Object.keys(errors).length,
    step,
    reached,
    go,
    next,
    publish,
    busy,
    confirmLeave,
    display,
    categories,
    addCategory,
    pdf,
    pdfError,
    choosePdf,
    hasFile,
    currentFile: base as Resource | null,
    /** The title the uploaded images are named after (SEO). */
    imageName: String(draft.title ?? draft.name ?? ''),
    previewImage: String(draft.coverUrl ?? draft.photoUrl ?? '') || null,
    previewTitle: String(draft.title ?? draft.name ?? '') || `Untitled ${section.noun}`,
  };
};

export type ContentWizardViewModel = ReturnType<typeof useContentWizardViewModel>;
