import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { deleteContent, fetchContent, saveContent, type ContentKind, type ContentMap } from '../../../shared/models/adminService';
import { formatDate } from '../../../shared/utils/format';
import { useAdminAction, useAdminData } from './adminStore';

export type FieldType = 'text' | 'textarea' | 'paragraphs' | 'select' | 'date' | 'lines' | 'checkbox';

export interface ContentField {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  required?: boolean;
  hint?: string;
  half?: boolean;
}

type Draft = Record<string, string | boolean>;
type AnyItem = ContentMap[ContentKind];

export const CONTENT_TABS: { id: ContentKind; label: string; noun: string; publicPath: string }[] = [
  { id: 'articles', label: 'News', noun: 'article', publicPath: '/news' },
  { id: 'resources', label: 'Resources', noun: 'resource', publicPath: '/resources' },
  { id: 'albums', label: 'Gallery', noun: 'album', publicPath: '/gallery' },
  { id: 'officers', label: 'Officers', noun: 'officer', publicPath: '/about#leadership' },
  { id: 'affiliates', label: 'Affiliates', noun: 'affiliate', publicPath: '/affiliates' },
];

const sample: ContentField = { key: 'isPlaceholder', label: 'Show a “Sample” badge on the website', type: 'checkbox' };

const SCHEMA: Record<ContentKind, ContentField[]> = {
  articles: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'category', label: 'Category', type: 'select', options: ['LGU & Ordinances', 'Tax & BIR', 'Press Release', 'Event Recap'], half: true },
    { key: 'date', label: 'Date', type: 'date', half: true },
    { key: 'author', label: 'Author', type: 'text', half: true },
    { key: 'coverUrl', label: 'Cover image path', type: 'text', hint: 'e.g. /images/community-seminar.webp', half: true },
    { key: 'excerpt', label: 'Summary', type: 'textarea', required: true, hint: 'One or two sentences shown in lists.' },
    { key: 'body', label: 'Article', type: 'paragraphs', required: true, hint: 'Leave a blank line between paragraphs.' },
    sample,
  ],
  resources: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'textarea', required: true },
    { key: 'category', label: 'Category', type: 'select', options: ['Membership', 'Sponsorship', 'Business Guides', 'Seminar Materials'], half: true },
    { key: 'access', label: 'Who can download', type: 'select', options: ['public', 'members'], half: true },
    { key: 'fileType', label: 'File type', type: 'select', options: ['PDF', 'DOCX', 'PPTX'], half: true },
    { key: 'size', label: 'File size', type: 'text', hint: 'e.g. 1.2 MB', half: true },
    { key: 'updated', label: 'Last updated', type: 'date', half: true },
    sample,
  ],
  albums: [
    { key: 'title', label: 'Album title', type: 'text', required: true },
    { key: 'category', label: 'Category', type: 'select', options: ['Networking Nights', 'Induction Ceremonies', 'Outreach', 'Seminars'], half: true },
    { key: 'date', label: 'Date', type: 'date', half: true },
    { key: 'coverUrl', label: 'Cover image path', type: 'text', hint: 'e.g. /images/community-awards.webp' },
    { key: 'photos', label: 'Photos', type: 'lines', hint: 'One photo per line: image path | caption' },
    sample,
  ],
  officers: [
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'position', label: 'Position', type: 'text', required: true, half: true },
    { key: 'group', label: 'Group', type: 'select', options: ['Officers', 'Board of Directors'], half: true },
    { key: 'company', label: 'Company', type: 'text', half: true },
    { key: 'photoUrl', label: 'Photo path', type: 'text', half: true },
    sample,
  ],
  affiliates: [
    { key: 'name', label: 'Full name', type: 'text', required: true },
    { key: 'shortName', label: 'Short name', type: 'text', required: true, half: true },
    { key: 'type', label: 'Type', type: 'select', options: ['Local Government', 'Government Agency', 'Financial Institution', 'Academe', 'Industry Association', 'Civic'], half: true },
    { key: 'partnershipRole', label: 'Role in the partnership', type: 'textarea', required: true },
    { key: 'memberBenefits', label: 'What members get', type: 'lines', hint: 'One benefit per line.' },
    { key: 'website', label: 'Website', type: 'text', hint: 'https://…' },
    sample,
  ],
};

const EMPTY: Record<ContentKind, () => AnyItem> = {
  articles: () => ({ slug: '', title: '', category: 'Press Release', date: new Date().toISOString().slice(0, 10), author: 'PCCI New Marikina Secretariat', excerpt: '', body: [], coverUrl: null, isPlaceholder: false }),
  resources: () => ({ id: '', title: '', description: '', category: 'Membership', fileType: 'PDF', size: '', access: 'public', updated: new Date().toISOString().slice(0, 10), isPlaceholder: false }),
  albums: () => ({ id: '', title: '', category: 'Networking Nights', date: null, coverUrl: null, photos: [], isPlaceholder: false }),
  officers: () => ({ id: '', name: '', position: '', company: '', photoUrl: null, group: 'Officers', isPlaceholder: false }),
  affiliates: () => ({ id: '', name: '', shortName: '', type: 'Local Government', partnershipRole: '', memberBenefits: [], website: null, isPlaceholder: false }),
};

const keyOf = (kind: ContentKind, item: AnyItem) => (kind === 'articles' ? (item as ContentMap['articles']).slug : (item as { id: string }).id);

