import { useRef, type ReactNode } from 'react';
import { ArrowDown, Images } from 'lucide-react';
import { Link } from 'react-router';
import type { Album } from '../../../shared/models/types';
import { Cover } from '../../../shared/components/Cover';
import { Gear } from '../../../shared/components/Gear';
import { CurrentLine } from '../../../shared/components/CurrentLine';
import { RiverWave } from '../../../shared/components/RiverWave';
import { Skel } from '../../../shared/components/Skeleton';
import { useAutoScroll } from '../../../shared/hooks/useAutoScroll';
import type { FilmFrame } from '../viewModels/useGalleryViewModel';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { formatDate } from '../../../shared/utils/format';
import { markCover } from '../../../shared/utils/viewTransition';

const coverOf = (a: Album) => a.coverUrl ?? a.photos.find((p) => p.src)?.src ?? null;
const photos = (n: number) => `${n} ${n === 1 ? 'photo' : 'photos'}`;

/** Frame widths in turn, so the strip reads like a contact sheet, not a row of equal tiles. */
const FRAME_W = ['w-[260px] sm:w-[320px]', 'w-[170px] sm:w-[210px]', 'w-[220px] sm:w-[270px]'];

interface FilmstripHeroProps {
  frames: FilmFrame[];
  albums: number;
  photos: number;
  latestDate: string | null;
  loading: boolean;
  error?: string | null;
}

/**
 * The gallery's header: the title and the gallery in numbers, then a
 * filmstrip of photos from the newest albums that runs on its own. It pauses
 * under the mouse, can be dragged or swiped, and each photo opens its album.
 */
