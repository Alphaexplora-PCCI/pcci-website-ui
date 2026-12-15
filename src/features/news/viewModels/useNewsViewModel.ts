import { useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { fetchArticleBySlug, fetchArticlesPage, fetchContentCategories, fetchRelatedArticles } from '../../../shared/models/apiService';
import type { Article, ArticleCategory } from '../../../shared/models/types';

export type CategoryFilter = ArticleCategory | 'All';
const DEFAULTS: CategoryFilter[] = ['LGU & Ordinances', 'Tax & BIR', 'Press Release', 'Event Recap'];

/** ViewModel for the Advocacy & News list: one category (the usual ones plus any the Secretariat added), a batch at a time. */
export const useNewsViewModel = () => {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const { data: added } = useAsyncResource<string[]>(() => fetchContentCategories('articles'), [], 'Could not load the categories.');
  const categories: CategoryFilter[] = ['All', ...new Set([...DEFAULTS, ...added])];
  const list = useInfiniteList<Article>((cursor, signal) => fetchArticlesPage(category === 'All' ? null : category, cursor, signal), [category], {
    errorMessage: 'Could not load the news.',
  });

  const featured = category === 'All' ? (list.items.find((a) => !a.isPlaceholder) ?? null) : null;
  const rest = featured ? list.items.filter((a) => a.id !== featured.id) : list.items;

  return { categories, category, setCategory, featured, rest, isLoading: list.isLoading, count: list.total ?? list.items.length, more: list };
};

/**
 * ViewModel for a single article page. The article loads straight away;
 * related articles only once that block scrolls into view (`relatedInView`).
 */
export const useArticleViewModel = (slug: string, relatedInView = false) => {
  const { data: article, isLoading } = useAsyncResource<Article | null>((signal) => fetchArticleBySlug(slug, signal), null, 'Could not load article.', [slug]);
  const { data: related } = useAsyncResource<Article[]>(
    (signal) => (article ? fetchRelatedArticles(article.category, article.id, signal) : Promise.resolve([])),
    [],
    'Could not load related articles.',
    [article?.id],
    { enabled: relatedInView && Boolean(article) },
  );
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
  return { article, related, isLoading, notFound: !isLoading && !article, copied, copyLink };
};
