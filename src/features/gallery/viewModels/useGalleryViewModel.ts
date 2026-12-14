import { useState } from 'react';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { fetchAlbumsPage } from '../../../shared/models/apiService';
import type { Album, AlbumCategory } from '../../../shared/models/types';

export type AlbumFilter = AlbumCategory | 'All';
const CATEGORIES: AlbumFilter[] = ['All', 'Networking Nights', 'Induction Ceremonies', 'Outreach', 'Seminars'];

/** ViewModel for the Media Gallery: albums of one category, a batch at a time. */
export const useGalleryViewModel = () => {
  const [category, setCategory] = useState<AlbumFilter>('All');
  const list = useInfiniteList<Album>((cursor, signal) => fetchAlbumsPage(category === 'All' ? null : category, cursor, signal), [category], {
    errorMessage: 'Could not load the gallery.',
  });
  const albums = list.items;
  const isLoading = list.isLoading;
  const [openId, setOpenId] = useState<string | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  const openAlbum = albums.find((a) => a.id === openId) ?? null;

  return {
    categories: CATEGORIES,
    category,
    setCategory,
    albums,
    more: list,
    isLoading,
    openAlbum,
    photoIndex,
    open: (id: string) => {
      setOpenId(id);
      setPhotoIndex(0);
    },
    close: () => setOpenId(null),
    setPhotoIndex,
    next: () => openAlbum && setPhotoIndex((i) => (i + 1) % openAlbum.photos.length),
    prev: () => openAlbum && setPhotoIndex((i) => (i - 1 + openAlbum.photos.length) % openAlbum.photos.length),
  };
};
