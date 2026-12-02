import { useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchArticles } from '../../../shared/models/apiService';
import type { Article, ArticleCategory } from '../../../shared/models/types';

export type CategoryFilter = ArticleCategory | 'All';
const CATEGORIES: CategoryFilter[] = ['All', 'LGU & Ordinances', 'Tax & BIR', 'Press Release', 'Event Recap'];

/** ViewModel for the Advocacy & News list. */
export const useNewsViewModel = () => {
  const { data: articles, isLoading } = useAsyncResource<Article[]>(fetchArticles, []);
  const [category, setCategory] = useState<CategoryFilter>('All');

  const filtered = useMemo(() => articles.filter((a) => category === 'All' || a.category === category), [articles, category]);
  const featured = category === 'All' ? (filtered.find((a) => !a.isPlaceholder) ?? null) : null;
  const rest = featured ? filtered.filter((a) => a.slug !== featured.slug) : filtered;

  return { categories: CATEGORIES, category, setCategory, featured, rest, isLoading, count: filtered.length };
};

/** ViewModel for a single article page. */
export const useArticleViewModel = (slug: string) => {
  const { data: articles, isLoading } = useAsyncResource<Article[]>(fetchArticles, [], 'Could not load article.', [slug]);
  const article = articles.find((a) => a.slug === slug) ?? null;
  const related = useMemo(
    () => articles.filter((a) => a.slug !== slug && (a.category === article?.category || !a.isPlaceholder)).slice(0, 3),
    [articles, slug, article?.category],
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
