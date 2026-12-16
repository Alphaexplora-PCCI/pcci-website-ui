import { Link } from 'react-router';
import { Star } from 'lucide-react';
import type { Member } from '../../../shared/models/types';
import { industryLabel, industryTag } from '../../../shared/utils/format';
import { MemberLogo } from '../../../shared/components/MemberLogo';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { Seal } from '../../../shared/components/Seal';
import { Skel, SkeletonGroup } from '../../../shared/components/Skeleton';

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
 * One member business as a membership certificate: the chamber's header and
 * the entry number, the logo, name and tagline, the classification, and the
 * "member since" stamp. A gold ribbon marks members who offer a perk.
 */
export const MemberCertificate = ({ member: m, no }: { member: Member; no: number }) => (
  <li>
    <Link
      to={`/members/${m.slug}`}
      aria-label={`${m.businessName}, ${industryLabel(m)}, Barangay ${m.barangay}, member since ${m.memberSince}`}
      className="group relative block h-full overflow-hidden bg-white p-2 shadow-[0_18px_40px_-26px_rgba(11,22,64,0.5)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_26px_50px_-26px_rgba(11,22,64,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
    >
      {m.perk && (
        <span className="absolute top-5 -left-9 z-10 w-36 -rotate-45 bg-gold-400 py-1 text-center text-[10px] font-extrabold tracking-[0.14em] text-night uppercase shadow" aria-hidden>
          ★ Perk
        </span>
      )}
      <div className="relative flex h-full flex-col border-2 border-cobalt-deep/80 p-1">
        <div className={`flex h-full flex-col border border-cobalt-deep/40 px-5 pt-4 pb-5 ${GUILLOCHE}`}>
          {/* Header: the chamber, and the entry number */}
          <div className="flex items-center justify-between gap-2 border-b border-cobalt-deep/25 pb-3">
            <span className="flex items-center gap-2">
              <Seal size={22} />
              <span className="text-[9.5px] leading-tight font-bold tracking-[0.16em] text-cobalt-deep uppercase">
                PCCI New Marikina
                <span className="block font-semibold text-slate">Member business</span>
              </span>
            </span>
            <span className="text-right text-[9.5px] leading-tight font-bold tracking-[0.16em] text-slate uppercase">
              No.
              <span className="block font-display text-[15px] tracking-normal text-night tabular-nums">{String(no).padStart(3, '0')}</span>
            </span>
          </div>

          {/* The business */}
          <div className="flex flex-1 flex-col items-center pt-5 text-center">
            <MemberLogo member={m} size={60} className="rounded-full" />
            <p className="mt-3 font-display text-[20px] leading-tight font-extrabold text-night transition-colors group-hover:text-cobalt-deep">{m.businessName}</p>
            {m.tagline && <p className="mt-1.5 line-clamp-2 text-[13px] text-slate italic">“{m.tagline}”</p>}
            {m.isPlaceholder && <PlaceholderBadge className="mt-2 text-slate" />}
            <span className="my-4 flex w-full items-center gap-2 text-cobalt-deep/50" aria-hidden>
              <span className="h-px flex-1 bg-current" />◆<span className="h-px flex-1 bg-current" />
            </span>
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
              <span className="block truncate font-bold text-night" title={industryLabel(m)}>
                {industryTag(m)}
              </span>
              <span className="block truncate text-slate">
                Brgy. {m.barangay} · {m.businessType}
              </span>
            </p>
            <SinceStamp year={m.memberSince} className="-mr-2 -mb-2 shrink-0 scale-110 transition-transform duration-300 group-hover:-rotate-[2deg]" />
          </div>
        </div>
      </div>
    </Link>
  </li>
);

/** The grid of certificates. */
export const CertificateGrid = ({ members }: { members: Member[] }) => (
  <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
    {members.map((m, i) => (
      <MemberCertificate key={m.id} member={m} no={i + 1} />
    ))}
  </ol>
);

/** Placeholder certificates while the directory loads. */
export const CertificateSkeleton = ({ count, label }: { count: number; label: string }) => (
  <SkeletonGroup label={label}>
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="bg-white p-2">
          <div className="border-2 border-line p-5">
            <div className="flex justify-between border-b border-line pb-3">
              <Skel className="h-6 w-28" />
              <Skel className="h-6 w-8" />
            </div>
            <div className="flex flex-col items-center pt-5">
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
