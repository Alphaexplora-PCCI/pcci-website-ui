import { useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchMilestones, fetchOfficers, fetchPillars, fetchSealParts, getSiteConfig } from '../../../shared/models/apiService';
import type { Milestone, Officer, Pillar, SealPart } from '../../../shared/models/types';

/** ViewModel for the About page. */
export const useAboutViewModel = () => {
  const siteConfig = getSiteConfig();
  const sealParts = useAsyncResource<SealPart[]>(fetchSealParts, []);
  const milestones = useAsyncResource<Milestone[]>(fetchMilestones, []);
  const officers = useAsyncResource<Officer[]>(fetchOfficers, []);
  const pillars = useAsyncResource<Pillar[]>(fetchPillars, []);

  // Which part of the seal is highlighted; -1 shows the full seal.
  const [rawActivePart, setActivePart] = useState(-1);
  const activePart = rawActivePart < 0 ? -1 : Math.min(rawActivePart, sealParts.data.length - 1);

  return {
    siteConfig,
    sealParts: sealParts.data,
    milestones: milestones.data,
    officers: officers.data,
    pillars: pillars.data,
    activePart,
    setActivePart,
    officersArePlaceholder: officers.data.every((o) => o.isPlaceholder),
    isLoading: sealParts.isLoading || milestones.isLoading,
  };
};

export type AboutViewModel = ReturnType<typeof useAboutViewModel>;
