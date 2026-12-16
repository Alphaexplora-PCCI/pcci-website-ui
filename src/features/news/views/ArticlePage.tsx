import { Fragment, memo, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, Check, ChevronRight, Link2 } from 'lucide-react';
import { useArticleViewModel } from '../viewModels/useNewsViewModel';
import { useInView } from '../../../shared/hooks/useInView';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Loader } from '../../../shared/components/Loader';
import { Seal } from '../../../shared/components/Seal';
import { formatDate } from '../../../shared/utils/format';
import { LatestBox, SectionTag, StoryCard } from '../../../shared/components/NewsCards';

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
  </svg>
);
const XIcon = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
    <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
  </svg>
);

const ShareButton = ({ label, children, href, onClick }: { label: string; children: ReactNode; href?: string; onClick?: () => void }) => {
  const cls = 'grid h-9 w-9 place-items-center rounded-full border border-line text-night transition-colors hover:border-night hover:bg-night hover:text-white';
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={cls}>
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={cls}>
      {children}
    </button>
  );
};

/**
 * One story, laid out like a newspaper's story page: section breadcrumb,
 * headline, byline and date, share buttons, the picture, then the text (with
 * one "READ:" pointer to another story). Beside it, "More news"; under it,
 * "Read next". No ads, tags or newsletter boxes.
 */
export const ArticlePage = memo(() => {
  const { slug = '' } = useParams();
  // "Read next" (same section) loads only when the reader gets near the end.
  const { ref: endRef, inView: nearEnd } = useInView();
  const vm = useArticleViewModel(slug, nearEnd);

  if (vm.isLoading) return <Loader />;
  if (vm.notFound || !vm.article)
    return (
      <div className="bg-surface px-5 pt-36 pb-24">
        <EmptyState title="Article not found" body="It may have been moved or unpublished." action={<CTAButton to="/news">Back to news</CTAButton>} />
      </div>
    );

  const a = vm.article;
  const date = formatDate(a.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const share = (
    <div className="flex items-center gap-2">
      <ShareButton label={vm.copied ? 'Link copied' : 'Copy link'} onClick={() => void vm.copyLink()}>
        {vm.copied ? <Check className="h-4 w-4 text-green-700" /> : <Link2 className="h-4 w-4" />}
      </ShareButton>
      {vm.shareLinks && (
        <>
          <ShareButton label="Share on Facebook" href={vm.shareLinks.facebook}>
            <FacebookIcon />
          </ShareButton>
          <ShareButton label="Share on X" href={vm.shareLinks.x}>
            <XIcon />
          </ShareButton>
        </>
      )}
      {vm.copied && <span className="text-[13px] font-medium text-green-700" aria-live="polite">Link copied</span>}
    </div>
  );
  // The "READ:" pointer goes after the second paragraph (or at the end of a short story).
  const readAt = Math.min(2, a.body.length);

  return (
    <div className="w-full bg-white pt-[68px]">
      <div className="container-page grid gap-12 pt-8 pb-16 lg:grid-cols-12 lg:gap-10">
        <article className="min-w-0 lg:col-span-8">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-slate">
            <Link to="/news" className="hover:text-cobalt">
              News
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <Link to={`/news?cat=${encodeURIComponent(a.category)}`} className="text-cobalt-deep hover:text-cobalt">
              {a.category}
            </Link>
          </nav>

          <h1 className="mt-4 font-display text-[30px] leading-[1.15] font-extrabold tracking-[-0.015em] text-night sm:text-[40px] lg:text-[44px]">{a.title}</h1>
          {a.excerpt && <p className="mt-4 text-[18px] leading-relaxed text-ink/75">{a.excerpt}</p>}

          {/* Byline, date and share */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-white p-0.5 shadow-sm ring-1 ring-line">
                <Seal size={36} />
              </span>
              <span className="leading-tight">
                <span className="block text-[14px] font-bold text-night">By {a.author}</span>
                <span className="mt-0.5 block text-[13px] text-slate">PCCI New Marikina · {date}</span>
              </span>
            </div>
            {share}
          </div>

          {a.isPlaceholder && (
            <Notice tone="sample" className="mt-6">
              Sample article. The content will be published by the Secretariat.
            </Notice>
          )}

          {a.coverUrl && (
            <figure className="mt-6">
              <img src={a.coverUrl} alt="" className="max-h-[560px] w-full bg-surface object-cover" />
              <figcaption className="mt-2 flex items-center gap-2 text-[13px] text-slate">
                <SectionTag category={a.category} /> PCCI New Marikina
              </figcaption>
            </figure>
          )}

          <div className="mt-8 space-y-6 text-[18px] leading-[1.8] text-ink">
            {a.body.map((p, i) => (
              <Fragment key={`${i}-${p.slice(0, 24)}`}>
                <p>{p}</p>
                {i === readAt - 1 && vm.inlineRead && (
                  <p className="border-l-4 border-cobalt-deep bg-surface py-3 pr-4 pl-4 text-[16px] leading-snug">
                    <span className="font-extrabold text-night">READ: </span>
                    <Link to={`/news/${vm.inlineRead.slug}`} className="font-bold text-cobalt-deep hover:underline">
                      {vm.inlineRead.title}
                    </Link>
                  </p>
                )}
              </Fragment>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <Link to="/news" className="inline-flex items-center gap-2 text-sm font-bold text-cobalt-deep hover:text-cobalt">
              <ArrowLeft className="h-4 w-4" aria-hidden /> All news
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate">Share this story</span>
              {share}
            </div>
          </div>
        </article>

        {/* Beside the story: more news to read */}
        {vm.others.length > 0 && (
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <LatestBox title="More news" articles={vm.others.slice(0, 5)} thumbs moreLabel="See all news" />
            </div>
          </aside>
        )}
      </div>

      <div ref={endRef} aria-hidden />
      {vm.readNext.length > 0 && (
        <section className="border-t border-line bg-surface py-14" aria-labelledby="read-next-title">
          <div className="container-page">
            <h2 id="read-next-title" className="mb-8 border-b-[3px] border-night pb-3 font-display text-[22px] font-extrabold text-night uppercase">
              Read next
            </h2>
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {vm.readNext.map((r) => (
                <StoryCard key={r.id} article={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
});
ArticlePage.displayName = 'ArticlePage';
