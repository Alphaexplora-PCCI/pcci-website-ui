import { useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import { fetchAffiliatesPage, fetchMemberBySlug, fetchMemberFacets, fetchMembersPage, fetchRelatedMembers, fetchUpcomingEvents } from '../../../shared/models/apiService';
import type { Affiliate, ChamberEvent, Industry, Member } from '../../../shared/models/types';
import { API_BASE_URL } from '../../../shared/models/http';
import { SECTORS, sectorOf, type Sector } from '../../../shared/models/content/industries';

export type IndustryFilter = Industry | 'All';
export type TypeFilter = 'All' | 'B2B' | 'B2C';
export type SectorFilter = Sector | 'All';

const NO_FACETS = { total: 0, hasSamples: false, industries: [] as { value: string; count: number }[], barangays: [] as { value: string; count: number }[] };

/**
 * ViewModel for the Members directory. The main filter is the sector
 * (Agriculture, Industry, Services); a specific industry, barangay and B2B/B2C
 * sit under "More filters". Search and filters run in the API;
 * results arrive a batch at a time as the visitor scrolls. Typing waits for
 * a short pause, so a search is one request, not one per letter.
 */
export const useMembersViewModel = () => {
  const [query, setQuery] = useState('');
  const [sector, setSectorState] = useState<SectorFilter>('All');
  const [industry, setIndustry] = useState<IndustryFilter>('All');
  const [moreOpen, setMoreOpen] = useState(false);
  const [barangay, setBarangay] = useState('All');
  const [businessType, setBusinessType] = useState<TypeFilter>('All');
  const q = useDebouncedValue(query.trim(), 300);

  const { data: facets, isLoading: facetsLoading, error: facetsError } = useAsyncResource(() => fetchMemberFacets(), NO_FACETS);
  // Counts are unknown while loading or when they could not be loaded (shown as a placeholder, never as 0).
  const noCounts = facetsLoading || Boolean(facetsError);

  /** The industries (with listings) in the chosen sector; a sector with none matches nothing. */
  const sectorIndustries = sector === 'All' ? facets.industries : facets.industries.filter((f) => sectorOf(f.value) === sector);
  const sectorKey = sector === 'All' ? '' : sectorIndustries.map((f) => f.value).join('|');
  /** A new sector starts with all of its industries. */
  const setSector = (s: SectorFilter) => {
    setSectorState(s);
    setIndustry('All');
  };

  const list = useInfiniteList<Member>(
    (cursor, signal) =>
      fetchMembersPage(
        {
          q: q || undefined,
          industry: industry === 'All' ? undefined : industry,
          industries: industry === 'All' && sector !== 'All' ? (sectorIndustries.length ? sectorIndustries.map((f) => f.value) : ['(none)']) : undefined,
          barangay: barangay === 'All' ? undefined : barangay,
          businessType: businessType === 'All' ? undefined : businessType,
        },
        cursor,
        signal,
      ),
    [q, industry, barangay, businessType, sectorKey],
    { errorMessage: 'Could not load the directory.' },
  );

  /** Filters under "More filters" that are set (shown on the button). */
  const moreFilters = [industry !== 'All', barangay !== 'All', businessType !== 'All'].filter(Boolean).length;
  const activeFilters = moreFilters + [sector !== 'All', query.trim() !== ''].filter(Boolean).length;

  const clear = () => {
    setQuery('');
    setSectorState('All');
    setIndustry('All');
    setBarangay('All');
    setBusinessType('All');
  };

  return {
    total: facets.total,
    results: list.items,
    resultCount: list.total ?? list.items.length,
    /** Sector buttons: All, Agriculture, Industry, Services, each with its number of listings (null while unknown). */
    sectors: [
      { value: 'All' as SectorFilter, count: noCounts ? null : facets.total },
      ...SECTORS.map((s) => ({ value: s as SectorFilter, count: noCounts ? null : facets.industries.filter((f) => sectorOf(f.value) === s).reduce((n, f) => n + f.count, 0) })),
    ].filter((s) => s.value === 'All' || s.value === sector || s.count !== 0), // a sector with no members yet is left out
    sector,
    setSector,
    /** Industries to pick from under "More filters" (those of the chosen sector). */
    industries: ['All', ...sectorIndustries.map((f) => f.value)] as IndustryFilter[],
    moreOpen,
    toggleMore: () => setMoreOpen((o) => !o),
    moreFilters,
    /** Headline numbers for the stats strip (null while loading). */
    stats: noCounts ? null : { members: facets.total, industries: facets.industries.length, barangays: facets.barangays.length },
    barangays: ['All', ...facets.barangays.map((f) => f.value)],
    query,
    setQuery,
    industry,
    setIndustry,
    barangay,
    setBarangay,
    businessType,
    setBusinessType,
    activeFilters,
    clear,
    isLoading: list.isLoading,
    error: list.error,
    isPlaceholder: facets.hasSamples,
    more: list,
  };
};

/**
 * The rest of the directory page: partner institutions (the strip under the
 * hero, and their count) and the chamber's next event (the banner).
 */
export const useDirectoryExtrasViewModel = () => {
  const { data: partners, isLoading: partnersLoading } = useAsyncResource<{ items: Affiliate[]; total: number }>(
    async (signal) => {
      const page = await fetchAffiliatesPage(null, null, signal);
      return { items: page.items, total: page.total ?? page.items.length };
    },
    { items: [], total: 0 },
  );
  const { data: upcoming } = useAsyncResource<ChamberEvent[]>((signal) => fetchUpcomingEvents(1, signal), []);
  return { partners: partners.items.slice(0, 6), partnerCount: partnersLoading ? null : partners.total, nextEvent: upcoming[0] ?? null };
};

/**
 * ViewModel for a single member profile page. The profile loads straight
 * away; related members only once that block scrolls into view.
 */
export const useMemberProfileViewModel = (slug: string, relatedInView = false) => {
  const { data: member, isLoading } = useAsyncResource<Member | null>((signal) => fetchMemberBySlug(slug, signal), null, 'Could not load profile.', [slug]);
  const { data: related } = useAsyncResource<Member[]>(
    (signal) => (member ? fetchRelatedMembers(member.industry, member.slug, signal) : Promise.resolve([])),
    [],
    'Could not load related members.',
    [member?.slug],
    { enabled: relatedInView && Boolean(member) },
  );
  return { member, related, isLoading, notFound: !isLoading && !member };
};

/** Where the API serves a member's card picture (the API's own address, without /api/v1). */
const cardImageUrl = (slug: string) => `${API_BASE_URL.replace(/\/api\/v\d+$/, '')}/og/members/${encodeURIComponent(slug)}.png?v=${CARD_VERSION}`;
/** Same as the API's CARD_VERSION (src/share/share.service.ts); raise both when the card's design changes. */
const CARD_VERSION = 2;

export type ShareTarget = 'messenger' | 'facebook' | 'whatsapp' | 'viber' | 'x' | 'email';

/**
 * ViewModel for sharing a member's profile. The link is the profile's own
 * address; apps that preview links (Messenger, Facebook, Viber, WhatsApp, X)
 * show the member's certificate card with it (see the API's share module and
 * vercel.json). The Share button opens the device's own share sheet.
 */
export const useShareMemberViewModel = (member: Pick<Member, 'slug' | 'businessName'> | null) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const url = member && typeof window !== 'undefined' ? `${window.location.origin}/members/${member.slug}` : '';
  const text = member ? `${member.businessName}, a member of PCCI New Marikina` : '';
  const image = member ? cardImageUrl(member.slug) : '';
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  /** Phones and tablets (the app links below open apps, not web pages). */
  const touch = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  /**
   * What the Share button does: the device's own share sheet (Messenger,
   * Viber, WhatsApp, SMS…) where the browser has one, otherwise our share
   * box. Closing the sheet does nothing; if the sheet can't open, the box does.
   */
  const share = async () => {
    if (!canNativeShare) {
      setOpen(true);
      return;
    }
    try {
      await navigator.share({ title: text, text, url });
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) setOpen(true);
    }
  };

  const links: Record<ShareTarget, string> = {
    messenger: `fb-messenger://share/?link=${encodeURIComponent(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
    viber: `viber://forward?text=${encodeURIComponent(`${text} ${url}`)}`,
    x: `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    email: `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(`${text}\n${url}`)}`,
  };

  /** Save the card picture (for Instagram stories, printing, or sending as a photo). */
  const downloadCard = async () => {
    if (!member) return;
    setBusy(true);
    try {
      const blob = await (await fetch(image)).blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${member.slug}-pcci-member-card.png`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
      window.open(image, '_blank', 'noopener');
    } finally {
      setBusy(false);
    }
  };

  return { open, setOpen, url, image, copied, copyLink, share, touch, links, downloadCard, busy };
};
