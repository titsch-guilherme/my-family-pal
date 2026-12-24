// Guide per module (RN-INI-PASSOS-004 and -005): Family, Nutrition and Health tabs, each step with its count. A tab leaves
// when its steps are done, and the guide when no tab is left or the member dismissed it (RN-INI-PASSOS-003).
import type { HomeHealthSummary, HomeNutritionSummary } from './summaries.ts';

export type GuideTabId = 'family' | 'nutrition' | 'health';
export type GuideStepId =
  | 'add-members' | 'talk-to-assistant'
  | 'adult-targets' | 'recipes-per-meal' | 'first-menu' | 'first-meal'
  | 'first-workout' | 'workout-plan' | 'first-goal' | 'first-progress';

export interface GuideStep {
  readonly id: GuideStepId;
  readonly done: boolean;
  readonly count: number;
  readonly total: number;
}

export interface GuideTab {
  readonly id: GuideTabId;
  readonly steps: readonly GuideStep[];
  readonly done: number;
}

/** A module the environment hides (DEC-330) or whose query did not answer comes `undefined`: its tab does not show. */
export interface GuideFacts {
  readonly isAdmin: boolean;
  readonly otherMembers?: number | undefined;
  /** Own conversations with the assistant; `undefined` while the service does not serve them: the step stays open (INI-P-10). */
  readonly ownConversations?: number | undefined;
  readonly assistantLaunched: boolean;
  readonly nutrition?: HomeNutritionSummary['setup'] | undefined;
  readonly health?: HomeHealthSummary['setup'] | undefined;
}

const upTo = (id: GuideStepId, count: number, total: number): GuideStep => ({ id, done: count >= total, count: Math.min(count, total), total });
const once = (id: GuideStepId, done: boolean): GuideStep => upTo(id, done ? 1 : 0, 1);

export function setupGuide(facts: GuideFacts, dismissed: boolean): GuideTab[] | null {
  if (dismissed) return null;
  const { nutrition, health } = facts;
  const tabs: readonly (readonly [GuideTabId, readonly GuideStep[]])[] = [
    [
      'family',
      [
        ...(facts.isAdmin && facts.otherMembers !== undefined ? [once('add-members', facts.otherMembers > 0)] : []),
        ...(facts.assistantLaunched ? [once('talk-to-assistant', (facts.ownConversations ?? 0) > 0)] : []),
      ],
    ],
    [
      'nutrition',
      nutrition
        ? [
            upTo('adult-targets', nutrition.adultsWithTargets, nutrition.adults),
            upTo('recipes-per-meal', nutrition.recipesReady, nutrition.recipesRequired),
            once('first-menu', nutrition.everHadMenu),
            once('first-meal', nutrition.loggedAnyMeal),
          ]
        : [],
    ],
    [
      'health',
      health
        ? [once('first-workout', health.workouts > 0), once('workout-plan', health.hasPlan), once('first-goal', health.everHadGoal), once('first-progress', health.hasProgress)]
        : [],
    ],
  ];
  const open = tabs.filter(([, steps]) => steps.some((s) => !s.done)).map(([id, steps]) => ({ id, steps, done: steps.filter((s) => s.done).length }));
  return open.length ? open : null;
}
