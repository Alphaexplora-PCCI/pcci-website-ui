import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { RowMenu, type MenuItem } from './dataTable';

/*
 * The card-grid layout shared by Admin › Events and Manage content: three
 * figures on top, one toolbar card, a grid of cards (picture, pills, "⋯" menu,
 * title, details, a footer line) and Previous / Page / Next underneath.
 */

const SHADOW = 'shadow-[0_1px_2px_rgba(0,0,0,0.04)]';

/** One of the figures at the top. `accent` draws it in the warning colour (something to act on). */
export const StatCard = ({ icon, label, value, loading, accent, hint }: { icon: ReactNode; label: string; value: number | string; loading: boolean; accent?: boolean; hint?: string }) => (
  <div title={hint} className={`flex items-center gap-4 rounded-xl border border-adm-line bg-adm-panel px-4 py-4 sm:px-5 ${SHADOW}`}>
    <span className={`hidden h-11 w-11 shrink-0 place-items-center rounded-lg sm:grid [&_svg]:h-5 [&_svg]:w-5 ${accent ? 'bg-adm-warning-soft text-adm-warning-text' : 'bg-adm-subtle text-adm-strong'}`}>{icon}</span>
    <span className="min-w-0">
      <span className="block text-[10.5px] leading-tight font-semibold tracking-[0.12em] text-adm-muted uppercase">{label}</span>
      {loading ? (
        <span className="mt-1.5 block h-7 w-8 animate-pulse rounded bg-adm-subtle" />
      ) : (
        <span className={`adm-head adm-num mt-0.5 block text-[28px] leading-none ${accent ? 'text-adm-warning-text' : 'text-adm-strong'}`}>{value}</span>
      )}
    </span>
  </div>
);

export const StatRow = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-3 gap-3 sm:gap-4">{children}</div>;

/** The one toolbar card: search first, then menus and buttons, wrapping on small screens. */
export const ToolbarCard = ({ children }: { children: ReactNode }) => (
  <div className={`flex flex-wrap items-center gap-2 rounded-xl border border-adm-line bg-adm-panel p-2.5 ${SHADOW}`}>{children}</div>
);

/** A small rounded label on a card's picture: status, price, category. */
export const Pill = ({ className, children }: { className: string; children: ReactNode }) => (
  <span className={`max-w-[160px] truncate rounded-full px-2 py-[3px] text-[10px] leading-none font-semibold tracking-[0.06em] uppercase shadow-sm ${className}`}>{children}</span>
);


/** One line of a card's details: a small icon, then the text. */
export const Meta = ({ icon, children, tone = '' }: { icon: ReactNode; children: ReactNode; tone?: string }) => (
  <li className={`flex min-w-0 items-center gap-2 ${tone}`}>
    <span className="shrink-0 text-adm-faint [&_svg]:h-3.5 [&_svg]:w-3.5">{icon}</span>
    <span className="truncate">{children}</span>
  </li>
);

export const CardGrid = ({ children, busy }: { children: ReactNode; busy?: boolean }) => (
  <div aria-busy={busy} className={`grid gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${busy ? 'opacity-60' : ''}`}>
    {children}
  </div>
);

/**
 * One card. The title's link covers the whole card (so it opens with one
 * click anywhere), while the "⋯" menu and any footer link sit above it.
 */
