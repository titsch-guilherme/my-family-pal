// RN-INI-PASSOS-001 to -003: first steps, in this order: Add members (admins only), Add your first recipe, Add your
// first workout, Talk to the assistant. A step is done when the owning module has the item; the area hides when all
// are done or when the member dismissed it (their preference, on all their devices).

export type FirstStepId = 'add-members' | 'first-recipe' | 'first-workout' | 'talk-to-assistant';

export interface FirstStepFacts {
  readonly isAdmin: boolean;
  /** Other members of the family (adult invited or dependent). `undefined`: not known yet. */
  readonly otherMembers?: number;
  readonly recipes?: number;
  /** Workouts of whoever is using the app. */
  readonly ownWorkouts?: number;
  /**
   * Conversations of whoever is using the app with the assistant. `undefined` while the assistant service does not
   * answer QRY-ListConversations: the step stays not done (INI-P-10).
   */
  readonly ownConversations?: number;
  /** The Assistant destination is launched here; without it the step does not show (RN-INI-RESUMO-006). */
  readonly assistantLaunched: boolean;
  /** Recipes and Workouts launched here (a module hidden in the environment, DEC-330, takes its step out). Default: yes. */
  readonly recipesLaunched?: boolean;
  readonly workoutsLaunched?: boolean;
}

export interface FirstStep {
  readonly id: FirstStepId;
  readonly done: boolean;
}

/**
 * Steps to show, `null` when the area does not show (dismissed, all done, or still unknown: the area never flashes in
 * for a family that already did everything).
 */
export function firstSteps(facts: FirstStepFacts, dismissed: boolean): FirstStep[] | null {
  if (dismissed) return null;
  const recipesOn = facts.recipesLaunched !== false;
  const workoutsOn = facts.workoutsLaunched !== false;
  const known = [...(recipesOn ? [facts.recipes] : []), ...(workoutsOn ? [facts.ownWorkouts] : []), ...(facts.isAdmin ? [facts.otherMembers] : [])];
  if (known.some((x) => x === undefined)) return null;
  const steps: FirstStep[] = [
    ...(facts.isAdmin ? [{ id: 'add-members' as const, done: (facts.otherMembers ?? 0) > 0 }] : []),
    ...(recipesOn ? [{ id: 'first-recipe' as const, done: (facts.recipes ?? 0) > 0 }] : []),
    ...(workoutsOn ? [{ id: 'first-workout' as const, done: (facts.ownWorkouts ?? 0) > 0 }] : []),
    ...(facts.assistantLaunched ? [{ id: 'talk-to-assistant' as const, done: (facts.ownConversations ?? 0) > 0 }] : []),
  ];
  return steps.every((s) => s.done) ? null : steps;
}
