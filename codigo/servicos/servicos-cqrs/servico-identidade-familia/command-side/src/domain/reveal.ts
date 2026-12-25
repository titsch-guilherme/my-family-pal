// Sensitive data of a member, shown to one operator for a while (RN-BKO-VISAO-005).

export const REVEAL_LASTS_MS = 30 * 60_000;

/** Groups of data a reveal opens, in every service. The trail says which ones, never their values. */
export const SENSITIVE_DATA = [
  'macroTargets',
  'dietaryRestrictions',
  'foodDiary',
  'workoutPlan',
  'workoutHistory',
  'goals',
  'progress',
  'bodyAssessments',
] as const;

export interface Reveal {
  readonly familyId: string;
  readonly memberId: string;
  /** Good for this operator only. */
  readonly operatorId: string;
  readonly revealedUntil: string;
}
