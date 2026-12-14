import type { ReactNode } from 'react';

/**
 * Skeleton placeholders (LinkedIn-style): grey shapes laid out like the
 * content that is loading, with a soft shimmer. They hold the page's shape,
 * so nothing jumps when the real content arrives. Shimmer CSS: `.skel` in
 * index.css (also themed for the admin panel and for dark sections).
 */

/** One grey shape. Size it with Tailwind classes (h-4 w-2/3, h-12 w-12 …). */
export const Skel = ({ className = '', circle = false }: { className?: string; circle?: boolean }) => (
  <span aria-hidden className={`skel ${circle ? 'rounded-full!' : ''} ${className}`} />
);

/** Wraps a group of shapes so screen readers hear "Loading…" once. */
export const SkeletonGroup = ({ children, label = 'Loading', className = '' }: { children: ReactNode; label?: string; className?: string }) => (
  <div role="status" aria-live="polite" aria-busy="true" className={className}>
    <span className="sr-only">{label}…</span>
    {children}
  </div>
);

/** A few lines of text; the last one is shorter, like a real paragraph. */
export const SkelLines = ({ lines = 2, className = '' }: { lines?: number; className?: string }) => (
  <span className={`block space-y-2 ${className}`}>
    {Array.from({ length: lines }, (_, i) => (
      <Skel key={i} className={`h-3.5 ${i === lines - 1 && lines > 1 ? 'w-3/5' : 'w-full'}`} />
    ))}
  </span>
);

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ── Public site ─────────────────────────────────────── */

/** Same shape as EventCard: photo, date stub on the left, title and details. */
export const EventCardSkeleton = ({ withPhoto = true }: { withPhoto?: boolean }) => (
  <div className="flex h-full flex-col overflow-hidden rounded-[22px] bg-white ring-1 ring-night/[0.07]">
    {withPhoto && <Skel className="aspect-[16/9] w-full rounded-none!" />}
    <div className="flex flex-1">
      <div className="flex w-[84px] shrink-0 flex-col items-center justify-center gap-2 border-r-2 border-dashed border-night/10 py-6 sm:w-24">
        <Skel className="h-2.5 w-8" />
        <Skel className="h-9 w-10" />
        <Skel className="h-2.5 w-7" />
      </div>
      <div className="flex-1 space-y-3 p-5">
        <Skel className="h-5 w-20 rounded-full!" />
        <Skel className="h-5 w-11/12" />
        <SkelLines lines={2} />
      </div>
    </div>
  </div>
);

export const EventGridSkeleton = ({ count = 3 }: { count?: number }) => (
  <SkeletonGroup label="Loading events" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
    {times(count).map((i) => (
      <EventCardSkeleton key={i} />
    ))}
  </SkeletonGroup>
);

/** Same shape as a LedgerItem row: number, title, a line or two, optional button. */
export const LedgerRowSkeleton = ({ aside = false, logo = false }: { aside?: boolean; logo?: boolean }) => (
  <li className="flex items-start gap-4 border-t border-line px-1 py-6 sm:gap-6 sm:px-4">
    <Skel className="mt-1.5 h-3.5 w-6 shrink-0" />
    {logo && <Skel circle className="h-12 w-12 shrink-0" />}
    <div className="min-w-0 flex-1 space-y-3">
      <Skel className="h-6 w-1/2 min-w-40" />
      <SkelLines lines={2} className="max-w-2xl" />
    </div>
    {aside ? <Skel className="hidden h-11 w-32 shrink-0 rounded-full! sm:block" /> : <Skel circle className="mt-1 h-10 w-10 shrink-0" />}
  </li>
);

export const LedgerSkeleton = ({ count = 4, aside = false, logo = false, label = 'Loading', className = '' }: { count?: number; aside?: boolean; logo?: boolean; label?: string; className?: string }) => (
  <SkeletonGroup label={label} className={className}>
    <ol className="border-b border-line">
      {times(count).map((i) => (
        <LedgerRowSkeleton key={i} aside={aside} logo={logo} />
      ))}
    </ol>
  </SkeletonGroup>
);

/** Same shape as ArticleRow: date, category pill, headline, excerpt. */
export const ArticleRowsSkeleton = ({ count = 4, className = '' }: { count?: number; className?: string }) => (
  <SkeletonGroup label="Loading articles" className={className}>
    <ul>
      {times(count).map((i) => (
        <li key={i} className="grid grid-cols-[4.5rem_1fr_auto] gap-4 border-t border-line py-6">
          <Skel className="mt-1 h-3.5 w-12" />
          <div className="space-y-3">
            <Skel className="h-5 w-24 rounded-full!" />
            <Skel className="h-6 w-4/5" />
            <SkelLines lines={2} className="max-w-2xl" />
          </div>
          <Skel className="h-5 w-5" />
        </li>
      ))}
    </ul>
  </SkeletonGroup>
);

