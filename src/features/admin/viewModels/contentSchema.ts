/**
 * Content sections (News, Resources, Gallery, Officers, Affiliates): the
 * form schema each wizard renders, plus conversions between a saved item
 * and the editable draft. Pure functions, used by the content ViewModels.
 */
import type { ContentKind, ContentMap, ImageFolder, ImageRole } from '../../../shared/models/adminService';
import { formatDate } from '../../../shared/utils/format';

export type { ContentKind };
/**
 * `image`: one uploaded image (processed by the server). `photos`: several,
 * with captions. `category`: a dropdown you can type in, whose list can grow (a new entry is saved with the item).
 * `pdf`: the resource's file, uploaded right after saving. `tel`: digits only.
 */
export type FieldType = 'text' | 'textarea' | 'paragraphs' | 'select' | 'date' | 'lines' | 'checkbox' | 'image' | 'photos' | 'category' | 'pdf' | 'tel' | 'email';

export interface ContentField {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  required?: boolean;
  hint?: string;
  half?: boolean;
  /** image / photos: how the image is used and the folder it is stored in. */
  image?: { role: ImageRole; folder: ImageFolder; aspect?: 'video' | 'square' };
}

export type Draft = Record<string, string | boolean>;
export type AnyItem = ContentMap[ContentKind];

export interface SectionInfo {
  id: ContentKind;
  slug: string;
  label: string;
  noun: string;
  publicPath: string;
  description: string;
}

/** The content sections, in hub order. `slug` is the URL segment. */
export const CONTENT_SECTIONS: SectionInfo[] = [
  { id: 'articles', slug: 'news', label: 'News', noun: 'article', publicPath: '/news', description: 'Advocacy updates, press releases and event recaps on the News page.' },
  { id: 'resources', slug: 'resources', label: 'Resources', noun: 'resource', publicPath: '/resources', description: 'Forms, guides and seminar files in the Download Center.' },
  { id: 'albums', slug: 'gallery', label: 'Gallery', noun: 'album', publicPath: '/gallery', description: 'Photo albums from chamber events on the Gallery page.' },
  { id: 'officers', slug: 'officers', label: 'Officers', noun: 'officer', publicPath: '/about#leadership', description: 'Officers and board of directors on the About page.' },
  { id: 'affiliates', slug: 'affiliates', label: 'Affiliates', noun: 'affiliate', publicPath: '/affiliates', description: 'Partner institutions and what members get from each.' },
];

export const sectionBySlug = (slug: string | undefined) => CONTENT_SECTIONS.find((s) => s.slug === slug) ?? null;

const sample: ContentField = { key: 'isPlaceholder', label: 'Show a “Sample” badge on the website', type: 'checkbox' };

/** Starting choices; the Secretariat can add more (they are saved with the item). */
export const DEFAULT_CATEGORIES: Partial<Record<ContentKind, string[]>> = {
  articles: ['LGU & Ordinances', 'Tax & BIR', 'Press Release', 'Event Recap'],
  albums: ['Networking Nights', 'Induction Ceremonies', 'Outreach', 'Seminars'],
  resources: ['Membership', 'Sponsorship', 'Business Guides', 'Seminar Materials'],
  affiliates: ['Local Government', 'Government Agency', 'Financial Institution', 'Academe', 'Industry Association', 'Civic'],
};

export const SCHEMA: Record<ContentKind, ContentField[]> = {
  articles: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'category', label: 'Category', type: 'category', half: true },
    { key: 'date', label: 'Date', type: 'date', half: true },
    { key: 'author', label: 'Author', type: 'text', half: true },
    { key: 'coverUrl', label: 'Cover image', type: 'image', image: { role: 'hero', folder: 'news' } },
    { key: 'excerpt', label: 'Summary', type: 'textarea', required: true, hint: 'One or two sentences shown in lists.' },
    { key: 'body', label: 'Article', type: 'paragraphs', required: true, hint: 'Leave a blank line between paragraphs.' },
    sample,
  ],
  resources: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'textarea', required: true },
    { key: 'category', label: 'Category', type: 'category', half: true },
    { key: 'access', label: 'Who can download', type: 'select', options: ['public', 'members'], half: true },
    { key: 'updated', label: 'Last updated', type: 'date', half: true },
    { key: 'file', label: 'PDF file', type: 'pdf', hint: 'One PDF. The file type and size are filled in automatically.' },
    sample,
  ],
  albums: [
    { key: 'title', label: 'Album title', type: 'text', required: true },
    { key: 'category', label: 'Category', type: 'category', half: true },
    { key: 'date', label: 'Date', type: 'date', half: true },
    { key: 'coverUrl', label: 'Cover image', type: 'image', image: { role: 'content', folder: 'gallery' } },
    { key: 'photos', label: 'Photos', type: 'photos', image: { role: 'content', folder: 'gallery' } },
    sample,
  ],
  officers: [
    { key: 'name', label: 'Name', type: 'text', required: true, hint: 'Type “To be announced” while the name is pending.' },
    { key: 'position', label: 'Position', type: 'text', required: true, half: true },
    { key: 'group', label: 'Group', type: 'select', options: ['Officers', 'Board of Directors'], half: true },
    { key: 'company', label: 'Company', type: 'text', half: true },
    { key: 'photoUrl', label: 'Photo', type: 'image', image: { role: 'thumb', folder: 'officers', aspect: 'square' } },
  ],
  affiliates: [
    { key: 'name', label: 'Full name', type: 'text', required: true },
    { key: 'shortName', label: 'Short name', type: 'text', required: true, half: true },
    { key: 'type', label: 'Type', type: 'category', half: true },
    { key: 'partnershipRole', label: 'Role in the partnership', type: 'textarea', required: true },
    { key: 'memberBenefits', label: 'What members get', type: 'lines', hint: 'One benefit per line.' },
    { key: 'website', label: 'Website', type: 'text', hint: 'https://…' },
    { key: 'contactNumber', label: 'Contact number (optional)', type: 'tel', half: true, hint: 'Numbers only.' },
    { key: 'email', label: 'Email (optional)', type: 'email', half: true },
    sample,
  ],
};

