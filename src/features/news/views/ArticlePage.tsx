import { memo } from 'react';
import { useParams } from 'react-router';
import { Calendar, Check, Link2, UserRound } from 'lucide-react';
import { useArticleViewModel } from '../viewModels/useNewsViewModel';
import { useInView } from '../../../shared/hooks/useInView';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ArticleRow } from '../../../shared/components/ArticleRow';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Loader } from '../../../shared/components/Loader';
import { formatDate } from '../../../shared/utils/format';

/** Single article page. */
export const ArticlePage = memo(() => {
  const { slug = '' } = useParams();
  // Related articles load only when the reader gets near the end.
  const { ref: endRef, inView: nearEnd } = useInView();
  const vm = useArticleViewModel(slug, nearEnd);

  if (vm.isLoading) return <Loader />;
  if (vm.notFound || !vm.article)
    return (
      <div className="bg-surface px-5 pb-24 pt-36">
        <EmptyState title="Article not found" body="It may have been moved or unpublished." action={<CTAButton to="/news">Back to news</CTAButton>} />
      </div>
    );

  const a = vm.article;
  return (
    <div className="w-full bg-white">
      <PageHeader crumb={a.category} parents={[{ label: 'News', path: '/news' }]} title={a.title} intro={a.excerpt}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
          <span className="flex items-center gap-2"><Calendar className="h-4 w-4" />{formatDate(a.date, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
          <span className="flex items-center gap-2"><UserRound className="h-4 w-4" />{a.author}</span>
        </div>
      </PageHeader>
      <article className="mx-auto w-full max-w-3xl px-5 pb-16 pt-4 sm:px-8">
        {a.isPlaceholder && <Notice tone="sample" className="mb-8">Sample article. The content will be published by the Secretariat.</Notice>}
        {a.coverUrl && (
          <figure className="mb-10 overflow-hidden rounded-2xl border border-line bg-surface">
            <img src={a.coverUrl} alt="" className="max-h-[520px] w-full object-contain" />
          </figure>
        )}
        <div className="space-y-5 text-[17px] leading-[1.75] text-ink">
          {a.body.map((p) => (
            <p key={p.slice(0, 30)}>{p}</p>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-sm text-slate">Share this article</p>
          <button type="button" onClick={() => void vm.copyLink()} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold text-navy-900 hover:bg-surface">
            {vm.copied ? <Check className="h-4 w-4 text-green-700" /> : <Link2 className="h-4 w-4" />}
            {vm.copied ? 'Link copied' : 'Copy link'}
          </button>
        </div>
      </article>
      <div ref={endRef} aria-hidden />
      {vm.related.length > 0 && (
        <section className="bg-surface py-16" aria-labelledby="related-title">
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
            <h2 id="related-title" className="font-display text-3xl font-extrabold text-night">More from the chamber</h2>
            <ol className="mt-6 max-w-3xl border-b border-line">
              {vm.related.map((r, i) => (
                <ArticleRow key={r.slug} article={r} delay={i * 0.05} />
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
});
ArticlePage.displayName = 'ArticlePage';
