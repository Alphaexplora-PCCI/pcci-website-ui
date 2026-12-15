import { memo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useParams } from 'react-router';
import { useAlbumViewModel } from '../viewModels/useAlbumViewModel';
import { Cover } from '../../../shared/components/Cover';
import { PageHeader } from '../../../shared/components/PageHeader';
import { CTAButton } from '../../../shared/components/CTAButton';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { Skel } from '../../../shared/components/Skeleton';
import { formatDate } from '../../../shared/utils/format';
import { PhotoViewer } from './PhotoViewer';

/** Bento: big, small, tall, wide tiles in a repeating rhythm (dense packing fills the gaps). */
const BENTO = [
  'col-span-2 row-span-2',
  '',
  'row-span-2',
  '',
  'col-span-2',
  '',
  '',
  'row-span-2',
  'col-span-2 row-span-2',
  '',
];

/**
 * One album: the site's Night River header with the title, category, date
 * and count, then the photos as a bento grid (lightly tinted, true colour on
 * hover). Each photo opens the viewer.
 */
export const AlbumPage = memo(() => {
  const { id = '' } = useParams();
  const vm = useAlbumViewModel(id);
  const a = vm.album;

  if (vm.isLoading)
    return (
      <div aria-busy className="w-full bg-surface">
        <PageHeader crumb="Album" parents={[{ label: 'About', path: '/about' }, { label: 'Media gallery', path: '/gallery' }]} title={<Skel className="h-14 w-2/3 opacity-20" />} nextBg="var(--color-surface)" />
      </div>
    );

  if (!a)
    return (
      <div className="w-full bg-surface">
        <PageHeader crumb="Album" parents={[{ label: 'About', path: '/about' }, { label: 'Media gallery', path: '/gallery' }]} title={vm.error ?? 'This album no longer exists.'} nextBg="var(--color-surface)">
          <CTAButton to="/gallery" tone="gold">
            See all albums
          </CTAButton>
        </PageHeader>
      </div>
    );

  return (
    <div className="w-full bg-surface">
      <PageHeader
        crumb={a.title}
        parents={[{ label: 'About', path: '/about' }, { label: 'Media gallery', path: '/gallery' }]}
        title={a.title}
        intro={
          <>
            {a.category} · {formatDate(a.date)} · {a.photos.length} {a.photos.length === 1 ? 'photo' : 'photos'}
            {a.isPlaceholder && <PlaceholderBadge className="ml-2 align-middle text-white/70" />}
          </>
        }
        nextBg="var(--color-surface)"
      >
        <div className="flex flex-wrap items-center gap-3">
          <CTAButton to="/gallery" tone="outline-light" icon={false}>
            <ArrowLeft className="h-4 w-4" aria-hidden /> All albums
          </CTAButton>
          {a.photos.length > 0 && (
            <CTAButton tone="gold" onClick={() => vm.open(0)}>
              View as slideshow
            </CTAButton>
          )}
        </div>
      </PageHeader>

      <section aria-labelledby="photos-title" className="container-page py-16 sm:py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-slate uppercase">In this album</p>
            <h2 id="photos-title" className="mt-1 font-display text-3xl leading-tight font-extrabold text-night sm:text-4xl">
              {a.photos.length} {a.photos.length === 1 ? 'photo' : 'photos'}
            </h2>
          </div>
          {a.photos.length > 0 && (
            <button type="button" onClick={() => vm.open(0)} className="link-arrow text-sm">
              View as slideshow
            </button>
          )}
        </div>
        {a.photos.length === 0 ? (
          <p className="text-slate">Photos for this album will be uploaded soon.</p>
        ) : (
          <ul className="grid grid-flow-dense auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] md:grid-cols-4 lg:auto-rows-[220px]">
            {a.photos.map((p, i) => (
              <li key={`${p.caption}-${i}`} className={BENTO[i % BENTO.length]}>
                <button
                  type="button"
                  onClick={() => vm.open(i)}
                  aria-label={`Open photo ${i + 1}: ${p.caption}`}
                  className="group relative block h-full w-full overflow-hidden rounded-2xl text-left ring-1 ring-line focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
                >
                  <Cover src={p.src} alt={p.caption} className="h-full w-full" />
                  <span className="absolute top-2.5 left-3 z-[3] font-display text-xs font-bold text-white/80 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="absolute inset-x-0 bottom-0 z-[3] translate-y-full bg-gradient-to-t from-night/90 to-transparent px-3 pt-8 pb-3 text-sm text-white transition-transform duration-500 ease-current group-hover:translate-y-0 group-focus-visible:translate-y-0">
                    {p.caption}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <PhotoViewer album={a} index={vm.photoIndex} onIndex={vm.setPhotoIndex} onPrev={vm.prev} onNext={vm.next} onClose={vm.close} />
    </div>
  );
});
AlbumPage.displayName = 'AlbumPage';
