import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Article } from '../models/types';
import { PlaceholderBadge } from './PlaceholderBadge';
import { Reveal } from './Reveal';
import { formatDate } from '../utils/format';

/** A news headline row with its date in the margin — used on Home, News and article pages. */
export const ArticleRow = ({ article: a, delay = 0, showExcerpt = false }: { article: Article; delay?: number; showExcerpt?: boolean }) => (
  <li className="border-t border-line">
    <Reveal delay={delay}>
      <Link to={`/news/${a.slug}`} className="group grid grid-cols-[4.5rem_1fr_auto] gap-4 py-6">
        <span className="pt-1 text-sm font-semibold text-slate">{a.date ? formatDate(a.date).replace(/,? \d{4}$/, '') : 'TBA'}</span>
        <span>
          <span className="rounded-full bg-mist px-2.5 py-0.5 text-[11px] font-semibold text-cobalt-deep">{a.category}</span>
          <span className="mt-2 block font-display text-xl leading-snug font-bold text-night group-hover:text-cobalt">{a.title}</span>
          {showExcerpt && <span className="mt-1.5 block text-[15px] leading-relaxed text-slate">{a.excerpt}</span>}
          {a.isPlaceholder && <PlaceholderBadge className="mt-2 text-slate" />}
        </span>
        <ArrowUpRight className="h-5 w-5 text-slate transition-transform duration-300 group-hover:rotate-45 group-hover:text-cobalt" aria-hidden />
      </Link>
    </Reveal>
  </li>
);
