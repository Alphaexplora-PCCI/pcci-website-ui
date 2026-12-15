import { useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchAlbum } from '../../../shared/models/apiService';
import type { Album } from '../../../shared/models/types';

/** ViewModel for one album's page: the album, and the photo viewer (which photo is open, if any). */
export const useAlbumViewModel = (id: string) => {
  const { data: album, isLoading, error } = useAsyncResource<Album | null>((signal) => fetchAlbum(id, signal), null, 'Could not load this album.', [id]);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const count = album?.photos.length ?? 0;
  return {
    album,
    isLoading,
    error,
    notFound: !isLoading && !error && !album,
    photoIndex,
    viewing: photoIndex !== null && count > 0,
    open: (i: number) => setPhotoIndex(i),
    close: () => setPhotoIndex(null),
    setPhotoIndex,
    next: () => count && setPhotoIndex((i) => ((i ?? 0) + 1) % count),
    prev: () => count && setPhotoIndex((i) => ((i ?? 0) - 1 + count) % count),
  };
};
