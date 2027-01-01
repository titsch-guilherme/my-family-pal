// TanStack Query over the use cases: queries per screen and one mutation helper that refreshes the module's data.

import { retryLateMember } from '@mfp/web-networking';
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { hashKey, useMutation, useQuery, useQueryClient, type QueryClient, type QueryKey } from '@tanstack/react-query';
import { useGoalsUseCases } from '../../../di/goals-dependencies.tsx';
import type { GoalChanges, HistoryQuery } from '../../../domain/health-gateway.ts';
import type { Goal, GoalStatus } from '../../../domain/health.ts';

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

/** `meta.household`: the family module reads it again after a change in the family (its `settle`). */
export function useHousehold() {
  const uc = useGoalsUseCases();
  return useQuery({ queryKey: keys.household, queryFn: ({ signal }) => uc.getHousehold({ signal }), staleTime: 5_000, meta: { household: true } });
}

export function useGoals(memberId: string | undefined, status: GoalStatus | undefined) {
  const uc = useGoalsUseCases();
  const client = useQueryClient();
  return useQuery({
    retry: retryLateMember,
    queryKey: keys.goals(memberId ?? '', status),
    queryFn: async ({ signal }) => withSavedGoals(client, memberId!, status, await uc.listGoals(memberId!, status, { signal })),
    enabled: !!memberId,
  });
}

/** How long a created goal the read model still lacks stays on the lists (it is dropped as soon as a read has it). */
export const SAVED_GOAL_MS = 60_000;

/** Goals the service confirmed that the read model may still lack, per query client (RN-APP-DADOS-008). */
let savedGoals = new WeakMap<QueryClient, Map<string, { readonly goal: Goal; readonly until: number }>>();
onFamilyForgotten(() => void (savedGoals = new WeakMap()));

const savedOf = (client: QueryClient) => {
  let saved = savedGoals.get(client);
  if (!saved) savedGoals.set(client, (saved = new Map()));
  for (const [goalId, entry] of saved) if (entry.until <= Date.now()) saved.delete(goalId);
  return saved;
};

const listedIn = (status: GoalStatus | undefined, goal: Goal) => status === undefined || status === goal.status;

/**
 * A list as the service read it, plus the goals just created that it does not have yet. A goal the read already
 * brings stops being kept: from then on the read decides (RF-APP-DADOS-006 C04, "a lista se acerta sozinha").
 */
export function withSavedGoals(client: QueryClient, memberId: string, status: GoalStatus | undefined, read: ReadonlyArray<Goal>): ReadonlyArray<Goal> {
  const saved = savedOf(client);
  const ids = new Set(read.map((goal) => goal.goalId));
  for (const goalId of ids) saved.delete(goalId);
  const missing = [...saved.values()].map((entry) => entry.goal).filter((goal) => goal.memberId === memberId && listedIn(status, goal) && !ids.has(goal.goalId));
  return missing.length ? [...read, ...missing] : read;
}

/**
 * Right after CMD-CreateGoal answers: the goal goes on every cached list of the member that shows it, so the list the
 * person goes back to has it at once, without the empty state (RF-APP-DADOS-006 C01, FL-APP-DADOS-03 step 2). Lists
 * not read yet stay so: they read when they open, and the read keeps the goal too.
 */
export function rememberCreatedGoal(client: QueryClient, goal: Goal): void {
  savedOf(client).set(goal.goalId, { goal, until: Date.now() + SAVED_GOAL_MS });
  for (const [key, list] of client.getQueriesData<ReadonlyArray<Goal>>({ queryKey: [ROOT, 'goals', goal.memberId] })) {
    const status = key[3] === 'all' ? undefined : (key[3] as GoalStatus);
    if (list && listedIn(status, goal) && !list.some((g) => g.goalId === goal.goalId)) client.setQueryData<ReadonlyArray<Goal>>(key, [...list, goal]);
  }
}

/** The goal was created and a read of the service already has it (the confirmation of CMD-CreateGoal). */
export const goalReadBack = (client: QueryClient, goalId: string): boolean => !savedOf(client).has(goalId);

export function useGoal(goalId: string | undefined) {
  const uc = useGoalsUseCases();
  return useQuery({ queryKey: keys.goal(goalId ?? ''), queryFn: ({ signal }) => uc.getGoal(goalId!, { signal }), enabled: !!goalId });
}

export function useHistory(q: HistoryQuery | null) {
  const uc = useGoalsUseCases();
  return useQuery({ retry: retryLateMember, queryKey: keys.history(q ?? { memberId: '' }), queryFn: ({ signal }) => uc.getProgressHistory(q!, { signal }), enabled: !!q?.memberId });
}

export function useMeasuresOverview(memberId: string | undefined) {
  const uc = useGoalsUseCases();
  return useQuery({ retry: retryLateMember, queryKey: keys.overview(memberId ?? ''), queryFn: ({ signal }) => uc.measuresOverview(memberId!, { signal }), enabled: !!memberId });
}

/** The member's body assessments, newest first (QRY-ListBodyAssessments). */
export function useAssessments(memberId: string | undefined) {
  const uc = useGoalsUseCases();
  return useQuery({ retry: retryLateMember, queryKey: keys.assessments(memberId ?? ''), queryFn: ({ signal }) => uc.listBodyAssessments(memberId!, { signal }), enabled: !!memberId });
}

/** The adult member's health profile (QRY-GetHealthProfile); undefined `memberId` does not fetch (dependents have none). */
export function useHealthProfile(memberId: string | undefined) {
  const uc = useGoalsUseCases();
  return useQuery({ retry: retryLateMember, queryKey: keys.profile(memberId ?? ''), queryFn: ({ signal }) => uc.getHealthProfile(memberId!, { signal }), enabled: !!memberId });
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
 * `gone`: the read the open screen is made of, when the command deletes what it shows. It is only marked stale: the
 * reads wait for the deletion (ADR-0078), and the screen would say it could not load before the person leaves it.
 */
export function useCommand<A extends unknown[], R = void>(run: (...args: A) => Promise<R>, confirmed?: (client: QueryClient, result: R) => boolean, gone?: QueryKey) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (args: A) => run(...args),
    onMutate: () => shownBy(client),
    onSuccess: async (result, _args, before) => {
      if (gone) await client.invalidateQueries({ queryKey: gone, exact: true, refetchType: 'none' });
      await client.invalidateQueries({ queryKey: [ROOT], ...(gone ? { predicate: (query) => hashKey(query.queryKey) !== hashKey(gone) } : {}) });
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

/** Changes a goal; one the read model may still lack is kept with the change, so an archived one leaves the active list. */
export function useUpdateGoal() {
  const uc = useGoalsUseCases();
  const client = useQueryClient();
  return useCommand(async (goalId: string, changes: GoalChanges) => {
    await uc.updateGoal(goalId, changes);
    const kept = savedOf(client).get(goalId);
    if (kept) savedOf(client).set(goalId, { ...kept, goal: { ...kept.goal, ...changes } });
  });
}

/** Deletes a goal, which also stops being kept: created a moment before, it would come back to the lists. */
export function useDeleteGoal() {
  const uc = useGoalsUseCases();
  const client = useQueryClient();
  return useCommand(async (goalId: string) => {
    await uc.deleteGoal(goalId);
    savedOf(client).delete(goalId);
  });
}

export const today = (uc: { today(): string }) => uc.today();