export const EMPTY: Record<ContentKind, () => AnyItem> = {
  articles: () => ({ id: '', slug: '', title: '', category: 'Press Release', date: new Date().toISOString().slice(0, 10), author: 'PCCI New Marikina Secretariat', excerpt: '', body: [], coverUrl: null, isPlaceholder: false }),
  resources: () => ({ id: '', title: '', description: '', category: 'Membership', fileType: 'PDF', size: '', access: 'public', updated: new Date().toISOString().slice(0, 10), hasFile: false, isPlaceholder: false }),
  albums: () => ({ id: '', title: '', category: 'Networking Nights', date: null, coverUrl: null, photos: [], isPlaceholder: false }),
  officers: () => ({ id: '', name: '', position: '', company: '', photoUrl: null, group: 'Officers', isPlaceholder: false }),
  affiliates: () => ({ id: '', name: '', shortName: '', type: 'Local Government', partnershipRole: '', memberBenefits: [], website: null, contactNumber: '', email: '', isPlaceholder: false }),
};

/** Every item is addressed by its id (articles too; their slug is the public address). */
export const keyOf = (_kind: ContentKind, item: AnyItem) => (item as { id: string }).id;

export const toDraft = (kind: ContentKind, item: AnyItem): Draft => {
  const src = item as unknown as Record<string, unknown>;
  const d: Draft = {};
  SCHEMA[kind].forEach((f) => {
    const v = src[f.key];
    if (f.type === 'pdf') return; // the file itself is held by the ViewModel
    if (f.type === 'checkbox') d[f.key] = Boolean(v);
    else if (f.key === 'photos') d[f.key] = (v as { src: string | null; caption: string }[]).map((p) => `${p.src ?? ''} | ${p.caption}`).join('\n');
    else if (f.type === 'paragraphs') d[f.key] = (v as string[]).join('\n\n');
    else if (f.type === 'lines') d[f.key] = (v as string[]).join('\n');
    else d[f.key] = v === null || v === undefined ? '' : String(v);
  });
  return d;
};

