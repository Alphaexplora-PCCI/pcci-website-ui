import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { memo } from 'react';
import { ChevronLeft, ChevronRight, ImageIcon, Images } from 'lucide-react';
import { useGalleryViewModel } from '../viewModels/useGalleryViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Modal } from '../../../shared/components/Modal';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { Reveal } from '../../../shared/components/Reveal';
import { formatDate } from '../../../shared/utils/format';
import { AlbumSkeleton } from '../../../shared/components/Skeleton';

const PhotoPlaceholder = ({ label }: { label: string }) => (
  <div className="grid h-full w-full place-items-center bg-navy-900 text-center text-white/40">
    <span>
      <ImageIcon className="mx-auto h-8 w-8" />
      <span className="mt-2 block text-xs">{label}</span>
    </span>
  </div>
);

/** Varied frame shapes so the wall reads like a photo spread, not a grid. */
const SHAPES = ['aspect-[4/5]', 'aspect-[4/3]', 'aspect-square', 'aspect-[3/4]', 'aspect-[16/10]'];

/** Media Gallery: categorized photo albums with a viewer. */
export const Gallery = memo(() => {
  const vm = useGalleryViewModel();
  const album = vm.openAlbum;
  const photo = album?.photos[vm.photoIndex];

  return (
    <div className="w-full bg-surface">
      <PageHeader
        crumb="Media gallery"
        parents={[{ label: 'About', path: '/about' }]}
        title="Photos from chamber events"
        intro="Networking nights, induction ceremonies, seminars and outreach."
        nextBg="var(--color-surface)"
      />
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-4 sm:px-8">
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter albums">
          {vm.categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={c === vm.category}
              onClick={() => vm.setCategory(c)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold ${c === vm.category ? 'bg-navy-900 text-white' : 'border border-line bg-white text-ink hover:border-slate/40'}`}
            >
              {c === 'All' ? 'All albums' : c}
            </button>
          ))}
        </div>

        {/* A staggered photo wall (CSS columns), each album keeps its own shape */}
        <div className="mt-10 columns-1 gap-6 sm:columns-2 lg:columns-3">
          {vm.isLoading
            ? Array.from({ length: 3 }, (_, i) => <AlbumSkeleton key={i} />)
            : vm.albums.map((a, i) => (
                <Reveal key={a.id} delay={(i % 3) * 0.05} className="mb-8 break-inside-avoid">
                  <button type="button" onClick={() => vm.open(a.id)} className="group block w-full text-left">
                    <div className={`relative overflow-hidden rounded-[22px] bg-night ${SHAPES[i % SHAPES.length]}`}>
                      {a.coverUrl ? (
                        <img
                          src={a.coverUrl}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          width={800}
                          height={800}
                          className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <PhotoPlaceholder label="Photos to be uploaded" />
                      )}
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-night/80 px-2.5 py-1 text-xs font-semibold text-white">
                        <Images className="h-3.5 w-3.5" /> {a.photos.length}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-mist px-2.5 py-0.5 text-[11px] font-semibold text-cobalt-deep">{a.category}</span>
                      <span className="text-slate">{formatDate(a.date)}</span>
                      {a.isPlaceholder && <PlaceholderBadge className="text-slate" />}
                    </div>
                    <p className="mt-1.5 font-display text-xl leading-snug font-bold text-night group-hover:text-cobalt">{a.title}</p>
                  </button>
                </Reveal>
              ))}
        </div>
        <LoadMoreSentinel list={vm.more} />
      </div>

      <Modal open={Boolean(album)} onClose={vm.close} title={album?.title ?? ''} size="xl">
        {album && photo && (
          <div>
            <div className="relative overflow-hidden rounded-xl bg-navy-950">
              <div className="grid aspect-[4/3] place-items-center sm:aspect-[16/10]">
                {photo.src ? <img src={photo.src} alt={photo.caption} className="max-h-full max-w-full object-contain" /> : <PhotoPlaceholder label={photo.caption} />}
              </div>
              {album.photos.length > 1 && (
                <>
                  <button type="button" onClick={vm.prev} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy-900 shadow" aria-label="Previous photo">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={vm.next} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy-900 shadow" aria-label="Next photo">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            <p className="mt-3 text-sm text-slate">
              {vm.photoIndex + 1} / {album.photos.length} · {photo.caption}
            </p>
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              {album.photos.map((p, i) => (
                <button
                  key={`${p.caption}-${i}`}
                  type="button"
                  onClick={() => vm.setPhotoIndex(i)}
                  className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg ring-2 ${i === vm.photoIndex ? 'ring-royal-600' : 'ring-transparent'}`}
                  aria-label={`Show photo ${i + 1}`}
                >
                  {p.src ? <img src={p.src} alt="" className="h-full w-full object-cover object-top" /> : <PhotoPlaceholder label="" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
});
Gallery.displayName = 'Gallery';
