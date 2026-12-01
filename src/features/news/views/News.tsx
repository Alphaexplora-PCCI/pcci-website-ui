import { memo } from 'react';
import { useNewsViewModel } from '../viewModels/useNewsViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ArticleCard } from '../../../shared/components/ArticleCard';
import { EmptyState } from '../../../shared/components/EmptyState';
import { Reveal } from '../../../shared/components/Reveal';

/** Advocacy & News page. */
export const News = memo(() => {
  const vm = useNewsViewModel();
  return (
    <div className="w-full bg-surface">
      <PageHeader
        crumb="News"
        eyebrow="Advocacy & news"
        title="News, advisories and event recaps"
        intro="Updates on Marikina ordinances, tax and BIR advisories, chamber press releases and recaps of our events."
        nextBg="var(--color-surface)"
      />
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-4 sm:px-8">
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter by category">
          {vm.categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={c === vm.category}
              onClick={() => vm.setCategory(c)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${
                c === vm.category ? 'bg-navy-900 text-white' : 'border border-line bg-white text-ink hover:border-slate/40'
              }`}
            >
              {c === 'All' ? 'All articles' : c}
            </button>
          ))}
        </div>

        {vm.isLoading ? (
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-white" />)}
          </div>
        ) : vm.count === 0 ? (
          <div className="mt-8"><EmptyState title="No articles in this category yet" body="Check back soon — the Secretariat publishes updates regularly." /></div>
        ) : (
          <>
            {vm.featured && (
              <div className="mt-8">
                <ArticleCard article={vm.featured} featured />
              </div>
            )}
            <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {vm.rest.map((a, i) => (
                <Reveal key={a.slug} delay={(i % 3) * 0.05}>
                  <ArticleCard article={a} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
});
News.displayName = 'News';
