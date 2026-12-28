// Use cases of the goals module (capacidades objetivos e progresso of 03-saude-e-exercicios): queries and commands
// over the HealthGateway port, with the rules that combine its answers.

import type { HealthGateway } from '../domain/health-gateway.ts';
import { entryKey, goalKey, latestOf, newestFirst, progressOf, type Goal, type ProgressEntry } from '../domain/health.ts';
import { CATALOG } from '../domain/measures.ts';

export interface MeasureSummary {
  /** Latest entry of the measure (or performance). */
  readonly latest: ProgressEntry;
  /** The active goal that counts this measure, if any. */
  readonly goal: Goal | undefined;
}

/**
 * The current value of an active goal is the newest entry of its measure (RN-SAU-OBJETIVO-003, RN-SAU-PROGRESSO-003).
 * The goal summary is projected after the entry and can still carry the old value on a read right after a record or a
 * body assessment (DIV-216, journey 03/08 against dev), while the history already has it; so the history decides.
 * The start of another goal may not count for this one, which the entry says in `goalIds` (DIV-2336).
 */
export function withLatestEntry(goal: Goal, entries: ReadonlyArray<ProgressEntry>): Goal {
  if (goal.status !== 'active') return goal;
  const counts = (e: ProgressEntry) => entryKey(e) === goalKey(goal) && e.unit === goal.unit && (!e.memberId || e.memberId === goal.memberId) && (!e.goalIds || e.goalIds.includes(goal.goalId));
  const latest = latestOf(entries.filter(counts));
  if (!latest || latest.value === goal.currentValue) return goal;
  return { ...goal, currentValue: latest.value, ...progressOf(goal.initialValue, latest.value, goal.targetValue) };
}

export function createGoalsUseCases(gateway: HealthGateway) {
  return {
    ...gateway,
    async listGoals(memberId: string, status: Parameters<HealthGateway['listGoals']>[1], call?: { readonly signal?: AbortSignal }): Promise<ReadonlyArray<Goal>> {
      const goals = await gateway.listGoals(memberId, status, call);
      if (!goals.some((g) => g.status === 'active')) return goals;
      const history = await gateway.getProgressHistory({ memberId }, call);
      return goals.map((g) => withLatestEntry(g, history.items));
    },
    async getGoal(goalId: string, call?: { readonly signal?: AbortSignal }): Promise<Goal> {
      const goal = await gateway.getGoal(goalId, call);
      if (goal.status !== 'active') return goal;
      const history = await gateway.getProgressHistory({ memberId: goal.memberId, goalId }, call);
      return withLatestEntry(goal, history.items);
    },
    /** Latest value of each measure the member has recorded, with the active goal it counts for (RF-SAU-PROGRESSO-005). */
    async measuresOverview(memberId: string, call?: { readonly signal?: AbortSignal }): Promise<ReadonlyArray<MeasureSummary>> {
      const [history, goals] = await Promise.all([gateway.getProgressHistory({ memberId }, call), gateway.listGoals(memberId, 'active', call)]);
      const seen = new Map<string, ProgressEntry>();
      for (const e of newestFirst(history.items)) if (e.measureId && !seen.has(entryKey(e))) seen.set(entryKey(e), e);
      const order = (id: string | null | undefined) => CATALOG.measures.findIndex((m) => m.id === id);
      return [...seen.values()].sort((a, b) => order(a.measureId) - order(b.measureId)).map((latest) => ({ latest, goal: goals.find((g) => entryKey(g) === entryKey(latest)) }));
    },
  };
}

export type GoalsUseCases = ReturnType<typeof createGoalsUseCases>;
