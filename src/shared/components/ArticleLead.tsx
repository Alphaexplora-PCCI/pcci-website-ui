import { Link } from 'react-router';
import type { Article } from '../models/types';
import { RiverCutImage } from './RiverCutImage';
import { PlaceholderBadge } from './PlaceholderBadge';
import { formatDate } from '../utils/format';

/** The lead story: river-cut photo, category, date, big headline and excerpt. */
export const ArticleLead = ({ article: a }: { article: Article }) => (
  <Link to={`/news/${a.slug}`} className="group block">
    {a.coverUrl ? (
      <RiverCutImage src={a.coverUrl} alt="" from={0.1} to={0.7} className="aspect-[16/11] w-full" objectPosition="50% 25%" />
    ) : (
      <div className="aspect-[16/11] w-full rounded-[28px] bg-cobalt" />
    )}
    <p className="mt-6 flex flex-wrap items-center gap-2 text-xs">
      <span className="rounded-full bg-mist px-2.5 py-0.5 text-[11px] font-semibold text-cobalt-deep">{a.category}</span>
      <span className="text-slate">{formatDate(a.date)}</span>
      {a.isPlaceholder && <PlaceholderBadge className="text-slate" />}
    </p>
    <h3 className="mt-2 font-display text-3xl leading-[1.05] font-extrabold text-night group-hover:text-cobalt sm:text-4xl">{a.title}</h3>
    <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate">{a.excerpt}</p>
  </Link>
);
