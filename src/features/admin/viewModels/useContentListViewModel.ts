import { useState } from 'react';
import { useNavigate } from 'react-router';
import { deleteContent, fetchContentPage } from '../../../shared/models/adminService';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import type { ListPage } from '../../../shared/models/http';
import { describe, keyOf, type AnyItem, type SectionInfo } from './contentSchema';
import { useAdminAction, useAdminList } from './adminStore';

export interface ContentRow {
  key: string;
  title: string;
  meta: string;
  isSample: boolean;
}

/**
 * ViewModel for one content section's list (table, search, delete).
 * One batch at a time, more as you scroll; the search runs on the server.
 */
export const useContentListViewModel = (section: SectionInfo) => {
  const navigate = useNavigate();
  const { busy, run } = useAdminAction();
  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), 300);
  const list = useAdminList<AnyItem>((cursor, signal) => fetchContentPage(section.id, q, cursor, signal) as Promise<ListPage<AnyItem>>, [section.id, q]);
  const [toDelete, setToDelete] = useState<ContentRow | null>(null);

  const visible: ContentRow[] = list.items.map((item) => ({ key: keyOf(section.id, item), ...describe(section.id, item) }));

  const open = (key: string) => navigate(encodeURIComponent(key));
  const startNew = () => navigate('new');
  const remove = async () => {
    if (!toDelete) return;
    const ok = await run('delete', () => deleteContent(section.id, toDelete.key), `Deleted “${toDelete.title}”.`);
    if (ok) setToDelete(null);
  };

  return { isLoading: list.isLoading, more: list, query, setQuery, visible, total: list.total ?? visible.length, open, startNew, toDelete, setToDelete, remove, busy };
};
