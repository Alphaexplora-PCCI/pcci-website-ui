import type { ChamberEvent } from '../../../shared/models/types';

export type StageTone = 'success' | 'warning' | 'danger' | 'primary' | 'neutral';

/** Who can see an event, in words. */
export const audienceLabel = (e: Pick<ChamberEvent, 'visibility'>) => (e.visibility === 'members' ? 'Members only' : 'Public');

export type StageFields = Pick<ChamberEvent, 'archived' | 'isDraft' | 'cancelled' | 'status' | 'salesPaused' | 'visibility'>;

/** Where the event is in its life: Draft → Published (or paused) → Completed, or Cancelled; Archived on top. */
export const eventStage = (e: StageFields): { label: string; tone: StageTone } => {
  if (e.archived) return { label: 'Archived', tone: 'neutral' };
  if (e.isDraft) return { label: 'Draft', tone: 'warning' };
  if (e.cancelled) return { label: 'Cancelled', tone: 'danger' };
  if (e.status === 'past') return { label: 'Completed', tone: 'neutral' };
  if (e.salesPaused && e.visibility === 'public') return { label: 'Registration paused', tone: 'warning' };
  return { label: 'Published', tone: 'success' };
};
