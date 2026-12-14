import { useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useInfiniteList } from '../../../shared/hooks/useInfiniteList';
import {
  findAlbum,
  fetchCommittees,
  fetchMilestones,
  fetchOfficersPage,
  fetchOrgStatement,
  fetchPillars,
  fetchSealParts,
  fetchSupporters,
  getSiteConfig,
} from '../../../shared/models/apiService';
import type { Committee, Milestone, Officer, OrgStatement, Pillar, SealPart, Supporter } from '../../../shared/models/types';

const EMPTY_STATEMENT: OrgStatement = { mission: '', vision: '', history: [], nationalAffiliation: '', photo: null, isDraft: false };

/** ViewModel for the About page's fixed text (no API calls). */
export const useAboutViewModel = () => {
  const siteConfig = getSiteConfig();
  const statement = useAsyncResource<OrgStatement>(fetchOrgStatement, EMPTY_STATEMENT);
  const pillars = useAsyncResource<Pillar[]>(fetchPillars, []);
  const sealParts = useAsyncResource<SealPart[]>(fetchSealParts, []);
  const milestones = useAsyncResource<Milestone[]>(fetchMilestones, []);
  const committees = useAsyncResource<Committee[]>(fetchCommittees, []);
  const supporters = useAsyncResource<Supporter[]>(fetchSupporters, []);

  // Which part of the seal is highlighted; -1 shows the full seal.
  const [rawActivePart, setActivePart] = useState(-1);
  const activePart = rawActivePart < 0 ? -1 : Math.min(rawActivePart, sealParts.data.length - 1);

  return {
    siteConfig,
    statement: statement.data,
    pillars: pillars.data,
    sealParts: sealParts.data,
    milestones: milestones.data,
    committees: committees.data,
    committeesArePlaceholder: committees.data.some((c) => c.isPlaceholder),
    supporters: supporters.data,
    activePart,
    setActivePart,
  };
};

export type AboutViewModel = ReturnType<typeof useAboutViewModel>;

/** A seat still waiting for a name (sample data, or the Secretariat left the name empty). */
export const seatIsPending = (o: Officer) => {
  const name = o.name.trim().toLowerCase();
  return !name || name === 'to be announced' || name === 'tba';
};

/**
 * Board & officers: loaded from the API only when the section scrolls into
 * view (`inView`), not when the About page opens. Each group loads 10 at a
 * time; the next 10 come as the visitor scrolls.
 */
export const useLeadershipViewModel = (inView: boolean) => {
  const officers = useInfiniteList<Officer>((cursor, signal) => fetchOfficersPage('Officers', cursor, signal), [], {
    enabled: inView,
    errorMessage: 'Could not load the officers.',
  });
  const directors = useInfiniteList<Officer>((cursor, signal) => fetchOfficersPage('Board of Directors', cursor, signal), [], {
    enabled: inView,
    errorMessage: 'Could not load the board of directors.',
  });
  return {
    officers,
    directors,
    isPlaceholder: [...officers.items, ...directors.items].some(seatIsPending),
  };
};

/** The Business Leadership Night thank-you poster that lists the partners, fetched only when that section is near. */
export const useSupportersPosterViewModel = (inView: boolean) => {
  const album = useAsyncResource((signal) => findAlbum('Leadership Night', signal), null, 'Could not load the poster.', [], { enabled: inView });
  const photo = album.data?.photos.find((p) => p.src);
  return { poster: photo?.src ? { src: photo.src, caption: 'Business Leadership Night: thank you to our partners' } : null };
};
