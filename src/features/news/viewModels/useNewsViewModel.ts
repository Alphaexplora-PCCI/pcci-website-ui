import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { fetchArticleBySlug, fetchArticlesPage, fetchContentCategories, fetchOtherArticles, fetchRelatedArticles } from '../../../shared/models/apiService';
import type { Article, ArticleCategory } from '../../../shared/models/types';

export type CategoryFilter = ArticleCategory | 'All';
const DEFAULTS: CategoryFilter[] = ['LGU & Ordinances', 'Tax & BIR', 'Press Release', 'Event Recap'];

/** Real articles first, samples after (each group keeps its date order). */
const realFirst = (list: Article[]) => [...list.filter((a) => !a.isPlaceholder), ...list.filter((a) => a.isPlaceholder)];

/**
 * ViewModel for the News page, laid out like a newspaper's front page: the
 * top stories, the latest headlines, then every other story as you scroll.
 * The section (category) and the search live in the URL (?cat=, ?q=), so an
 * article's breadcrumb can link straight back to its section.
 */
export const useNewsViewModel = () => {
  const [params, setParams] = useSearchParams();
  const category = (params.get('cat') ?? 'All') as CategoryFilter;
  const [query, setQueryState] = useState(() => params.get('q') ?? '');
  const q = useDebouncedValue(query.trim(), 300);
  // The URL follows the search after the pause, so Back returns to the same results.
  useEffect(() => {
    setParams((p) => {
      const next = new URLSearchParams(p);
      if (q) next.set('q', q);
      else next.delete('q');
      return next;
    }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  const setCategory = (c: CategoryFilter) =>
    setParams((p) => {
      const next = new URLSearchParams(p);
      if (c === 'All') next.delete('cat');
      else next.set('cat', c);
      return next;
    });

  const { data: added } = useAsyncResource<string[]>(() => fetchContentCategories('articles'), [], 'Could not load the categories.');
  const categories: CategoryFilter[] = ['All', ...new Set([...DEFAULTS, ...added])];
  const list = useInfiniteList<Article>((cursor, signal) => fetchArticlesPage(category === 'All' ? null : category, cursor, signal, q), [category, q], {
    errorMessage: 'Could not load the news.',
  });

  const items = realFirst(list.items);
  // Front page: two lead stories, three beside them, the rest below. Fewer than five stories read better as one grid.
  const front = items.length >= 5;
  const leads = front ? items.slice(0, 2) : [];
  const side = front ? items.slice(2, 5) : [];
  const rest = front ? items.slice(5) : items;
  const latest = [...list.items].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).slice(0, 5);

  return {
    categories,
    category,
    setCategory,
    query,
    setQuery: setQueryState,
    today: new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila' }),
    leads,
    side,
    rest,
    latest,
    isLoading: list.isLoading,
    count: list.total ?? list.items.length,
    more: list,
  };
};

/**
 * ViewModel for a single article, laid out like a newspaper's story page:
 * the article, "More news" beside it, and "Read next" (the same section
 * first) under it once the reader gets near the end.
 */
export const useArticleViewModel = (slug: string, relatedInView = false) => {
  const { data: article, isLoading } = useAsyncResource<Article | null>((signal) => fetchArticleBySlug(slug, signal), null, 'Could not load article.', [slug]);
  const { data: others } = useAsyncResource<Article[]>(
    (signal) => (article ? fetchOtherArticles(article.id, 6, signal) : Promise.resolve([])),
    [],
    'Could not load more news.',
    [article?.id],
    { enabled: Boolean(article) },
  );
  const { data: sameSection } = useAsyncResource<Article[]>(
    (signal) => (article ? fetchRelatedArticles(article.category, article.id, signal, 4) : Promise.resolve([])),
    [],
    'Could not load related articles.',
    [article?.id],
    { enabled: relatedInView && Boolean(article) },
  );
  // Read next: the same section first, topped up with the newest stories.
  const readNext = [...sameSection, ...others.filter((o) => !sameSection.some((s) => s.id === o.id))].slice(0, 4);
  // One story to point to inside the text ("READ: …").
  const inlineRead = others[0] ?? null;

  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  const url = typeof window === 'undefined' ? '' : window.location.href;
  const shareLinks = article
    ? {
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        x: `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(article.title)}`,
      }
    : null;

  return { article, others, readNext, inlineRead, isLoading, notFound: !isLoading && !article, copied, copyLink, shareLinks };
};
