import type { ReactNode } from 'react';
import { Images } from 'lucide-react';
import { Link } from 'react-router';
import type { Album } from '../../../shared/models/types';
import { Cover } from '../../../shared/components/Cover';
import { CTAButton } from '../../../shared/components/CTAButton';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { formatDate } from '../../../shared/utils/format';
import { markCover } from '../../../shared/utils/viewTransition';

const coverOf = (a: Album) => a.coverUrl ?? a.photos.find((p) => p.src)?.src ?? null;
const photos = (n: number) => `${n} ${n === 1 ? 'photo' : 'photos'}`;

/**
 * The newest album, inside the page's Night River header: its cover in true
 * colour beside the title, the date and count, a few of its photos, and the
 * way in.
 */
export const LatestAlbum = ({ album }: { album: Album }) => {
  const peek = album.photos.filter((p) => p.src).slice(1, 4);
  return (
    <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
      <Link to={`/gallery/${album.id}`} viewTransition onClick={(e) => markCover(e, `album-${album.id}`)} className="group block lg:col-span-7" aria-label={`Open the album ${album.title}`}>
        <Cover src={coverOf(album)} title={album.title} bloom="always" priority className="aspect-[16/10] w-full rounded-[22px] ring-1 ring-white/15" imgClassName="group-hover:scale-[1.03]" />
      </Link>
      <div className="lg:col-span-5">
        <p className="text-xs font-bold tracking-[0.16em] text-gold-400 uppercase">Latest album</p>
        <h2 className="mt-3 font-display text-3xl leading-[1.05] font-extrabold text-white sm:text-[44px]">{album.title}</h2>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/75">
          <span>{formatDate(album.date)}</span>
          <span aria-hidden>·</span>
          <span>{photos(album.photos.length)}</span>
          <span aria-hidden>·</span>
          <span>{album.category}</span>
          {album.isPlaceholder && <PlaceholderBadge className="text-white/70" />}
        </p>
        {peek.length > 0 && (
          <ul className="mt-6 flex gap-2" aria-hidden>
            {peek.map((p, i) => (
              <li key={i} className="h-16 w-20 overflow-hidden rounded-lg ring-1 ring-white/15">
                <img src={p.src!} alt="" loading="lazy" className="h-full w-full object-cover" />
              </li>
            ))}
            {album.photos.length > 4 && (
              <li className="grid h-16 w-20 place-items-center rounded-lg bg-white/10 text-sm font-semibold text-white">+{album.photos.length - 4}</li>
            )}
          </ul>
        )}
        <CTAButton to={`/gallery/${album.id}`} tone="gold" className="mt-7">
          View album
        </CTAButton>
      </div>
    </div>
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
