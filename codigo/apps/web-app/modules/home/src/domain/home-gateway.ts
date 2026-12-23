// What the Home reads from the owning modules (RN-INI-RESUMO-009: no copy of their data; each card asks its owner).

import type { FailedInvite } from './notices.ts';
import type { WeekMenu } from './meals.ts';
import type { WorkoutPlanView } from './next-workout.ts';
import type { PanelMember } from './panel.ts';
import type { HomeHealthSummary, HomeNutritionSummary } from './summaries.ts';

/** Days of a summary: `date` is today, local; `from` at most 91 days before. */
export interface SummaryPeriod {
  readonly date: string;
  readonly from: string;
}

export interface MyContext {
  readonly userId: string;
  readonly displayName: string;
  readonly family: { readonly familyId: string; readonly memberId: string; readonly kind: 'adult' | 'dependent'; readonly role: 'admin' | 'member' | null } | null;
}

export interface Call {
  readonly signal?: AbortSignal;
}

export interface HomeGateway {
  /** QRY-GetMyContext. */
  myContext(call?: Call): Promise<MyContext>;
  /** Expired invites (QRY-ListPendingInvites), the ones the Family badge counts (RN-APP-NAV-007). */
  failedInvites(familyId: string, call?: Call): Promise<FailedInvite[]>;
  /** QRY-GetWeeklyMenu of the week starting on `weekStart`; `null` when the week has no menu. */
  weekMenu(familyId: string, weekStart: string, call?: Call): Promise<WeekMenu | null>;
  /** QRY-GetWorkoutPlan of whoever is using the app (never another member, RN-INI-RESUMO-004). */
  workoutPlan(familyId: string, memberId: string, call?: Call): Promise<WorkoutPlanView>;
  /** Every member of the family, in the order of the Family screen (QRY-ListFamilyMembers, all pages). */
  members(familyId: string, call?: Call): Promise<PanelMember[]>;
  /** QRY-GetHomeNutritionSummary. */
  nutritionSummary(familyId: string, period: SummaryPeriod, call?: Call): Promise<HomeNutritionSummary>;
  /** QRY-GetHomeHealthSummary. */
  healthSummary(familyId: string, period: SummaryPeriod, call?: Call): Promise<HomeHealthSummary>;
  /** Active or pending members other than `memberId` (QRY-ListFamilyMembers, first page). */
  otherMembers(familyId: string, memberId: string, call?: Call): Promise<number>;
  /** Recipes of the family (QRY-SearchRecipes, first page). */
  recipes(familyId: string, call?: Call): Promise<number>;
  /** Workouts of whoever is using the app (QRY-ListWorkouts, first page). */
  ownWorkouts(familyId: string, memberId: string, call?: Call): Promise<number>;
  /** Own conversations with the assistant (QRY-ListConversations); `undefined` while the service does not serve it (INI-P-10). */
  ownConversations(call?: Call): Promise<number | undefined>;
}