export const fromDraft = (kind: ContentKind, base: AnyItem, d: Draft): AnyItem => {
  const out: Record<string, unknown> = { ...(base as unknown as Record<string, unknown>) };
  SCHEMA[kind].forEach((f) => {
    const v = d[f.key];
    if (f.type === 'pdf') return;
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

export const describe = (kind: ContentKind, item: AnyItem): Omit<ContentRow, 'key' | 'item'> => {
  switch (kind) {
    case 'articles': {
      const a = item as ContentMap['articles'];
      return { title: a.title, meta: `${a.category} · ${formatDate(a.date)}`, isSample: a.isPlaceholder };
    }
    case 'resources': {
      const r = item as ContentMap['resources'];
      return { title: r.title, meta: `${r.category} · ${r.hasFile ? `PDF${r.size ? `, ${r.size}` : ''}` : 'No file yet'} · ${r.access === 'members' ? 'Members only' : 'Public'}`, isSample: r.isPlaceholder };
    }
    case 'albums': {
      const al = item as ContentMap['albums'];
      return { title: al.title, meta: `${al.category} · ${al.photos.length} photos · ${formatDate(al.date)}`, isSample: al.isPlaceholder };
    }
    case 'officers': {
      const o = item as ContentMap['officers'];
      return { title: o.isPlaceholder ? `${o.position} (name to be announced)` : o.name, meta: `${o.position} · ${o.group}${o.company ? ` · ${o.company}` : ''}`, isSample: o.isPlaceholder };
    }
    default: {
      const af = item as ContentMap['affiliates'];
      return { title: af.name, meta: `${af.shortName} · ${af.type}`, isSample: af.isPlaceholder };
    }
  }
};


/** Album photos are kept in the draft as lines of "image URL | caption". */
export const parsePhotos = (v: string | boolean | undefined) =>
  String(v ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [src, ...cap] = l.split('|');
      return { src: src!.trim(), caption: cap.join('|').trim() };
    });

export const serializePhotos = (photos: { src: string; caption: string }[]) =>
  photos.map((p) => `${p.src} | ${p.caption.replace(/\n/g, ' ')}`).join('\n');

/* ── Cards (Manage content › a section) ─────────────────── */

export type CardIcon = 'date' | 'author' | 'file' | 'lock' | 'globe' | 'photos' | 'briefcase' | 'building' | 'link' | 'mail' | 'phone' | 'gift' | 'group';

/** What one content card shows; the view turns the icon names into pictures. */
export interface ContentCard {
  title: string;
  /** The category (or affiliate type, officer group), shown as a pill. */
  category: string | null;
  image: string | null;
  /** Keep the top of the picture in view (portraits). */
  portrait?: boolean;
  /** When there is no picture. */
  placeholder: 'news' | 'file' | 'photos' | 'person' | 'partner';
  /** Big text in the placeholder (a file type, an affiliate's short name). */
  mark?: string;
  meta: { icon: CardIcon; text: string; tone?: 'member' | 'warn' }[];
  blurb: string | null;
  /** Right side of the footer. */
  aside: string | null;
  /** The page visitors see it on. */
  publicPath: string | null;
  isSample: boolean;
}

const host = (url: string | null) => {
  if (!url) return null;
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return url;
  }
};

export const cardOf = (kind: ContentKind, item: AnyItem): ContentCard => {
  switch (kind) {
    case 'articles': {
      const a = item as ContentMap['articles'];
      return {
        title: a.title,
        category: a.category,
        image: a.coverUrl,
        placeholder: 'news',
        meta: [
          { icon: 'date', text: formatDate(a.date) },
          { icon: 'author', text: a.author },
        ],
        blurb: a.excerpt || null,
        aside: `${a.body.length} ${a.body.length === 1 ? 'paragraph' : 'paragraphs'}`,
        publicPath: a.slug ? `/news/${a.slug}` : '/news',
        isSample: a.isPlaceholder,
      };
    }
    case 'resources': {
      const r = item as ContentMap['resources'];
      return {
        title: r.title,
        category: r.category,
        image: null,
        placeholder: 'file',
        mark: r.hasFile ? r.fileType || 'PDF' : undefined,
        meta: [
          r.hasFile ? { icon: 'file', text: `${r.fileType || 'PDF'}${r.size ? `, ${r.size}` : ''}` } : { icon: 'file', text: 'No file uploaded yet', tone: 'warn' },
          r.access === 'members' ? { icon: 'lock', text: 'Members only', tone: 'member' } : { icon: 'globe', text: 'Anyone can download' },
          { icon: 'date', text: `Dated ${formatDate(r.updated)} on the website` },
        ],
        blurb: r.description || null,
        aside: null,
        publicPath: '/resources',
        isSample: r.isPlaceholder,
      };
    }
    case 'albums': {
      const al = item as ContentMap['albums'];
      return {
        title: al.title,
        category: al.category,
        image: al.coverUrl ?? al.photos.find((p) => p.src)?.src ?? null,
        placeholder: 'photos',
        meta: [
          { icon: 'date', text: formatDate(al.date) },
          { icon: 'photos', text: `${al.photos.length} ${al.photos.length === 1 ? 'photo' : 'photos'}`, ...(al.photos.length === 0 ? { tone: 'warn' as const } : {}) },
        ],
        blurb: null,
        aside: null,
        publicPath: `/gallery/${al.id}`,
        isSample: al.isPlaceholder,
      };
    }
    case 'officers': {
      const o = item as ContentMap['officers'];
      return {
        title: o.isPlaceholder ? `${o.position} (name to be announced)` : o.name,
        category: o.group,
        image: o.photoUrl,
        portrait: true,
        placeholder: 'person',
        meta: [{ icon: 'briefcase', text: o.position }, ...(o.company ? [{ icon: 'building' as const, text: o.company }] : [])],
        blurb: null,
        aside: null,
        publicPath: '/about#leadership',
        isSample: o.isPlaceholder,
      };
    }
    default: {
      const af = item as ContentMap['affiliates'];
      return {
        title: af.name,
        category: af.type,
        image: null,
        placeholder: 'partner',
        mark: af.shortName || af.name.slice(0, 4),
        meta: [
          ...(af.website ? [{ icon: 'link' as const, text: host(af.website)! }] : []),
          ...(af.email ? [{ icon: 'mail' as const, text: af.email }] : []),
          ...(af.contactNumber ? [{ icon: 'phone' as const, text: af.contactNumber }] : []),
          { icon: 'gift', text: `${af.memberBenefits.length} member ${af.memberBenefits.length === 1 ? 'benefit' : 'benefits'}`, ...(af.memberBenefits.length === 0 ? { tone: 'warn' as const } : {}) },
        ],
        blurb: af.partnershipRole || null,
        aside: null,
        publicPath: '/affiliates',
        isSample: af.isPlaceholder,
      };
    }
  }
};

/** What the Category menu is called in each section. */
export const CATEGORY_LABEL: Record<ContentKind, string> = { articles: 'Category', resources: 'Category', albums: 'Category', officers: 'Group', affiliates: 'Type' };
