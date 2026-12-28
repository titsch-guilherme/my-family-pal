import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAssistantMonitoring } from '../../../di/assistant-monitoring-dependencies.tsx';
import { holds, type FamilyAction, type OpenFamily } from '../../../domain/family-assistant.ts';
import { KEY } from './use-assistant-usage.ts';
import { useConfirmedAction } from './use-confirmed-action.ts';

export function useFamilyMonth({ familyId, reason }: Pick<OpenFamily, 'familyId' | 'reason'>) {
  const { family } = useAssistantMonitoring();
  return useQuery({ queryKey: [KEY, 'family', familyId], queryFn: ({ signal }) => family.month({ familyId, reason }, { signal }) });
}

export function useFamilyPauses(family: OpenFamily) {
  const { controls } = useAssistantMonitoring();
  return useQuery({
    queryKey: [KEY, 'controls', family.familyId],
    queryFn: ({ signal }) => controls.current({ family, signal }),
    select: ({ pauses }) => pauses.filter((pause) => holds(family, pause)),
  });
}

/** `onLeaving`: before the sign-in the action needs; `onResumed`: it ran after that. */
export function useFamilyAction(on: { readonly onLeaving: () => void; readonly onResumed: (action: FamilyAction) => void }) {
  const { confirmFamilyAction } = useAssistantMonitoring();
  const queries = useQueryClient();
  return useConfirmedAction(confirmFamilyAction, { onSettled: () => queries.invalidateQueries({ queryKey: [KEY] }), ...on });
}
