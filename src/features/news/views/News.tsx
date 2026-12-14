import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { memo } from 'react';
import { useNewsViewModel } from '../viewModels/useNewsViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ArticleLead } from '../../../shared/components/ArticleLead';
import { ArticleRow } from '../../../shared/components/ArticleRow';
import { EmptyState } from '../../../shared/components/EmptyState';
import { Reveal } from '../../../shared/components/Reveal';
import { ArticleRowsSkeleton } from '../../../shared/components/Skeleton';

/** Advocacy & News page. */
export const News = memo(() => {
  const vm = useNewsViewModel();
  return (
    <div className="w-full bg-surface">
      <PageHeader
        crumb="News"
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
          <ArticleRowsSkeleton count={4} className="mt-8" />
        ) : vm.count === 0 ? (
          <div className="mt-8"><EmptyState title="No articles in this category yet" body="Check back soon. The Secretariat publishes updates regularly." /></div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
            {vm.featured && (
              <Reveal className="lg:col-span-7">
                <ArticleLead article={vm.featured} />
              </Reveal>
            )}
            <ol className={`border-b border-line ${vm.featured ? 'lg:col-span-5' : 'lg:col-span-8'}`}>
              {vm.rest.map((a, i) => (
                <ArticleRow key={a.id} article={a} delay={Math.min(i, 4) * 0.05} showExcerpt={!vm.featured} />
              ))}
            </ol>
          </div>
        )}
        <LoadMoreSentinel list={vm.more} placeholder={<ArticleRowsSkeleton count={2} />} />
      </div>
    </div>
  );
});
News.displayName = 'News';
