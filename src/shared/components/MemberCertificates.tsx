import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Star } from 'lucide-react';
import type { Member } from '../models/types';
import { industryLabel, industryTag } from '../utils/format';
import { MemberLogo } from './MemberLogo';
import { PlaceholderBadge } from './PlaceholderBadge';
import { Skel, SkeletonGroup } from './Skeleton';

/** The "member since" ink stamp. */
export const SinceStamp = ({ year, className = '' }: { year: number; className?: string }) => (
  <span
    className={`grid h-[62px] w-[62px] -rotate-[7deg] place-items-center rounded-full border-[1.5px] border-cobalt-deep/80 p-[3px] text-cobalt-deep ${className}`}
    title={`Member since ${year}`}
  >
    <span className="grid h-full w-full place-items-center rounded-full border border-cobalt-deep/50 text-center leading-none">
      <span>
        <span className="block text-[7px] font-bold tracking-[0.14em]">MEMBER</span>
        <span className="mt-0.5 block font-display text-base font-extrabold">{year}</span>
        <span className="mt-0.5 block text-[7px] font-bold tracking-[0.14em]">SINCE</span>
      </span>
    </span>
  </span>
);

/** Fine engraved rings behind the certificate, like the security print on an official document. */
const GUILLOCHE =
  'bg-[radial-gradient(circle_at_50%_38%,rgba(38,69,245,0.06)_0,transparent_60%),repeating-radial-gradient(circle_at_50%_38%,transparent_0_6px,rgba(38,69,245,0.035)_6px_7px)]';

/**
 * The certificate look on its own: white paper, a double cobalt border and
 * the engraved rings, with an optional gold "Perk" ribbon in the corner.
 * Used by the directory cards and the member's profile page.
 */
export const CertificateFrame = ({
  children,
  className = '',
  innerClassName = '',
  ribbon,
  ribbonSize = 'sm',
  as: Tag = 'div',
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Text on the gold corner ribbon (e.g. "★ Perk"). */
  ribbon?: string;
  ribbonSize?: 'sm' | 'lg';
  as?: 'div' | 'section' | 'aside' | 'header';
  labelledBy?: string;
}) => (
  <Tag aria-labelledby={labelledBy} className={`relative overflow-hidden bg-white p-2 shadow-[0_18px_40px_-26px_rgba(11,22,64,0.5)] ${className}`}>
    {ribbon && (
      <span
        className={`absolute z-10 -rotate-45 bg-gold-400 text-center font-extrabold tracking-[0.14em] text-night uppercase shadow ${
          ribbonSize === 'lg' ? 'top-7 -left-12 w-48 py-1.5 text-[11px]' : 'top-5 -left-9 w-36 py-1 text-[10px]'
        }`}
        aria-hidden
      >
        {ribbon}
      </span>
    )}
    <div className="relative flex h-full flex-col border-2 border-cobalt-deep/80 p-1">
      <div className={`flex h-full flex-col border border-cobalt-deep/40 ${GUILLOCHE} ${innerClassName}`}>{children}</div>
    </div>
  </Tag>
);

/**
 * One member business as a membership certificate: the logo, name and
 * tagline, the classification, and the "member since" stamp, inside a
 * double border on engraved paper. A gold ribbon marks members who offer a perk.
 */
export const MemberCertificate = ({ member: m }: { member: Member }) => (
  <li>
    <Link
      to={`/members/${m.slug}`}
      aria-label={`${m.businessName}, ${industryLabel(m)}, Barangay ${m.barangay}, member since ${m.memberSince}`}
      className="group relative block h-full shadow-[0_18px_40px_-26px_rgba(11,22,64,0.5)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_26px_50px_-26px_rgba(11,22,64,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
    >
      <CertificateFrame ribbon={m.perk ? '★ Perk' : undefined} className="h-full shadow-none!" innerClassName="px-4 pt-5 pb-4">
          {/* The business */}
          <div className="flex flex-1 flex-col items-center pt-2 pb-4 text-center">
            <MemberLogo member={m} size={54} />
            <p className="mt-3 font-display text-[18px] leading-tight font-extrabold text-night transition-colors group-hover:text-cobalt-deep">{m.businessName}</p>
            {m.tagline && <p className="mt-1.5 line-clamp-2 text-[13px] text-slate italic">“{m.tagline}”</p>}
            {m.isPlaceholder && <PlaceholderBadge className="mt-2 text-slate" />}
          </div>

          {m.perk && (
            <p className="-mt-1 mb-3 flex items-center gap-1.5 text-[12.5px] font-semibold text-[#7a5200]">
              <Star className="h-3.5 w-3.5 shrink-0 fill-gold-400 text-gold-400" aria-hidden />
              <span className="line-clamp-1">{m.perk}</span>
            </p>
          )}

          {/* Classification and the stamp */}
          <div className="flex items-end justify-between gap-3">
            <p className="min-w-0 text-[12.5px] leading-snug">
              <span className="line-clamp-2 block font-bold text-night" title={industryLabel(m)}>
                {industryTag(m)}
              </span>
              <span className="mt-0.5 block text-slate">
                Brgy. {m.barangay} · {m.businessType}
              </span>
            </p>
            <SinceStamp year={m.memberSince} className="-mr-1 -mb-1 shrink-0 transition-transform duration-300 group-hover:-rotate-[2deg]" />
          </div>
      </CertificateFrame>
    </Link>
  </li>
);

const GRID = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-5 sm:gap-6';
/** On phones a short row you swipe through; two columns on tablets, one row of four on desktop. */
const SWIPE =
  'no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pt-1 pb-6 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 sm:overflow-visible sm:px-0 sm:pb-0 [&>li]:w-[78vw] [&>li]:max-w-[300px] [&>li]:shrink-0 [&>li]:snap-start sm:[&>li]:w-auto sm:[&>li]:max-w-none';

/**
 * The grid of certificates (the directory, a member's profile and the home
 * page). `swipe` turns it into a sideways row on phones, for short lists.
 */
export const CertificateGrid = ({ members, swipe = false }: { members: Member[]; swipe?: boolean }) => (
  <ol className={swipe ? SWIPE : GRID}>
    {members.map((m) => (
      <MemberCertificate key={m.id} member={m} />
    ))}
  </ol>
);

/** Placeholder certificates while the directory loads. */
export const CertificateSkeleton = ({ count, label }: { count: number; label: string }) => (
  <SkeletonGroup label={label}>
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-5 sm:gap-6">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="bg-white p-2">
          <div className="border-2 border-line p-5">
            <div className="flex flex-col items-center">
              <Skel circle className="h-[60px] w-[60px]" />
              <Skel className="mt-3 h-5 w-2/3" />
              <Skel className="mt-2 h-4 w-1/2" />
            </div>
            <div className="mt-8 flex items-end justify-between">
              <div className="w-1/2 space-y-2">
                <Skel className="h-4 w-full" />
                <Skel className="h-3 w-3/4" />
              </div>
              <Skel circle className="h-[62px] w-[62px]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
