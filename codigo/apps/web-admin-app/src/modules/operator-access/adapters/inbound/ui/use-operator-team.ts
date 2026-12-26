import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useOperatorAccessDependencies } from '../../../di/operator-access-dependencies.tsx';
import type { TeamAction } from '../../../domain/team.ts';
import { useConfirmAction, type ConfirmActionOptions } from './use-confirm-action.ts';

const TEAM_KEY = ['operator-team'] as const;

export function useTeam() {
  const { team } = useOperatorAccessDependencies();
  return useQuery({ queryKey: TEAM_KEY, queryFn: ({ signal }) => team.list({ signal }) });
}

export function useConfirmTeamAction(options: Omit<ConfirmActionOptions<TeamAction>, 'refresh'>) {
  const { teamActions } = useOperatorAccessDependencies();
  const queries = useQueryClient();
  // The team, and the operator: the change may be of the operator's own roles.
  const refresh = () => Promise.all([queries.invalidateQueries({ queryKey: TEAM_KEY }), queries.invalidateQueries({ queryKey: ['operator-access'] })]);
  return useConfirmAction(teamActions, { ...options, refresh });
}