export const FilmstripHero = ({ frames, albums, photos, latestDate, loading, error }: FilmstripHeroProps) => {
  const container = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLUListElement>(null);
  // Starts once the photos are on screen (the row isn't there while loading).
  const copies = useAutoScroll({ container, track, set: first }, 40, !loading && frames.length > 0);
  return (
    <header className="relative overflow-hidden bg-night text-white">
      <Gear size={520} className="pointer-events-none absolute -top-32 -right-40 text-white/[0.04]" turns={90} />
      <nav aria-label="Breadcrumb" className="sr-only">
        <Link to="/">Home</Link> <Link to="/about">About</Link> <span aria-current="page">Media gallery</span>
      </nav>
      <div className="container-page relative pt-32 pb-10 sm:pt-40 sm:pb-12">
        <p className="text-xs font-bold tracking-[0.16em] text-gold-400 uppercase">Media gallery</p>
        <h1 className="mt-3 max-w-3xl font-display text-[42px] leading-[0.98] font-extrabold sm:text-6xl lg:text-7xl">Photos from chamber events</h1>
        <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-base text-white/75 sm:text-lg">
          {loading ? (
            <Skel className="h-5 w-64 opacity-20" />
          ) : error ? (
            <span>{error} Please refresh the page in a moment.</span>
          ) : (
            <>
              <span>
                <strong className="font-display text-white">{albums}</strong> {albums === 1 ? 'album' : 'albums'}
              </span>
              <span aria-hidden>·</span>
              <span>
                <strong className="font-display text-white">{photos}</strong> {photos === 1 ? 'photo' : 'photos'}
              </span>
              {latestDate && (
                <>
                  <span aria-hidden>·</span>
                  <span>latest {formatDate(latestDate, { month: 'short', year: 'numeric' })}</span>
                </>
              )}
            </>
          )}
        </p>
        <a href="#albums" className="link-arrow mt-6 text-sm text-white hover:text-gold-400">
          Browse the albums <ArrowDown className="h-4 w-4" aria-hidden />
        </a>
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-hidden px-5 pb-4" aria-hidden>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skel key={i} className={`h-[180px] shrink-0 rounded-2xl! opacity-15 sm:h-[220px] ${FRAME_W[i % 3]}`} />
          ))}
        </div>
      ) : (
        frames.length > 0 && (
          <div
            ref={container}
            role="region"
            aria-label="Photos from the newest albums"
            className="cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
          >
            <div ref={track} className="flex w-max pb-4 will-change-transform">
              {Array.from({ length: copies }, (_, c) => (
                <ul key={c} ref={c === 0 ? first : undefined} aria-hidden={c > 0 ? true : undefined} className="flex shrink-0">
                  {frames.map((f, i) => (
                    <li key={`${f.albumId}-${i}`} className={`mr-4 shrink-0 ${FRAME_W[i % 3]}`}>
                      <Link to={`/gallery/${f.albumId}`} draggable={false} tabIndex={c > 0 ? -1 : undefined} className="group block focus-visible:outline-none" aria-label={`${f.caption}, from ${f.album}`}>
                        <span className="block h-[180px] overflow-hidden rounded-2xl ring-1 ring-white/15 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-gold-400 sm:h-[220px]">
                          <img src={f.src} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover transition-transform duration-700 ease-current group-hover:scale-[1.05]" />
                        </span>
                        <span className="mt-2.5 block truncate text-[13px] font-semibold text-white/85 transition-colors group-hover:text-gold-400">{f.album}</span>
                        <span className="block truncate text-xs text-white/50">{f.category}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        )
      )}

      <CurrentLine shapes={['river', 'flat']} className="relative h-10 sm:h-14" strokeWidth={2.5} />
      <RiverWave fill="var(--color-surface)" className="-mb-px" />
    </header>
  );
};

/** An album on a shelf: a wide photo (lightly tinted, true colour on hover), its title and when. */
export const AlbumCard = ({ a, isNew }: { a: Album; isNew?: boolean }) => (
  <Link
    to={`/gallery/${a.id}`}
    viewTransition
    onClick={(e) => markCover(e, `album-${a.id}`)}
    className="group block w-[78vw] shrink-0 sm:w-[300px] lg:w-[320px] focus-visible:outline-none"
  >
    <div className="relative overflow-hidden rounded-2xl ring-1 ring-line group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-cobalt">
      <Cover src={coverOf(a)} title={a.title} className="aspect-video w-full" />
      <span className="absolute top-2.5 left-2.5 z-[3] flex gap-1.5 text-[11px] font-semibold">
        {isNew && <span className="rounded-full bg-gold-400 px-2 py-0.5 text-night">New</span>}
        <span className="rounded-full bg-white/90 px-2 py-0.5 text-night">{a.category}</span>
      </span>
      <span className="absolute right-2.5 bottom-2.5 z-[3] inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-night">
        <Images className="h-3 w-3" aria-hidden /> {a.photos.length}
      </span>
      <span aria-hidden className="absolute inset-x-0 bottom-0 z-[4] h-[3px] origin-left scale-x-0 bg-cobalt transition-transform duration-[600ms] ease-current group-hover:scale-x-100" />
    </div>
    <p className="mt-3 font-display text-lg leading-tight font-bold text-night transition-colors group-hover:text-cobalt-deep">{a.title}</p>
    <p className="mt-0.5 text-[13px] text-slate">
      {formatDate(a.date)} · {photos(a.photos.length)}
      {a.isPlaceholder && <PlaceholderBadge className="ml-2 text-slate" />}
    </p>
  </Link>
);

/** A shelf heading: a small label, the title, and "See all". */
export const ShelfHead = ({ eyebrow, title, count, action }: { eyebrow: string; title: string; count?: number; action?: ReactNode }) => (
  <div className="mb-5 flex items-end justify-between gap-4">
    <div>
      <p className="text-xs font-bold tracking-[0.16em] text-slate uppercase">{eyebrow}</p>
      <h2 className="mt-1 font-display text-3xl leading-tight font-extrabold text-night sm:text-4xl">
        {title}
        {count !== undefined && <span className="ml-2 align-middle text-base font-semibold text-slate">{count}</span>}
      </h2>
    </div>
    {action}
  </div>
);

/** Every middle-column poster drops, so the wall reads as a wall, not a template. */
const DROP = 'lg:[&:nth-child(3n+2)]:translate-y-16';

/** An album as a poster on the wall: title over the photo, a gold rule that draws in. */
export const AlbumPoster = ({ a }: { a: Album }) => (
  <li className={DROP}>
    <Link
      to={`/gallery/${a.id}`}
      viewTransition
      onClick={(e) => markCover(e, `album-${a.id}`)}
      className="group relative block overflow-hidden rounded-[22px] transition-transform duration-500 ease-current hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
    >
      <Cover src={coverOf(a)} title={a.title} className="aspect-[4/5] w-full" scrim="bottom" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 z-[4] h-[3px] origin-left scale-x-0 bg-gold-400 transition-transform duration-[600ms] ease-current group-hover:scale-x-100 group-focus-visible:scale-x-100" />
      <div className="absolute inset-x-0 bottom-0 z-[3] p-5 text-white sm:p-6">
        <p className="text-xs font-bold tracking-[0.16em] text-gold-100 uppercase">
          {photos(a.photos.length)} · {a.category}
        </p>
        <p className="mt-2 font-display text-[clamp(1.6rem,2.4vw,2.15rem)] leading-[0.98] font-extrabold text-balance">{a.title}</p>
        <p className="mt-2 flex items-center gap-2 text-[13px] text-white/75">
          {formatDate(a.date)}
          {a.isPlaceholder && <PlaceholderBadge className="text-white/75" />}
        </p>
      </div>
    </Link>
  </li>
);
