// TanStack Query over the use cases: queries per screen and one mutation helper that refreshes the module's data.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useGoalsUseCases } from '../../../di/goals-dependencies.tsx';
import type { HistoryQuery } from '../../../domain/health-gateway.ts';
import type { GoalStatus } from '../../../domain/health.ts';

const ROOT = 'health-goals';

export const keys = {
  household: [ROOT, 'household'] as const,
  goals: (memberId: string, status: GoalStatus | undefined) => [ROOT, 'goals', memberId, status ?? 'all'] as const,
  goal: (goalId: string) => [ROOT, 'goal', goalId] as const,
  history: (q: HistoryQuery) => [ROOT, 'history', q] as const,
  overview: (memberId: string) => [ROOT, 'overview', memberId] as const,
  assessments: (memberId: string) => [ROOT, 'assessments', memberId] as const,
  profile: (memberId: string) => [ROOT, 'profile', memberId] as const,
};

export function useHousehold() {
  const uc = useGoalsUseCases();
  return useQuery({ queryKey: keys.household, queryFn: ({ signal }) => uc.getHousehold({ signal }), staleTime: 60_000 });
}

export function useGoals(memberId: string | undefined, status: GoalStatus | undefined) {
  const uc = useGoalsUseCases();
  return useQuery({ queryKey: keys.goals(memberId ?? '', status), queryFn: ({ signal }) => uc.listGoals(memberId!, status, { signal }), enabled: !!memberId });
}

export function useGoal(goalId: string | undefined) {
  const uc = useGoalsUseCases();
  return useQuery({ queryKey: keys.goal(goalId ?? ''), queryFn: ({ signal }) => uc.getGoal(goalId!, { signal }), enabled: !!goalId });
}

export function useHistory(q: HistoryQuery | null) {
  const uc = useGoalsUseCases();
  return useQuery({ queryKey: keys.history(q ?? { memberId: '' }), queryFn: ({ signal }) => uc.getProgressHistory(q!, { signal }), enabled: !!q?.memberId });
}

export function useMeasuresOverview(memberId: string | undefined) {
  const uc = useGoalsUseCases();
  return useQuery({ queryKey: keys.overview(memberId ?? ''), queryFn: ({ signal }) => uc.measuresOverview(memberId!, { signal }), enabled: !!memberId });
}

/** The member's body assessments, newest first (QRY-ListBodyAssessments). */
export function useAssessments(memberId: string | undefined) {
  const uc = useGoalsUseCases();
  return useQuery({ queryKey: keys.assessments(memberId ?? ''), queryFn: ({ signal }) => uc.listBodyAssessments(memberId!, { signal }), enabled: !!memberId });
}

/** The adult member's health profile (QRY-GetHealthProfile); undefined `memberId` does not fetch (dependents have none). */
export function useHealthProfile(memberId: string | undefined) {
  const uc = useGoalsUseCases();
  return useQuery({ queryKey: keys.profile(memberId ?? ''), queryFn: ({ signal }) => uc.getHealthProfile(memberId!, { signal }), enabled: !!memberId });
}

/** Runs a command and refreshes everything the module shows. */
export function useCommand<A extends unknown[], R = void>(run: (...args: A) => Promise<R>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (args: A) => run(...args),
    onSuccess: () => client.invalidateQueries({ queryKey: [ROOT] }),
  });
}

export const today = (uc: { today(): string }) => uc.today();