/** Gallery album: cover, title, a line of details. */
export const AlbumSkeleton = () => (
  <div className="mb-8 break-inside-avoid space-y-3">
    <Skel className="aspect-[4/3] w-full rounded-[22px]!" />
    <Skel className="h-5 w-3/4" />
    <Skel className="h-3.5 w-1/2" />
  </div>
);

/**
 * A whole page while its code or data loads: the dark page header, then a
 * body of headings and paragraphs. Replaces the old centred spinner.
 */
export const PageSkeleton = ({ header = true }: { header?: boolean }) => (
  <SkeletonGroup label="Loading page" className="min-h-[70vh] bg-paper">
    {header && (
      <div className="skel-on-dark bg-night">
        <div className="container-page space-y-4 pt-32 pb-10 sm:pt-40">
          <Skel className="h-3 w-28" />
          <Skel className="h-10 w-2/3 max-w-xl sm:h-12" />
          <Skel className="h-4 w-1/2 max-w-md" />
        </div>
      </div>
    )}
    <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <Skel className="aspect-[16/8] w-full rounded-[22px]!" />
        <Skel className="h-7 w-1/2" />
        <SkelLines lines={4} />
        <SkelLines lines={3} />
      </div>
      <div className="space-y-4">
        <Skel className="h-40 w-full rounded-2xl!" />
        <SkelLines lines={3} />
      </div>
    </div>
  </SkeletonGroup>
);

/** A white panel of label/value rows (portal pages). */
export const PanelSkeleton = ({ rows = 4, className = '' }: { rows?: number; className?: string }) => (
  <SkeletonGroup className={`space-y-5 rounded-2xl bg-white p-6 ring-1 ring-night/[0.07] ${className}`}>
    <Skel className="h-6 w-48" />
    {times(rows).map((i) => (
      <div key={i} className="flex items-center gap-4 border-t border-line pt-4">
        <Skel circle className="h-10 w-10 shrink-0" />
        <div className="flex-1 space-y-2">
          <Skel className="h-4 w-2/5" />
          <Skel className="h-3 w-1/4" />
        </div>
        <Skel className="h-4 w-20" />
      </div>
    ))}
  </SkeletonGroup>
);

/* ── Admin panel (while its code chunk loads) ────────── */

/** The Secretariat shell, sidebar, header and a table, in the admin's own colours. */
export const AdminShellSkeleton = () => (
  <div className="admin-ui min-h-svh bg-adm-ground">
    <SkeletonGroup label="Loading the Secretariat panel">
      <div className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-4 border-r border-adm-line px-6 py-8 lg:flex">
        <div className="flex items-center gap-3">
          <Skel circle className="h-9 w-9" />
          <span className="flex-1 space-y-2">
            <Skel className="h-3.5 w-32" />
            <Skel className="h-3 w-20" />
          </span>
        </div>
        <div className="mt-8 space-y-5">
          {times(5).map((i) => (
            <Skel key={i} className={`h-3.5 ${['w-24', 'w-28', 'w-32', 'w-20', 'w-36'][i]}`} />
          ))}
        </div>
      </div>
      <div className="h-14 border-b border-adm-line lg:hidden" />
      <div className="space-y-8 px-5 pt-8 sm:px-8 lg:pl-[calc(16rem+3rem)] lg:pt-11 xl:pr-12">
        <div className="space-y-3 border-b border-adm-line pb-7">
          <Skel className="h-8 w-72 max-w-full" />
          <Skel className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {times(4).map((i) => (
            <div key={i} className="adm-panel space-y-3 px-5 py-4">
              <Skel className="h-3 w-24" />
              <Skel className="h-8 w-20" />
              <Skel className="h-3 w-32" />
            </div>
          ))}
        </div>
        <div className="adm-panel space-y-4 px-5 py-5">
          {times(4).map((i) => (
            <div key={i} className="flex items-center gap-4">
              <Skel className="h-8 w-8 shrink-0" />
              <span className="flex-1 space-y-2">
                <Skel className="h-3.5 w-1/2" />
                <Skel className="h-3 w-3/4" />
              </span>
            </div>
          ))}
        </div>
      </div>
    </SkeletonGroup>
  </div>
);
