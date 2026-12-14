// What the Home reads from the owning modules (RN-INI-RESUMO-009: no copy of their data; each card asks its owner).

import type { FailedInvite } from './notices.ts';
import type { WeekMenu } from './meals.ts';
import type { WorkoutPlanView } from './next-workout.ts';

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
  /** Active or pending members other than `memberId` (QRY-ListFamilyMembers, first page). */
  otherMembers(familyId: string, memberId: string, call?: Call): Promise<number>;
  /** Recipes of the family (QRY-SearchRecipes, first page). */
  recipes(familyId: string, call?: Call): Promise<number>;
  /** Workouts of whoever is using the app (QRY-ListWorkouts, first page). */
  ownWorkouts(familyId: string, memberId: string, call?: Call): Promise<number>;
  /** Own conversations with the assistant (QRY-ListConversations); `undefined` while the service does not serve it (INI-P-10). */
  ownConversations(call?: Call): Promise<number | undefined>;
}
