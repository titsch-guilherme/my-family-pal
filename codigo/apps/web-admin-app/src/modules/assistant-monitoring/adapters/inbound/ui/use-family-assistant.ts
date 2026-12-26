import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAssistantMonitoring } from '../../../di/assistant-monitoring-dependencies.tsx';
import { holds, type FamilyAction, type OpenFamily } from '../../../domain/family-assistant.ts';
import { CONFIRMED_PARAM, KEY } from './use-assistant-usage.ts';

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

/** Resolves to `true` when it was done; `false` when the page is leaving for the sign-in it needs. */
export function useFamilyAction(returnTo: string) {
  const { confirmFamilyAction } = useAssistantMonitoring();
  const provider = useSessionProvider();
  const { session } = useSession();
  const queries = useQueryClient();
  const onSettled = () => queries.invalidateQueries({ queryKey: [KEY] });
  const confirm = useMutation({
    mutationFn: async (action: FamilyAction) => {
      const outcome = await confirmFamilyAction.confirm(action);
      if (outcome.status === 'done') return true;
      const email = session?.user.email;
      await provider.signIn({ returnTo: `${returnTo}?${CONFIRMED_PARAM}=${outcome.confirmationId}`, reauthenticate: true, ...(email ? { loginHint: email } : {}) });
      return false;
    },
    onSettled,
  });
  const { mutateAsync: resume } = useMutation({
    mutationFn: ({ action, confirmationId }: { readonly action: FamilyAction; readonly confirmationId: string }) => confirmFamilyAction.resume(action, confirmationId),
    onSettled,
  });
  return { confirm, waiting: confirmFamilyAction.waiting, resume };
}
