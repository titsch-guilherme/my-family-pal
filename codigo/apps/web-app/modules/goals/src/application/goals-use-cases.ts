// Use cases of the goals module (capacidades objetivos e progresso of 03-saude-e-exercicios): queries and commands
// over the HealthGateway port, with the rules that combine its answers.

import type { HealthGateway } from '../domain/health-gateway.ts';
import { entryKey, newestFirst, type Goal, type ProgressEntry } from '../domain/health.ts';
import { CATALOG } from '../domain/measures.ts';

export interface MeasureSummary {
  /** Latest entry of the measure (or performance). */
  readonly latest: ProgressEntry;
  /** The active goal that counts this measure, if any. */
  readonly goal: Goal | undefined;
}

export function createGoalsUseCases(gateway: HealthGateway) {
  return {
    ...gateway,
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
