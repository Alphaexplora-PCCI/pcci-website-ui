import { useState, type PointerEvent } from 'react';
import { ArrowLeft, Globe, Mail, Phone, RotateCw } from 'lucide-react';
import type { Affiliate } from '../../../shared/models/types';
import { PartnerMark } from '../../../shared/components/PartnerMark';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { Skel, SkeletonGroup } from '../../../shared/components/Skeleton';

/** A slight, fixed tilt per card so the wall looks pinned by hand (same order every visit). */
const TILTS = ['-rotate-[1.2deg]', 'rotate-[0.8deg]', '-rotate-[0.5deg]', 'rotate-[1.1deg]', '-rotate-[0.9deg]', 'rotate-[0.4deg]'];
const TAPES = ['-rotate-[3deg]', 'rotate-[2deg]', 'rotate-[4deg]', '-rotate-[2deg]'];

const websiteLabel = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/** The paper card both faces share. */
const face = 'flex flex-col bg-white px-5 pt-7 pb-5 shadow-[0_18px_36px_-22px_rgba(11,22,64,0.45)] ring-1 ring-night/10 [backface-visibility:hidden] [grid-area:1/1]';

/**
 * A partner as a business card pinned to the wall: seal, name and what the
 * partnership does on the front; what members get and how to reach the
 * partner on the back. The card turns over on hover (mouse) or with the
 * Details button (touch and keyboard).
 */
export const PartnerCard = ({ a, index }: { a: Affiliate; index: number }) => {
  const [turned, setTurned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const back = turned || hovered;
  const onMouse = (on: boolean) => (e: PointerEvent) => {
    if (e.pointerType === 'mouse') setHovered(on);
  };
  const contacts = Boolean(a.contactNumber || a.email || a.website);

  return (
    <li className={`relative [perspective:1400px] ${TILTS[index % TILTS.length]}`} onPointerEnter={onMouse(true)} onPointerLeave={onMouse(false)}>
      {/* Tape */}
      <span aria-hidden className={`absolute -top-3 left-1/2 z-10 h-6 w-20 -translate-x-1/2 bg-gold-400/55 shadow-sm ${TAPES[index % TAPES.length]}`} />

      <div className={`grid h-full transition-transform duration-500 ease-out [transform-style:preserve-3d] motion-reduce:transition-none ${back ? '[transform:rotateY(180deg)]' : ''}`}>
        {/* Front */}
        <article className={face} inert={back} aria-label={a.name}>
          <div className="flex items-start gap-3.5">
            <PartnerMark partner={a} size={54} />
            <div className="min-w-0 pt-0.5">
              <h3 className="font-display text-lg leading-tight font-bold text-night">{a.name}</h3>
              {a.isPlaceholder && <PlaceholderBadge className="mt-1 text-slate" />}
            </div>
          </div>
          <p className="mt-3 line-clamp-3 text-[14px] leading-relaxed text-slate">{a.partnershipRole}</p>

          <div className="mt-auto flex items-end justify-between gap-3 pt-5">
            <p className="min-w-0 text-[12.5px] leading-snug">
              <span className="block font-bold tracking-[0.08em] text-cobalt-deep uppercase">{a.type}</span>
              <span className="mt-0.5 block text-slate">
                {a.memberBenefits.length > 0 ? `${a.memberBenefits.length} member benefit${a.memberBenefits.length === 1 ? '' : 's'}` : 'Chamber partner'}
              </span>
            </p>
            <button
              type="button"
              onClick={() => setTurned(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cobalt-deep/25 px-3 py-1.5 text-[12.5px] font-semibold text-cobalt-deep transition-colors hover:border-cobalt-deep hover:bg-cobalt-deep hover:text-white"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden /> Details
            </button>
          </div>
        </article>

        {/* Back */}
        <article className={`${face} [transform:rotateY(180deg)]`} inert={!back} aria-label={`${a.name}: details`}>
          <p className="text-[11px] font-bold tracking-[0.14em] text-cobalt-deep uppercase">What members get</p>
          {a.memberBenefits.length > 0 ? (
            <ul className="mt-2 space-y-1.5">
              {a.memberBenefits.slice(0, 4).map((b) => (
                <li key={b} className="flex gap-2 text-[13.5px] leading-snug text-ink">
                  <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                  {b}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13.5px] text-slate">Benefits for members will be posted by the Secretariat.</p>
          )}

          {contacts && (
            <div className="mt-4 flex flex-col gap-1 border-t border-night/10 pt-3 text-[13px]">
              {a.contactNumber && (
                <a href={`tel:${a.contactNumber}`} className="inline-flex items-center gap-1.5 font-semibold text-royal-600 hover:text-navy-900">
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden /> {a.contactNumber}
                </a>
              )}
              {a.email && (
                <a href={`mailto:${a.email}`} className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-royal-600 hover:text-navy-900">
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden /> <span className="truncate">{a.email}</span>
                </a>
              )}
              {a.website && (
                <a href={a.website} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-royal-600 hover:text-navy-900">
                  <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden /> <span className="truncate">{websiteLabel(a.website)}</span>
                </a>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setTurned(false);
              setHovered(false);
            }}
            className="mt-auto inline-flex items-center gap-1.5 self-start pt-4 text-[12.5px] font-semibold text-cobalt-deep hover:text-night"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back
          </button>
        </article>
      </div>
    </li>
  );
};

/** The wall of partner cards. */
export const PartnerWall = ({ partners }: { partners: Affiliate[] }) => (
  <ol className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-x-7 gap-y-10 pt-4">
    {partners.map((a, i) => (
      <PartnerCard key={a.id} a={a} index={i} />
    ))}
  </ol>
);

/** Blank cards while partners load. */
export const PartnerWallSkeleton = ({ count, label }: { count: number; label: string }) => (
  <SkeletonGroup label={label}>
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-x-7 gap-y-10 pt-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="bg-white px-5 pt-7 pb-5 ring-1 ring-night/10">
          <div className="flex gap-3.5">
            <Skel circle className="h-[54px] w-[54px] shrink-0" />
            <Skel className="mt-1 h-5 w-2/3" />
          </div>
          <Skel className="mt-4 h-4 w-full" />
          <Skel className="mt-2 h-4 w-5/6" />
          <div className="mt-8 flex items-end justify-between">
            <Skel className="h-4 w-1/3" />
            <Skel className="h-7 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
