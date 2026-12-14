// TanStack Query over the use cases: queries per screen and one mutation helper that refreshes the module's data.

import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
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

/** After a command, the waits before each new read while no read has shown a change (DEC-372, as in Treinos and Família). */
export const SETTLE_DELAYS_MS: readonly number[] = [1000, 2000, 4000, 8000];

/** What the module's queries hold, to tell a read that brought something new from one that is still behind. */
const shownBy = (client: QueryClient, onScreen = false): Map<string, string> =>
  new Map(
    client
      .getQueryCache()
      .findAll({ queryKey: [ROOT] })
      .filter((query) => query.state.data !== undefined && (!onScreen || query.getObserversCount() > 0))
      .map((query) => [JSON.stringify(query.queryKey), JSON.stringify(query.state.data, (_k, v: unknown) => (v instanceof Map ? [...v] : v))]),
  );

/**
 * True when a query that is on screen now holds something else than before the command. Only what is on screen
 * counts: the form that sent the command reads other things than the list the person goes back to, and one of them
 * changing says nothing about the list.
 */
const changedSince = (before: Map<string, string>, client: QueryClient): boolean => {
  for (const [key, data] of shownBy(client, true)) if (before.has(key) && before.get(key) !== data) return true;
  return false;
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Runs a command and refreshes everything the module shows. The read model is eventually consistent: a read right
 * after the command may still lack it (E2E journey 06 against dev, 2026-12-14: back on the list after "Criar
 * objetivo", it still said "Nenhum objetivo ainda"). So the module is read now and, while no read differs from what
 * was on screen before the command, again after 1, 2, 4 and 8 s. After the read that shows the change comes one more,
 * a wait later (a command changes several read models); a query in error keeps the reads going; and they stop when
 * no screen of the module is open any more.
 * `confirmed`, when the command knows what a read must bring (the goal it created, by id), decides instead: the
 * reads go on until it says so.
 */
export function useCommand<A extends unknown[], R = void>(run: (...args: A) => Promise<R>, confirmed?: (client: QueryClient, result: R) => boolean) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (args: A) => run(...args),
    onMutate: () => shownBy(client),
    onSuccess: async (result, _args, before) => {
      await client.invalidateQueries({ queryKey: [ROOT] });
      void (async () => {
        const queries = () => client.getQueryCache().findAll({ queryKey: [ROOT] });
        let seen = false;
        for (const [index, delay] of SETTLE_DELAYS_MS.entries()) {
          if (index > 0 && !queries().some((query) => query.getObserversCount() > 0)) return;
          if (confirmed) {
            if (confirmed(client, result)) return;
          } else {
            if (seen && !queries().some((query) => query.state.status === 'error')) return;
            seen = seen || changedSince(before, client);
          }
          await wait(delay);
          await client.invalidateQueries({ queryKey: [ROOT] });
        }
      })();
    },
  });
}

/** True when a list of goals that was read holds the goal (the confirmation of CMD-CreateGoal). */
export const goalListed = (client: QueryClient, goalId: string): boolean =>
  client.getQueriesData<ReadonlyArray<{ readonly goalId: string }>>({ queryKey: [ROOT, 'goals'] }).some(([, list]) => !!list?.some((goal) => goal.goalId === goalId));

export const today = (uc: { today(): string }) => uc.today();
