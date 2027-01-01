// The menu being made step by step, on this device and for whoever started it (RN-ALI-CARDAPIO-022). The `mfp.` prefix
// makes it leave with the account (RN-IDF-AUTH-007). Without localStorage it lasts until the page is loaded again.

import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { isPlanAlive, parsePlan, type PlanDraft } from '../../domain/plan.ts';

const memory = new Map<string, string>();
onFamilyForgotten(() => memory.clear());
const keyOf = (familyId: string, memberId: string, weekStart: string) => `mfp.menu.plan.${familyId}.${memberId}.${weekStart}`;

export const planStore = {
  read(familyId: string, memberId: string, weekStart: string): PlanDraft | null {
    const key = keyOf(familyId, memberId, weekStart);
    try {
      return parsePlan(localStorage.getItem(key) ?? memory.get(key) ?? null);
    } catch {
      return parsePlan(memory.get(key) ?? null);
    }
  },
  /** Null, and forgotten, once the plan is too old or its week is over. */
  readAlive(familyId: string, memberId: string, weekStart: string, today: string): PlanDraft | null {
    const plan = this.read(familyId, memberId, weekStart);
    if (!plan || isPlanAlive(plan, today)) return plan;
    this.remove(familyId, memberId, weekStart);
    return null;
  },
  write(familyId: string, memberId: string, plan: PlanDraft): void {
    const key = keyOf(familyId, memberId, plan.weekStart);
    const text = JSON.stringify(plan);
    try {
      localStorage.setItem(key, text);
      memory.delete(key);
    } catch {
      memory.set(key, text);
    }
  },
  remove(familyId: string, memberId: string, weekStart: string): void {
    const key = keyOf(familyId, memberId, weekStart);
    memory.delete(key);
    try {
      localStorage.removeItem(key);
    } catch {
      // storage blocked by the browser: the memory was all there was
    }
  },
};
