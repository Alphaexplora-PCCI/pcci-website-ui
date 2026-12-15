import { memo } from 'react';
import { ChevronRight, LayoutGrid, Rows3, Search, X } from 'lucide-react';
import { useGalleryViewModel } from '../viewModels/useGalleryViewModel';
import { DragScroll } from '../../../shared/components/DragScroll';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Skel } from '../../../shared/components/Skeleton';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { AlbumCard, AlbumPoster, LatestAlbum, ShelfHead } from './GalleryParts';

const WALL = 'grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:pb-16';

const ShelfSkeleton = () => (
  <div className="flex gap-5 overflow-hidden" aria-hidden>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="w-[78vw] shrink-0 space-y-3 sm:w-[300px] lg:w-[320px]">
        <Skel className="aspect-video w-full rounded-2xl!" />
        <Skel className="h-5 w-3/4" />
      </div>
    ))}
  </div>
);

/**
 * Media Gallery, laid out like a media library: the page's Night River header
 * features the newest album; a sticky bar filters by category, searches, and switches
 * between shelves and a wall; then the latest albums and one shelf per
 * category, each dragged sideways. Albums open their own page (a bento of
 * photos).
 */
export const Gallery = memo(() => {
  const vm = useGalleryViewModel();
  return (
    <div className="w-full bg-surface">
      <PageHeader
        crumb="Media gallery"
        parents={[{ label: 'About', path: '/about' }]}
        title="Photos from chamber events"
        intro="Networking nights, induction ceremonies, seminars and outreach."
        nextBg="var(--color-surface)"
      >
        {vm.latest ? (
          <LatestAlbum album={vm.latest} />
        ) : vm.recentLoading ? (
          <div className="grid gap-8 lg:grid-cols-12" aria-hidden>
            <Skel className="aspect-[16/10] w-full rounded-[22px]! opacity-20 lg:col-span-7" />
            <div className="space-y-3 lg:col-span-5">
              <Skel className="h-4 w-24 opacity-20" />
              <Skel className="h-10 w-3/4 opacity-20" />
            </div>
          </div>
        ) : (
          vm.recentError && <p className="text-white/75">{vm.recentError} Please refresh the page in a moment.</p>
        )}
      </PageHeader>

      {/* Category, search and layout, kept in reach while scrolling. */}
      <div id="albums" className="sticky top-[68px] z-30 scroll-mt-[68px] border-y border-line bg-surface/90 backdrop-blur">
        <div className="container-page flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:px-0" role="radiogroup" aria-label="Category">
            {vm.categories.map((c) => {
              const on = c === vm.category;
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => vm.setCategory(c)}
                  className={`h-9 shrink-0 rounded-full px-4 text-[13px] font-semibold transition-colors ${on ? 'bg-night text-white' : 'border border-line bg-white text-ink hover:border-slate/40'}`}
                >
                  {c === 'All' ? 'All' : c}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <label className="relative flex-1 lg:w-72 lg:flex-none">
              <span className="sr-only">Search albums</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate" aria-hidden />
              <input
                type="search"
                value={vm.query}
                onChange={(e) => vm.setQuery(e.target.value)}
                placeholder="Album titles"
                className="h-9 w-full rounded-full border border-line bg-white pr-9 pl-9 text-[13px] text-ink placeholder:text-slate/70 focus:border-cobalt focus:outline-none"
              />
              {vm.query && (
                <button type="button" onClick={() => vm.setQuery('')} aria-label="Clear search" className="absolute top-1/2 right-2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-slate hover:text-night">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>
            <div className="flex rounded-full border border-line bg-white p-0.5" role="radiogroup" aria-label="Layout">
              {(
                [
                  ['shelves', Rows3, 'Shelves'],
                  ['wall', LayoutGrid, 'Wall'],
                ] as const
              ).map(([v, Icon, label]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={vm.view === v}
                  aria-label={label}
                  title={label}
                  onClick={() => vm.setView(v)}
                  className={`grid h-8 w-8 place-items-center rounded-full transition-colors ${vm.view === v ? 'bg-night text-white' : 'text-slate hover:text-night'}`}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container-page pt-10 pb-24">
        {vm.showWall ? (
          <section aria-label="Albums">
            <p className="text-xs font-bold tracking-[0.16em] text-slate uppercase" aria-live="polite">
              {vm.wallLoading ? 'Loading…' : `${vm.wallCount} ${vm.wallCount === 1 ? 'album' : 'albums'}`}
              {(vm.category !== 'All' || vm.query) && (
                <button type="button" onClick={vm.clear} className="ml-4 font-semibold tracking-normal text-royal-600 normal-case hover:text-navy-900">
                  Clear filters
                </button>
              )}
            </p>
            {vm.wallLoading ? (
              <ul aria-hidden className={`mt-8 ${WALL}`}>
                {[0, 1, 2].map((i) => (
                  <li key={i}>
                    <Skel className="aspect-[4/5] w-full rounded-[22px]!" />
                  </li>
                ))}
              </ul>
            ) : (
              <ul className={`mt-8 ${WALL}`}>
                {vm.wall.map((a) => (
                  <AlbumPoster key={a.id} a={a} />
                ))}
              </ul>
            )}
            {!vm.wallLoading && vm.wall.length === 0 && <p className="mt-8 text-slate">{vm.wallError ?? 'No album matches that yet.'}</p>}
            <LoadMoreSentinel list={vm.more} />
          </section>
        ) : (
          <>
            <p className="text-xs font-bold tracking-[0.16em] text-slate uppercase">{vm.recentLoading ? 'Loading…' : `${vm.total} ${vm.total === 1 ? 'album' : 'albums'}`}</p>
            <section aria-label="Latest albums" className="mt-8">
              <ShelfHead eyebrow="Just added" title="Latest albums" />
              {vm.recentLoading ? (
                <ShelfSkeleton />
              ) : (
                <DragScroll hint={false} fade="surface" arrows gapClass="gap-5" arrowTop="top-[28%]">
                  {vm.latestAlbums.map((a, i) => (
                    <AlbumCard key={a.id} a={a} isNew={i === 0} />
                  ))}
                </DragScroll>
              )}
            </section>
            {vm.shelves.map((s) => (
              <section key={s.category} aria-label={s.category} className="mt-16">
                <ShelfHead
                  eyebrow="Category"
                  title={s.category}
                  count={s.albums.length}
                  action={
                    <button type="button" onClick={() => vm.setCategory(s.category)} className="link-arrow shrink-0 text-sm">
                      See all <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  }
                />
                <DragScroll hint={false} fade="surface" arrows gapClass="gap-5" arrowTop="top-[28%]">
                  {s.albums.map((a) => (
                    <AlbumCard key={a.id} a={a} />
                  ))}
                </DragScroll>
              </section>
            ))}
          </>
        )}
      </div>
    </div>
  );
});
Gallery.displayName = 'Gallery';
