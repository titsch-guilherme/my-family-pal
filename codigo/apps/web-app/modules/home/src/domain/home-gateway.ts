// What the Home reads from the owning modules (RN-INI-RESUMO-009: no copy of their data; each card asks its owner).

import type { FailedInvite, McpRequest } from './notices.ts';
import type { WeekMenu } from './meals.ts';
import type { OwnGoal, OwnPlan, OwnTargets } from './own-home.ts';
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
  /** AI apps that wait for the person's permission (QRY-GetMyMcpAccess); none for whoever was not granted the MCP. */
  mcpRequests(userId: string, call?: Call): Promise<readonly McpRequest[]>;
  /** QRY-GetWeeklyMenu of the week starting on `weekStart`; `null` when the week has no menu. */
  weekMenu(familyId: string, weekStart: string, call?: Call): Promise<WeekMenu | null>;
  /** Every member of the family, in the order of the Family screen (QRY-ListFamilyMembers, all pages). */
  members(familyId: string, call?: Call): Promise<PanelMember[]>;
  /** QRY-GetHomeNutritionSummary. */
  nutritionSummary(familyId: string, period: SummaryPeriod, call?: Call): Promise<HomeNutritionSummary>;
  /** QRY-GetHomeHealthSummary. */
  healthSummary(familyId: string, period: SummaryPeriod, call?: Call): Promise<HomeHealthSummary>;
  /** QRY-GetMemberMacroTargets with the history, for the dependent's own Home (RF-IDF-MEMBRO-005). */
  ownTargets(familyId: string, memberId: string, call?: Call): Promise<OwnTargets>;
  /** QRY-ListGoals, the active ones. */
  ownGoals(familyId: string, memberId: string, call?: Call): Promise<readonly OwnGoal[]>;
  /** QRY-GetWorkoutPlan. */
  ownPlan(familyId: string, memberId: string, call?: Call): Promise<OwnPlan>;
  /** Whether the member has a workout open in the service, of any workout: of the plan, out of it or free (QRY-GetActiveWorkoutSession). */
  trainingNow(familyId: string, memberId: string, call?: Call): Promise<boolean>;
  /** Own conversations with the assistant (QRY-ListConversations); `undefined` while the service does not serve it (INI-P-10). */
  ownConversations(call?: Call): Promise<number | undefined>;
}