export const GridCard = ({
  to,
  title,
  media,
  pills,
  menu,
  menuLabel,
  meta,
  blurb,
  footer,
  progress,
  mediaHeight = 'h-[124px]',
}: {
  to: string;
  title: string;
  /** The picture area: an <img>, or a placeholder. */
  media: ReactNode;
  pills?: ReactNode;
  menu: MenuItem[];
  menuLabel: string;
  meta?: ReactNode;
  blurb?: string | null;
  footer?: ReactNode;
  /** 0–100: a thin bar under the footer (e.g. tickets sold of capacity). */
  progress?: number | null;
  mediaHeight?: string;
}) => (
  <article className={`group relative flex flex-col overflow-hidden rounded-xl border border-adm-line bg-adm-panel transition-shadow hover:shadow-[0_6px_24px_rgba(0,0,0,0.08)] ${SHADOW}`}>
    <div className={`relative ${mediaHeight} shrink-0 overflow-hidden bg-adm-subtle`}>
      {media}
      {pills && <div className="absolute top-2.5 right-14 left-2.5 flex flex-wrap gap-1.5">{pills}</div>}
      <div className="absolute top-2.5 right-2.5 z-10">
        <RowMenu variant="card" label={menuLabel} items={menu} />
      </div>
    </div>
    <div className="flex flex-1 flex-col px-4 pt-3.5 pb-3">
      <h3 className="adm-head text-[15px] leading-snug text-adm-strong">
        <Link to={to} className="line-clamp-2 outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline">
          {title}
        </Link>
      </h3>
      {meta && <ul className="mt-2.5 space-y-1.5 text-[12.5px] text-adm-text">{meta}</ul>}
      {blurb && <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-adm-faint">{blurb}</p>}
      {(footer || progress != null) && (
        <div className="mt-auto pt-3">
          {footer && <div className="flex items-center justify-between gap-3 border-t border-adm-line-soft pt-2.5 text-[12px] text-adm-muted">{footer}</div>}
          {progress != null && (
            <span className="mt-2 block h-1 overflow-hidden rounded-full bg-adm-subtle" aria-hidden>
              <span className="block h-full rounded-full bg-adm-primary" style={{ width: `${progress}%` }} />
            </span>
          )}
        </div>
      )}
    </div>
  </article>
);

/** A photo for a card's picture area. `top` keeps faces in view (portraits). */
export const CardImage = ({ src, top }: { src: string; top?: boolean }) => (
  <img src={src} alt="" loading="lazy" className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${top ? 'object-top' : ''}`} />
);

/** The picture area when there is no photo: a quiet icon (or a monogram) in the middle. */
export const CardPlaceholder = ({ children }: { children: ReactNode }) => <div className="grid h-full place-items-center text-adm-faint [&_svg]:h-8 [&_svg]:w-8">{children}</div>;

/** Loading: grey cards in the grid's shape. */
export const GridSkeleton = ({ label, count = 8 }: { label: string; count?: number }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" aria-busy aria-label={label}>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="overflow-hidden rounded-xl border border-adm-line bg-adm-panel">
        <div className="h-[124px] animate-pulse bg-adm-subtle" />
        <div className="space-y-2.5 p-4">
          <div className="h-4 w-2/3 animate-pulse rounded bg-adm-subtle" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-adm-subtle" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-adm-subtle" />
        </div>
      </div>
    ))}
  </div>
);

/** Nothing to show: an icon, a sentence, and maybe a button. */
export const GridEmpty = ({ icon, title, action }: { icon: ReactNode; title: string; action?: ReactNode }) => (
  <div className="rounded-xl border border-adm-line bg-adm-panel px-6 py-16 text-center">
    <span className="mx-auto block w-fit text-adm-faint [&_svg]:h-8 [&_svg]:w-8">{icon}</span>
    <p className="adm-head mt-3 text-[15px] text-adm-strong">{title}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

const pagerBtn =
  'inline-flex h-9 items-center gap-1 rounded-lg px-3 text-[13px] font-medium text-adm-text transition-colors hover:bg-adm-subtle disabled:cursor-not-allowed disabled:text-adm-faint disabled:hover:bg-transparent';

/** Previous · Page 2 of 3 · Next. */
export const CardPager = ({ page, pageCount, total, noun, onChange, busy }: { page: number; pageCount: number; total: number; noun: [string, string]; onChange: (p: number) => void; busy?: boolean }) => (
  <nav aria-label="Pages" className={`flex items-center justify-between gap-3 rounded-xl border border-adm-line bg-adm-panel px-3 py-2.5 ${SHADOW}`}>
    <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1 || busy} className={pagerBtn}>
      <ChevronLeft className="h-4 w-4" /> Previous
    </button>
    <p className="text-center text-[13px] text-adm-muted" aria-live="polite">
      <span className="font-medium text-adm-strong">
        Page {page}
        {pageCount > 1 ? ` of ${pageCount}` : ''}
      </span>
      <span className="hidden sm:inline">
        {' '}
        · {total} {total === 1 ? noun[0] : noun[1]}
      </span>
    </p>
    <button type="button" onClick={() => onChange(page + 1)} disabled={page >= pageCount || busy} className={pagerBtn}>
      Next <ChevronRight className="h-4 w-4" />
    </button>
  </nav>
);
