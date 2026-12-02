import { Newspaper } from 'lucide-react';
import { Link } from 'react-router';
import type { Article } from '../models/types';
import { PlaceholderBadge } from './PlaceholderBadge';
import { formatDate } from '../utils/format';

/** News/advocacy article card — used on Home and News. */
export const ArticleCard = ({ article, featured = false }: { article: Article; featured?: boolean }) => (
  <Link
    to={`/news/${article.slug}`}
    className={`group flex h-full overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(11,22,64,0.45)] ${featured ? 'flex-col lg:flex-row' : 'flex-col'}`}
  >
    <div className={`overflow-hidden bg-surface ${featured ? 'aspect-[16/10] lg:aspect-auto lg:w-1/2' : 'aspect-[16/9]'}`}>
      {article.coverUrl ? (
        <img src={article.coverUrl} alt="" loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
      ) : (
        <div className="grid h-full min-h-40 w-full place-items-center bg-navy-900 text-white/30">
          <Newspaper className="h-10 w-10" />
        </div>
      )}
    </div>
    <div className={`flex flex-1 flex-col p-6 ${featured ? 'lg:p-8' : ''}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold tracking-wide text-royal-600 uppercase">{article.category}</span>
        <span className="text-slate">· {formatDate(article.date)}</span>
        {article.isPlaceholder && <PlaceholderBadge className="text-slate" />}
      </div>
      <h3 className={`mt-2 font-bold leading-snug text-navy-900 ${featured ? 'text-2xl' : 'text-lg'}`}>{article.title}</h3>
      <p className="mt-2 text-[15px] text-slate">{article.excerpt}</p>
      <span className="mt-auto pt-4 text-sm font-semibold text-royal-600">Read more →</span>
    </div>
  </Link>
);
