// Steps shared by the step by step scenarios: the draft kept on this device.
import { planStore } from '../src/adapters/outbound/browser-plan-store.ts';
import type { Meal } from '../src/domain/menu.ts';
import { choiceAt, type PlanDraft } from '../src/domain/plan.ts';
import { NEXT_WEEK } from './harness.tsx';

export const keepPlan = (plan: PlanDraft) => planStore.write('familia-exemplo', 'guilherme', plan);
export const itemsOfPlan = (date: string, meal: Meal) => {
  const plan = planStore.read('familia-exemplo', 'guilherme', NEXT_WEEK);
  return plan ? choiceAt(plan, date, meal)?.items : undefined;
};
