// Which plan was in force on each day (RN-INI-PAINEL-009, INI-P-19, DEC-318). The Home counts past days by the plan of
// the day, and a plan document only knows its present: every command that changes what a member follows adds a period to
// the member's log, in the same transaction.
import type { Plan, PlanPeriod } from './model.ts';
import type { Work } from './work.ts';

/** Oldest periods beyond this leave the log, so the document stays far from the 400 KB of an item. */
export const MAX_PERIODS = 200;

/** What the days are counted by. The name and the position advanced by a session do not start a new period. */
const contents = (plan: Plan | undefined): string => (plan ? JSON.stringify([plan.id, plan.model, plan.days, plan.cycle]) : '');

const period = (since: string | null, plan: Plan | undefined): PlanPeriod => ({
  since,
  // The first period reaches back to the beginning, where the position of today says nothing.
  plan: plan ? { planId: plan.id, model: plan.model, days: plan.days, cycle: plan.cycle, lastPosition: since === null ? null : plan.lastPosition } : null,
});

/** Adds a period to the log of each member whose active plan the command changed. Runs after the rule. */
export const logPlansInForce = (work: Work): void => {
  const before = new Map(work.before('PLAN').filter((p) => p.active).map((p) => [p.memberId, p]));
  const after = new Map(work.all('PLAN').filter((p) => p.active).map((p) => [p.memberId, p]));
  for (const memberId of new Set([...before.keys(), ...after.keys()])) {
    const was = before.get(memberId);
    const is = after.get(memberId);
    if (contents(was) === contents(is)) continue;
    const log = work.get('PLANLOG', memberId);
    const periods = [...(log?.periods ?? [period(null, was)]), period(work.now, is)];
    work.put({ kind: 'PLANLOG', id: memberId, familyId: work.familyId, memberId, version: log?.version ?? 0, periods: periods.slice(-MAX_PERIODS) });
  }
};
