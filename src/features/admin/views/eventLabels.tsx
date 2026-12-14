import type { ChamberEvent } from '../../../shared/models/types';
import { audienceLabel, eventStage, type StageFields } from '../viewModels/eventStage';
import { Badge } from './adminUi';

export const AudienceBadge = ({ event }: { event: Pick<ChamberEvent, 'visibility'> }) => (
  <Badge tone={event.visibility === 'members' ? 'primary' : 'neutral'}>{audienceLabel(event)}</Badge>
);

export const StateBadge = ({ event }: { event: StageFields }) => {
  const s = eventStage(event);
  return <Badge tone={s.tone}>{s.label}</Badge>;
};