const toDraft = (kind: ContentKind, item: AnyItem): Draft => {
  const src = item as unknown as Record<string, unknown>;
  const d: Draft = {};
  SCHEMA[kind].forEach((f) => {
    const v = src[f.key];
    if (f.type === 'checkbox') d[f.key] = Boolean(v);
    else if (f.key === 'photos') d[f.key] = (v as { src: string | null; caption: string }[]).map((p) => `${p.src ?? ''} | ${p.caption}`).join('\n');
    else if (f.type === 'paragraphs') d[f.key] = (v as string[]).join('\n\n');
    else if (f.type === 'lines') d[f.key] = (v as string[]).join('\n');
    else d[f.key] = v === null || v === undefined ? '' : String(v);
  });
  return d;
};

const fromDraft = (kind: ContentKind, base: AnyItem, d: Draft): AnyItem => {
  const out: Record<string, unknown> = { ...(base as unknown as Record<string, unknown>) };
  SCHEMA[kind].forEach((f) => {
    const v = d[f.key];
    if (f.type === 'checkbox') out[f.key] = Boolean(v);
    else if (f.key === 'photos')
      out[f.key] = String(v)
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          const [src, ...cap] = l.split('|');
          return { src: src!.trim() || null, caption: cap.join('|').trim() };
        });
    else if (f.type === 'paragraphs') out[f.key] = String(v).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    else if (f.type === 'lines') out[f.key] = String(v).split('\n').map((l) => l.trim()).filter(Boolean);
    else {
      const s = String(v).trim();
      // Optional text fields are stored as null when empty.
      out[f.key] = s === '' && ['coverUrl', 'photoUrl', 'website', 'date'].includes(f.key) ? null : s;
    }
  });
  return out as unknown as AnyItem;
};

export interface ContentRow {
  key: string;
  title: string;
  meta: string;
  isSample: boolean;
  item: AnyItem;
}

const describe = (kind: ContentKind, item: AnyItem): Omit<ContentRow, 'key' | 'item'> => {
  switch (kind) {
    case 'articles': {
      const a = item as ContentMap['articles'];
      return { title: a.title, meta: `${a.category} · ${formatDate(a.date)}`, isSample: a.isPlaceholder };
    }
    case 'resources': {
      const r = item as ContentMap['resources'];
      return { title: r.title, meta: `${r.category} · ${r.fileType} · ${r.access === 'members' ? 'Members only' : 'Public'}`, isSample: r.isPlaceholder };
    }
    case 'albums': {
      const al = item as ContentMap['albums'];
      return { title: al.title, meta: `${al.category} · ${al.photos.length} photos · ${formatDate(al.date)}`, isSample: al.isPlaceholder };
    }
    case 'officers': {
      const o = item as ContentMap['officers'];
      return { title: o.name, meta: `${o.position} · ${o.group}${o.company ? ` · ${o.company}` : ''}`, isSample: o.isPlaceholder };
    }
    default: {
      const af = item as ContentMap['affiliates'];
      return { title: af.name, meta: `${af.shortName} · ${af.type}`, isSample: af.isPlaceholder };
    }
  }
};

/** ViewModel for Admin › Website content: news, resources, gallery, officers, affiliates. */
export const useAdminContentViewModel = () => {
  const [params, setParams] = useSearchParams();
  const kind = (CONTENT_TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'articles') as ContentKind;
  const setKind = (k: ContentKind) => {
    setParams(k === 'articles' ? {} : { tab: k }, { replace: true });
    setQuery('');
  };
  const tabInfo = CONTENT_TABS.find((t) => t.id === kind)!;
  const { data: items, isLoading } = useAdminData<AnyItem[]>(() => fetchContent(kind), [], [kind]);
  const { busy, run } = useAdminAction();
  const [query, setQuery] = useState('');

  const rows = useMemo<ContentRow[]>(() => items.map((item) => ({ key: keyOf(kind, item), item, ...describe(kind, item) })), [items, kind]);
  const q = query.trim().toLowerCase();
  const visible = rows.filter((r) => !q || `${r.title} ${r.meta}`.toLowerCase().includes(q));

  // Editor
  const [editing, setEditing] = useState<{ originalKey: string; base: AnyItem } | null>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState<ContentRow | null>(null);

  const startNew = () => {
    const base = EMPTY[kind]();
    setEditing({ originalKey: '', base });
    setDraft(toDraft(kind, base));
    setErrors({});
  };
  const startEdit = (row: ContentRow) => {
    setEditing({ originalKey: row.key, base: row.item });
    setDraft(toDraft(kind, row.item));
    setErrors({});
  };
  const closeEditor = () => setEditing(null);
  const setField = (k: string, v: string | boolean) => {
    setDraft((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== k)));
  };

  const save = async () => {
    if (!editing) return;
    const e: Record<string, string> = {};
    SCHEMA[kind].forEach((f) => {
      if (f.required && !String(draft[f.key] ?? '').trim()) e[f.key] = `Add the ${f.label.toLowerCase()}.`;
    });
    setErrors(e);
    if (Object.keys(e).length) return;
    const item = fromDraft(kind, editing.base, draft);
    const ok = await run('save', () => saveContent(kind, item, editing.originalKey), editing.originalKey ? 'Saved. The website is updated.' : `New ${tabInfo.noun} published.`);
    if (ok) closeEditor();
  };

  const remove = async () => {
    if (!confirmDelete) return;
    const ok = await run('delete', () => deleteContent(kind, confirmDelete.key), `Deleted “${confirmDelete.title}”.`);
    if (ok) setConfirmDelete(null);
  };

  return {
    kind, setKind, tabInfo, isLoading, query, setQuery, visible, total: rows.length,
    editing, isNew: editing?.originalKey === '', fields: SCHEMA[kind], draft, setField, errors, startNew, startEdit, closeEditor, save, busy,
    confirmDelete, setConfirmDelete, remove,
  };
};

export type AdminContentViewModel = ReturnType<typeof useAdminContentViewModel>;
