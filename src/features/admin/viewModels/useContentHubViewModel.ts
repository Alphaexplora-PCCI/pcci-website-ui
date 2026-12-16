import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { fetchContentOverview, searchContent, type ContentOverviewEntry } from '../../../shared/models/adminService';
import { isAbort } from '../../../shared/models/http';
import type { ContentSearchHit, ContentSection } from '../../../shared/models/types';
import { CONTENT_SECTIONS } from './contentSchema';
import { formatDate } from '../../../shared/utils/format';
import { useAdminData, useAdminRevision } from './adminStore';

const LABEL: Record<ContentSection, string> = {
  events: 'Events',
  ...(Object.fromEntries(CONTENT_SECTIONS.map((s) => [s.slug, s.label])) as Record<Exclude<ContentSection, 'events'>, string>),
};

export interface HighlightPart {
  text: string;
  match: boolean;
}

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Split text into plain / matched parts for every searched word (accent-insensitive). */
const highlight = (text: string, words: string[]): HighlightPart[] => {
  const folded = fold(text);
  // Folding keeps precomposed letters 1:1, so positions line up with the original.
  if (folded.length !== text.length || !words.length) return [{ text, match: false }];
  const marks = new Array<boolean>(text.length).fill(false);
  for (const w of words) {
    let i = folded.indexOf(w);
    while (w && i !== -1) {
      for (let k = i; k < i + w.length; k++) marks[k] = true;
      i = folded.indexOf(w, i + w.length);
    }
  }
  const parts: HighlightPart[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.match === marks[i]) last.text += text[i];
    else parts.push({ text: text[i]!, match: marks[i]! });
  }
  return parts;
};

export interface SearchResult extends ContentSearchHit {
  sectionLabel: string;
  editPath: string;
  titleParts: HighlightPart[];
  snippetParts: HighlightPart[];
}

/**
 * ViewModel for Manage content: the Sections hub plus one search box that
 * looks for any keyword in all website content and opens the match for editing.
 * The query lives in the URL (?q=), so Back from an edit returns to the results.
 */
export const useContentHubViewModel = () => {
  const { data: overview, isLoading: overviewLoading } = useAdminData<Partial<Record<string, ContentOverviewEntry>>>((signal) => fetchContentOverview(signal), {});
  // Events have their own tab in the sidebar, so they are not a section here.
  const sections = CONTENT_SECTIONS.map((s) => {
    const o = overview[s.id];
    return {
      id: s.id,
      slug: s.slug,
      label: s.label,
      noun: s.noun,
      publicPath: s.publicPath,
      description: s.description,
      count: o?.total,
      samples: o?.samples ?? 0,
      recent: o?.recent ?? 0,
      lastUpdated: o?.lastUpdated ? formatDate(o.lastUpdated.slice(0, 10)) : null,
    };
  });
  const sum = (k: 'total' | 'samples' | 'recent') => Object.values(overview).reduce((n, o) => n + (o?.[k] ?? 0), 0);
  const totals = { loaded: !overviewLoading, items: sum('total'), samples: sum('samples'), recent: sum('recent') };

  // What's typed lives in state (instant); the URL copy is updated after a
  // short pause, so typing fast never loses letters.
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const [debounced, setDebounced] = useState(query.trim());
  useEffect(() => {
    const t = window.setTimeout(() => {
      const q = query.trim();
      setDebounced(q);
      setParams(q ? { q } : {}, { replace: true });
    }, 200);
    return () => window.clearTimeout(t);
    // setParams changes identity with the URL; the query is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const rev = useAdminRevision();
  const [results, setResults] = useState<{ for: string; hits: SearchResult[] }>({ for: '', hits: [] });
  useEffect(() => {
    if (!debounced) return;
    const ctrl = new AbortController();
    const words = fold(debounced).split(/\s+/).filter(Boolean);
    searchContent(debounced, ctrl.signal).then((hits) => {
      setResults({
        for: debounced,
        // Manage content searches its own sections; events are searched in the Events tab.
        hits: hits.filter((h) => h.section !== 'events').map((h) => ({
          ...h,
          sectionLabel: LABEL[h.section],
          editPath: `/admin/content/${h.section}/${encodeURIComponent(h.key)}`,
          titleParts: highlight(h.title, words),
          snippetParts: highlight(h.snippet, words),
        })),
      });
    }, (e) => {
      if (!isAbort(e)) setResults({ for: debounced, hits: [] });
    });
    return () => ctrl.abort();
  }, [debounced, rev]);

  const searching = query.trim().length > 0;
  const pending = searching && results.for !== query.trim();
  const bySection = sections
    .map((s) => ({ slug: s.slug, label: s.label, count: results.hits.filter((h) => h.section === s.slug).length }))
    .filter((s) => s.count > 0);

  return { totals, returnTo: `/admin/content${debounced ? `?q=${encodeURIComponent(debounced)}` : ''}`, sections, query, setQuery, searching, pending, results: searching ? results.hits : [], resultsFor: results.for, bySection };
};
