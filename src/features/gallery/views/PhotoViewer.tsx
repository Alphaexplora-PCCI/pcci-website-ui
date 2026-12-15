import { ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react';
import type { Album } from '../../../shared/models/types';
import { Modal } from '../../../shared/components/Modal';
import { DragScroll } from '../../../shared/components/DragScroll';

const NoPhoto = ({ label }: { label: string }) => (
  <div className="grid h-full w-full place-items-center bg-navy-900 text-center text-white/40">
    <span>
      <ImageIcon className="mx-auto h-8 w-8" />
      <span className="mt-2 block text-xs">{label}</span>
    </span>
  </div>
);

interface PhotoViewerProps {
  album: Album;
  index: number | null;
  onIndex: (i: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}

/** One photo large, in true colour, with arrows and a strip of thumbnails to drag through. */
export const PhotoViewer = ({ album, index, onIndex, onPrev, onNext, onClose }: PhotoViewerProps) => {
  const photo = index === null ? undefined : album.photos[index];
  return (
    <Modal open={Boolean(photo)} onClose={onClose} title={album.title} size="xl">
      {photo && index !== null && (
        <div>
          <div className="relative overflow-hidden rounded-xl bg-navy-950">
            <div className="grid aspect-[4/3] place-items-center sm:aspect-[16/10]">
              {photo.src ? <img src={photo.src} alt={photo.caption} className="max-h-full max-w-full object-contain" /> : <NoPhoto label={photo.caption} />}
            </div>
            {album.photos.length > 1 && (
              <>
                <button type="button" onClick={onPrev} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy-900 shadow" aria-label="Previous photo">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" onClick={onNext} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy-900 shadow" aria-label="Next photo">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          <DragScroll
            className="mt-3"
            activeIndex={index}
            header={
              <>
                {index + 1} / {album.photos.length} · {photo.caption}
              </>
            }
          >
            {album.photos.map((p, i) => (
              <button
                key={`${p.caption}-${i}`}
                type="button"
                onClick={() => onIndex(i)}
                className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg ring-2 ring-inset ${i === index ? 'ring-royal-600' : 'ring-transparent'}`}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index || undefined}
              >
                {p.src ? <img src={p.src} alt="" draggable={false} className="h-full w-full object-cover object-top" /> : <NoPhoto label="" />}
              </button>
            ))}
          </DragScroll>
        </div>
      )}
    </Modal>
  );
};
