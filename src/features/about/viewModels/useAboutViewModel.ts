import { useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import {
  fetchAlbums,
  fetchCommittees,
  fetchMilestones,
  fetchOfficers,
  fetchOrgStatement,
  fetchPillars,
  fetchSealParts,
  fetchSupporters,
  getSiteConfig,
} from '../../../shared/models/apiService';
import type { Album, Committee, Milestone, Officer, OrgStatement, Pillar, SealPart, Supporter } from '../../../shared/models/types';

const EMPTY_STATEMENT: OrgStatement = { mission: '', vision: '', history: [], nationalAffiliation: '', photo: null, isDraft: false };

/** ViewModel for the About page. */
export const useAboutViewModel = () => {
  const siteConfig = getSiteConfig();
  const statement = useAsyncResource<OrgStatement>(fetchOrgStatement, EMPTY_STATEMENT);
  const pillars = useAsyncResource<Pillar[]>(fetchPillars, []);
  const sealParts = useAsyncResource<SealPart[]>(fetchSealParts, []);
  const milestones = useAsyncResource<Milestone[]>(fetchMilestones, []);
  const officers = useAsyncResource<Officer[]>(fetchOfficers, []);
  const committees = useAsyncResource<Committee[]>(fetchCommittees, []);
  const supporters = useAsyncResource<Supporter[]>(fetchSupporters, []);
  const albums = useAsyncResource<Album[]>(fetchAlbums, []);

  // The Business Leadership Night thank-you poster that lists these partners.
  const supportersPoster = useMemo(() => {
    const photo = albums.data.find((a) => a.id === 'al-leadership-night')?.photos.find((p) => p.src);
    return photo?.src ? { src: photo.src, caption: 'Business Leadership Night — thank you to our partners' } : null;
  }, [albums.data]);

  // Which part of the seal is highlighted; -1 shows the full seal.
  const [rawActivePart, setActivePart] = useState(-1);
  const activePart = rawActivePart < 0 ? -1 : Math.min(rawActivePart, sealParts.data.length - 1);

  const officerGroups = useMemo(
    () => ({
      officers: officers.data.filter((o) => o.group === 'Officers'),
      directors: officers.data.filter((o) => o.group === 'Board of Directors'),
    }),
    [officers.data],
  );

  return {
    siteConfig,
    statement: statement.data,
    pillars: pillars.data,
    sealParts: sealParts.data,
    milestones: milestones.data,
    officerGroups,
    officersArePlaceholder: officers.data.some((o) => o.isPlaceholder),
    committees: committees.data,
    committeesArePlaceholder: committees.data.some((c) => c.isPlaceholder),
    supporters: supporters.data,
    supportersPoster,
    activePart,
    setActivePart,
  };
};

export type AboutViewModel = ReturnType<typeof useAboutViewModel>;
