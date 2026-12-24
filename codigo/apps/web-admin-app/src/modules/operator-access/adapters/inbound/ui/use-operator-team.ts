import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useOperatorAccessDependencies } from '../../../di/operator-access-dependencies.tsx';
import type { TeamAction } from '../../../domain/team.ts';

const TEAM_KEY = ['operator-team'] as const;

/** Query parameter that brings back, after the sign-in, the confirmation that asked for it. */
export const CONFIRMED_PARAM = 'confirmed';

export function useTeam() {
  const { team } = useOperatorAccessDependencies();
  return useQuery({ queryKey: TEAM_KEY, queryFn: ({ signal }) => team.list({ signal }) });
}

/** Reads the changed team again, and the operator: the change may be of the operator's own roles. */
function useRefreshTeam() {
  const queries = useQueryClient();
  return () => Promise.all([queries.invalidateQueries({ queryKey: TEAM_KEY }), queries.invalidateQueries({ queryKey: ['operator-access'] })]);
}

/** Resolves to `true` when the change was made; `false` when the page is leaving for the sign-in it needs. */
export function useConfirmTeamAction(returnTo: string) {
  const { teamActions } = useOperatorAccessDependencies();
  const provider = useSessionProvider();
  const { session } = useSession();
  const refresh = useRefreshTeam();
  return useMutation({
    mutationFn: async (action: TeamAction) => {
      const outcome = await teamActions.confirm(action);
      if (outcome.status === 'done') return true;
      const email = session?.user.email;
      await provider.signIn({ returnTo: `${returnTo}?${CONFIRMED_PARAM}=${outcome.confirmationId}`, reauthenticate: true, ...(email ? { loginHint: email } : {}) });
      return false;
    },
    onSettled: refresh,
  });
}

/** Executes the action that waited for the sign-in the operator has just made. */
export function useResumeTeamAction() {
  const { teamActions } = useOperatorAccessDependencies();
  const refresh = useRefreshTeam();
  const { mutateAsync } = useMutation({
    mutationFn: ({ action, confirmationId }: { readonly action: TeamAction; readonly confirmationId: string }) => teamActions.resume(action, confirmationId),
    onSettled: refresh,
  });
  return { waiting: teamActions.waiting, resume: mutateAsync };
}
