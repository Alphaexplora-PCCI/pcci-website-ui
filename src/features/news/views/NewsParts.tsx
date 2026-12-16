import { Link } from 'react-router';
import { ArrowRight, Newspaper } from 'lucide-react';
import type { Article } from '../../../shared/models/types';
import { formatDate } from '../../../shared/utils/format';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { sectionTone } from './newsTone';

/** The section label in its colour, a small solid box as on a newspaper site. */
export const SectionTag = ({ category, className = '' }: { category: string; className?: string }) => (
  <span className={`inline-block px-2 py-1 text-[11px] leading-none font-bold tracking-[0.06em] text-white uppercase ${sectionTone(category)} ${className}`}>{category}</span>
);

/** The article's picture, or (without one) a quiet night-blue panel with the section's name. */
export const NewsPicture = ({ article: a, className = '', eager }: { article: Article; className?: string; eager?: boolean }) =>
  a.coverUrl ? (
    <img src={a.coverUrl} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${className}`} />
  ) : (
    <span className={`relative grid h-full w-full place-items-center overflow-hidden bg-[radial-gradient(120%_90%_at_20%_10%,var(--color-cobalt)_0%,var(--color-night)_70%)] ${className}`} aria-hidden>
      <Newspaper className="h-10 w-10 text-white/25" strokeWidth={1.3} />
      <span className="absolute right-3 bottom-2 font-display text-[11px] font-bold tracking-[0.2em] text-white/30 uppercase">PCCI New Marikina</span>
    </span>
  );

/** A story told by its picture: the headline in white over the bottom of the photo, the section label on top. */
export const OverlayStory = ({ article: a, size = 'md', eager, fill }: { article: Article; size?: 'lg' | 'md'; eager?: boolean; /** On wide screens, take the height the front-page grid gives it. */ fill?: boolean }) => (
  <Link
    to={`/news/${a.slug}`}
    className={`group relative block overflow-hidden bg-night ${size === 'lg' ? 'aspect-[16/10] sm:aspect-[16/9]' : 'aspect-[16/9]'} ${fill ? 'lg:aspect-auto lg:min-h-0 lg:flex-1' : ''}`}
  >
    <NewsPicture article={a} eager={eager} />
    <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" aria-hidden />
    <SectionTag category={a.category} className="absolute top-3 left-3" />
    {a.isPlaceholder && <PlaceholderBadge className="absolute top-3 right-3 bg-black/30 text-white" />}
    <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
      <span className={`block font-display leading-snug font-bold text-white group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 ${size === 'lg' ? 'text-[22px] sm:text-[28px] lg:text-[30px]' : 'text-[16px] sm:text-[17px]'}`}>
        {a.title}
      </span>
      {size === 'lg' && <span className="mt-2 block text-[13px] text-white/75">{formatDate(a.date, { month: 'long', day: 'numeric', year: 'numeric' })}</span>}
    </span>
  </Link>
);

/** A story card: picture on top, then label, headline, date and a line of the summary. */
export const StoryCard = ({ article: a, excerpt = true }: { article: Article; excerpt?: boolean }) => (
  <Link to={`/news/${a.slug}`} className="group flex flex-col">
    <span className="relative block aspect-[16/10] overflow-hidden bg-night">
      <NewsPicture article={a} />
      <SectionTag category={a.category} className="absolute top-3 left-3" />
    </span>
    <span className="mt-3 block font-display text-[18px] leading-snug font-bold text-night group-hover:text-cobalt">{a.title}</span>
    <span className="mt-1.5 flex items-center gap-2 text-[13px] text-slate">
      {formatDate(a.date, { month: 'long', day: 'numeric', year: 'numeric' })}
      {a.isPlaceholder && <PlaceholderBadge className="text-slate" />}
    </span>
    {excerpt && a.excerpt && <span className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-ink/75">{a.excerpt}</span>}
  </Link>
);

/** The cream box of headlines beside the stories (newest first), with a link to all news. */
export const LatestBox = ({ title, articles, thumbs = false, moreTo = '/news', moreLabel = 'Read more' }: { title: string; articles: Article[]; thumbs?: boolean; moreTo?: string; moreLabel?: string }) => (
  <section aria-label={title} className="rounded-xl border border-line bg-paper p-5">
    <h2 className="border-b-[3px] border-cobalt-deep pb-2.5 font-display text-[19px] font-extrabold text-night">{title}</h2>
    <ul className="divide-y divide-line">
      {articles.map((a) => (
        <li key={a.id}>
          <Link to={`/news/${a.slug}`} className="group flex gap-3 py-3.5">
            {thumbs && (
              <span className="relative block h-16 w-24 shrink-0 overflow-hidden bg-night">
                <NewsPicture article={a} />
              </span>
            )}
            <span className="min-w-0">
              <span className="block text-[15px] leading-snug font-bold text-night group-hover:text-cobalt">{a.title}</span>
              <span className="mt-1.5 block text-[12.5px] font-medium text-slate">
                {a.category} · {formatDate(a.date, { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
    <Link to={moreTo} className="mt-2 flex items-center justify-center gap-1.5 pt-2 text-sm font-bold text-cobalt-deep hover:text-cobalt">
      {moreLabel} <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  </section>
);
