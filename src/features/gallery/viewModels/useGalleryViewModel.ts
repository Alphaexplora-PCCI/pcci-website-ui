import { useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { fetchAlbumsPage, fetchRecentAlbums } from '../../../shared/models/apiService';
import type { Album } from '../../../shared/models/types';

export type GalleryView = 'shelves' | 'wall';

/** The usual order of the shelves; categories added later come after these. */
const ORDER = ['Networking Nights', 'Induction Ceremonies', 'Seminars', 'Outreach'];

/**
 * ViewModel for the Media Gallery, laid out like a media library: the newest
 * album as the hero, a sticky bar (category, search, shelves or wall), then
 * shelves (latest albums, one shelf per category). Choosing a category,
 * searching or picking the wall shows every match as a wall of posters,
 * a batch at a time. Each album opens its own page.
 */
export const useGalleryViewModel = () => {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<GalleryView>('shelves');
  const q = useDebouncedValue(query.trim(), 300);

  const { data: recent, isLoading: recentLoading, error: recentError } = useAsyncResource<Album[]>((signal) => fetchRecentAlbums(100, signal), [], 'Could not load the gallery.');

  const showWall = view === 'wall' || category !== 'All' || q !== '';
  const list = useInfiniteList<Album>((cursor, signal) => fetchAlbumsPage(category === 'All' ? null : category, cursor, signal, q), [category, q], {
    enabled: showWall,
    errorMessage: 'Could not load the gallery.',
  });

  const present = [...new Set(recent.map((a) => a.category))].sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99));

  return {
    /** The newest album, shown large at the top. */
    latest: recent[0] ?? null,
    recentLoading,
    recentError,
    total: recent.length,
    categories: ['All', ...present],
    category,
    setCategory: (c: string) => setCategory(c),
    query,
    setQuery,
    view,
    setView,
    showWall,
    /** Shelves: the newest albums, then one shelf per category. */
    latestAlbums: recent.slice(0, 10),
    shelves: present.map((c) => ({ category: c, albums: recent.filter((a) => a.category === c) })),
    /** The wall (a category, a search, or "all as a wall"). */
    wall: list.items,
    wallCount: list.total ?? list.items.length,
    wallLoading: list.isLoading,
    wallError: list.error,
    more: list,
    clear: () => {
      setCategory('All');
      setQuery('');
    },
  };
};
