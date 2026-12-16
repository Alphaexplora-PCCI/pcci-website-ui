import { memo } from 'react';
import { Link } from 'react-router';
import { Search, X } from 'lucide-react';
import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { EmptyState } from '../../../shared/components/EmptyState';
import { useNewsViewModel } from '../viewModels/useNewsViewModel';
import { LatestBox, OverlayStory, StoryCard } from '../../../shared/components/NewsCards';

/** Grey blocks in the front page's shape while the first stories load. */
const FrontSkeleton = () => (
  <div className="grid gap-4 lg:grid-cols-12" aria-busy aria-label="Loading the news">
    <div className="space-y-4 lg:col-span-5">
      <div className="aspect-[16/9] animate-pulse bg-line/60" />
      <div className="aspect-[16/9] animate-pulse bg-line/60" />
    </div>
    <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
      {[0, 1, 2].map((i) => (
        <div key={i} className="aspect-[16/9] animate-pulse bg-line/60" />
      ))}
    </div>
    <div className="h-80 animate-pulse rounded-xl bg-line/60 lg:col-span-3" />
  </div>
);

/**
 * News, laid out like a newspaper's front page, for the chamber's own news:
 * a masthead with today's date and the sections, two lead stories in
 * pictures, four more beside them, the latest headlines in a box, then every
 * other story as cards as you scroll.
 */
export const News = memo(() => {
  const vm = useNewsViewModel();
  const filtered = vm.category !== 'All' || vm.query.trim() !== '';
  return (
    <div className="w-full bg-white pt-[68px]">
      {/* Masthead */}
      <header className="bg-cobalt-deep text-white">
        <div className="container-page flex flex-col items-center gap-2 py-5 sm:flex-row sm:justify-between">
          <p className="order-2 text-[13px] font-semibold text-white/80 sm:order-1 sm:w-1/4">{vm.today}</p>
          <h1 className="order-1 flex items-center gap-3 sm:order-2">
            <span className="font-display text-[30px] leading-none font-extrabold tracking-[-0.01em] sm:text-[38px]">PCCI NEWS</span>
            <span className="border border-white/60 px-2 py-1 text-[10.5px] leading-none font-semibold tracking-[0.14em] uppercase">New Marikina</span>
          </h1>
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative order-3 w-full max-w-xs sm:w-1/4">
            <label htmlFor="news-search" className="sr-only">
              Search the news
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/60" aria-hidden />
            <input
              id="news-search"
              type="search"
              value={vm.query}
              onChange={(e) => vm.setQuery(e.target.value)}
              placeholder="Search the news"
              className="h-9 w-full rounded-full border border-white/25 bg-white/10 pr-9 pl-9 text-sm text-white placeholder:text-white/55 focus:border-white focus:outline-none"
            />
            {vm.query && (
              <button type="button" onClick={() => vm.setQuery('')} aria-label="Clear search" className="absolute top-1/2 right-2 grid h-6 w-6 -translate-y-1/2 place-items-center text-white/70 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      </header>
      <nav aria-label="News sections" className="sticky top-[68px] z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-page no-scrollbar flex gap-6 overflow-x-auto sm:justify-center sm:gap-9">
          {vm.categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-current={c === vm.category ? 'page' : undefined}
              onClick={() => vm.setCategory(c)}
              className={`-mb-px shrink-0 border-b-[3px] py-3.5 text-[13.5px] font-bold tracking-[0.04em] uppercase transition-colors ${
                c === vm.category ? 'border-cobalt-deep text-cobalt-deep' : 'border-transparent text-ink/70 hover:text-night'
              }`}
            >
              {c === 'All' ? 'All news' : c}
            </button>
          ))}
        </div>
      </nav>

      <div className="container-page pt-8 pb-24">
        {filtered && (
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b-[3px] border-night pb-3">
            <h2 className="font-display text-[26px] font-extrabold text-night uppercase">
              {vm.query.trim() ? `Results for “${vm.query.trim()}”` : vm.category}
              {vm.query.trim() && vm.category !== 'All' && <span className="ml-2 text-[15px] font-bold text-slate normal-case">in {vm.category}</span>}
            </h2>
            {!vm.isLoading && (
              <p className="text-sm text-slate">
                {vm.count} {vm.count === 1 ? 'story' : 'stories'}
                {' · '}
                <button
                  type="button"
                  onClick={() => {
                    vm.setQuery('');
                    vm.setCategory('All');
                  }}
                  className="font-semibold text-cobalt-deep underline-offset-2 hover:underline"
                >
                  All news
                </button>
              </p>
            )}
          </div>
        )}

        {vm.isLoading ? (
          <FrontSkeleton />
        ) : vm.count === 0 ? (
          <EmptyState
            title={vm.query.trim() ? 'No stories match your search' : 'No stories in this section yet'}
            body="Check back soon. The Secretariat publishes updates regularly."
          />
        ) : (
          <>
            {vm.leads.length > 0 && (
              <div className="grid gap-4 lg:grid-cols-12">
                {/* Wide screens: both picture columns share one height, so their bottoms line up. */}
                <div className="flex flex-col gap-4 lg:col-span-5 lg:h-[clamp(560px,74vh,760px)]">
                  {vm.leads.map((a, i) => (
                    <OverlayStory key={a.id} article={a} size="lg" eager={i === 0} fill />
                  ))}
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:flex lg:h-[clamp(560px,74vh,760px)] lg:flex-col">
                  {vm.side.map((a) => (
                    <OverlayStory key={a.id} article={a} fill />
                  ))}
                </div>
                <aside className="lg:col-span-3">
                  <div className="lg:sticky lg:top-36">
                    <LatestBox title="Latest updates" articles={vm.latest} moreTo="#more-stories" moreLabel="More stories" />
                  </div>
                </aside>
              </div>
            )}

            {vm.rest.length > 0 && (
              <section id="more-stories" aria-labelledby="more-title" className={vm.leads.length ? 'mt-14 scroll-mt-36' : ''}>
                {vm.leads.length > 0 && (
                  <h2 id="more-title" className="mb-6 border-b-[3px] border-night pb-3 font-display text-[22px] font-extrabold text-night uppercase">
                    More stories
                  </h2>
                )}
                {!vm.leads.length && <h2 id="more-title" className="sr-only">Stories</h2>}
                <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {vm.rest.map((a) => (
                    <StoryCard key={a.id} article={a} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
        <LoadMoreSentinel list={vm.more} />
        <p className="mt-10 text-center text-sm text-slate">
          Looking for forms and guides? See the{' '}
          <Link to="/resources" className="font-semibold text-cobalt-deep hover:underline">
            Download Center
          </Link>
          .
        </p>
      </div>
    </div>
  );
});
News.displayName = 'News';
