import { useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchAlbums } from '../../../shared/models/apiService';
import type { Album, AlbumCategory } from '../../../shared/models/types';

export type AlbumFilter = AlbumCategory | 'All';
const CATEGORIES: AlbumFilter[] = ['All', 'Networking Nights', 'Induction Ceremonies', 'Outreach', 'Seminars'];

/** ViewModel for the Media Gallery. */
export const useGalleryViewModel = () => {
  const { data: albums, isLoading } = useAsyncResource<Album[]>(fetchAlbums, []);
  const [category, setCategory] = useState<AlbumFilter>('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  const filtered = useMemo(() => albums.filter((a) => category === 'All' || a.category === category), [albums, category]);
  const openAlbum = albums.find((a) => a.id === openId) ?? null;

  return {
    categories: CATEGORIES,
    category,
    setCategory,
    albums: filtered,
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
