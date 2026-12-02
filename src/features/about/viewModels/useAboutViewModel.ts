import { useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import {
  fetchCommittees,
  fetchMilestones,
  fetchOfficers,
  fetchOrgStatement,
  fetchPillars,
  fetchSealParts,
  fetchSupporters,
  getSiteConfig,
} from '../../../shared/models/apiService';
import type { Committee, Milestone, Officer, OrgStatement, Pillar, SealPart, Supporter } from '../../../shared/models/types';

const EMPTY_STATEMENT: OrgStatement = { mission: '', vision: '', history: [], nationalAffiliation: '', isDraft: false };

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
    activePart,
    setActivePart,
  };
};

export type AboutViewModel = ReturnType<typeof useAboutViewModel>;
