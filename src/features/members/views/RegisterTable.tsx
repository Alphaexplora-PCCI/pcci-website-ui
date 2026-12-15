import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Member } from '../../../shared/models/types';
import { industryLabel, industryTag } from '../../../shared/utils/format';
import { MemberLogo } from '../../../shared/components/MemberLogo';
import { PlaceholderBadge } from '../../../shared/components/PlaceholderBadge';
import { Skel, SkeletonGroup } from '../../../shared/components/Skeleton';

/** No. · Business · Classification · Member since · arrow (desktop). */
const COLS = 'lg:grid-cols-[4.5rem_minmax(0,1fr)_15rem_6.5rem_2.5rem]';

/** Column heads over the register (desktop only). */
export const RegisterHead = () => (
  <div aria-hidden className={`hidden gap-x-6 px-3 pt-4 pb-3 text-[11px] font-bold tracking-[0.14em] text-slate uppercase lg:grid ${COLS}`}>
    <span>No.</span>
    <span>Member business</span>
    <span>Classification</span>
    <span className="text-center">Since</span>
    <span />
  </div>
);

/** The "member since" ink stamp. */
const SinceStamp = ({ year, className = '' }: { year: number; className?: string }) => (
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

/** One member business as an entry in the register. */
export const RegisterEntry = ({ member: m, no }: { member: Member; no: number }) => (
  <li className="border-b border-night/15">
    <Link
      to={`/members/${m.slug}`}
      className={`group grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4 gap-y-3 px-1 py-6 transition-colors hover:bg-white focus-visible:bg-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cobalt sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:px-3 lg:items-center lg:gap-x-6 ${COLS}`}
    >
      <span className="pt-1 font-display text-lg font-bold text-slate tabular-nums transition-colors group-hover:text-cobalt-deep lg:pt-0 lg:text-xl">
        <span className="sr-only">Entry </span>
        {String(no).padStart(3, '0')}
      </span>
      <div className="flex min-w-0 items-start gap-3.5 lg:items-center">
        <MemberLogo member={m} size={44} />
        <div className="min-w-0">
          <p className="font-display text-xl leading-tight font-bold text-night">
            {m.businessName}
            {m.isPlaceholder && <PlaceholderBadge className="ml-2 align-middle text-slate" />}
          </p>
          {m.tagline && <p className="mt-1 line-clamp-1 text-sm text-slate">{m.tagline}</p>}
          {m.perk && <p className="mt-1 line-clamp-1 text-[13px] font-semibold text-green-700">Member perk: {m.perk}</p>}
        </div>
      </div>
      <div className="col-start-2 min-w-0 text-sm lg:col-start-auto">
        <p className="truncate font-semibold text-ink" title={industryLabel(m)}>
          {industryTag(m)}
        </p>
        <p className="truncate text-slate">
          Brgy. {m.barangay} · {m.businessType}
        </p>
        <p className="mt-1 text-xs font-semibold text-cobalt-deep sm:hidden">Member since {m.memberSince}</p>
      </div>
      <SinceStamp year={m.memberSince} className="hidden sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:grid sm:self-center lg:col-start-auto lg:row-span-1 lg:row-start-auto lg:mx-auto" />
      <span className="hidden h-10 w-10 place-items-center rounded-full border border-night/15 text-night transition-all group-hover:translate-x-0.5 group-hover:border-transparent group-hover:bg-gold-400 lg:grid">
        <ArrowRight className="h-4 w-4" aria-hidden />
      </span>
    </Link>
  </li>
);

/** Placeholder entries while the register loads. */
export const RegisterSkeleton = ({ count, label }: { count: number; label: string }) => (
  <SkeletonGroup label={label}>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className={`grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-x-4 border-b border-night/15 px-1 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:px-3 lg:gap-x-6 ${COLS}`}>
        <Skel className="h-5 w-9" />
        <div className="flex items-center gap-3.5">
          <Skel className="h-11 w-11 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skel className="h-5 w-2/3" />
            <Skel className="h-4 w-1/2" />
          </div>
        </div>
        <div className="hidden space-y-2 lg:block">
          <Skel className="h-4 w-3/4" />
          <Skel className="h-4 w-1/2" />
        </div>
        <Skel circle className="hidden h-[62px] w-[62px] sm:block lg:mx-auto" />
        <span className="hidden lg:block" />
      </div>
    ))}
  </SkeletonGroup>
);
