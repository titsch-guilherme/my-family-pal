import type { ReminderPlan } from '@mfp/servico-tarefas-e-calendario-shared';
import type { PlanRef, ReminderPlans } from '../../../ports/reminder-plans.ts';
import type { MemoryTaskRepository } from './memory-task-repository.ts';

/** Plans of reminders over the in-memory documents (tests and the `memory` local profile). */
export class MemoryReminderPlans implements ReminderPlans {
  readonly #repo: MemoryTaskRepository;

  constructor(repo: MemoryTaskRepository) {
    this.#repo = repo;
  }

  #plans(): ReminderPlan[] {
    return [...this.#repo.docs.values()].filter((doc) => doc.kind === 'REMINDERS');
  }

  due(now: Date): Promise<PlanRef[]> {
    return Promise.resolve(this.#plans().filter(({ nextAt }) => nextAt !== null && Date.parse(nextAt) <= now.getTime()).map(({ familyId, id }) => ({ familyId, planId: id })));
  }

  waiting(familyId: string): Promise<string[]> {
    return Promise.resolve(this.#plans().filter((plan) => plan.familyId === familyId && plan.nextAt !== null).map(({ id }) => id));
  }
}
