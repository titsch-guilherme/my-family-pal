// Outbound port of the goals module: the health service (codigo/contratos/health) and, for who is looking and
// whose data they may open, the family service (QRY-GetMyContext, QRY-ListFamilyMembers).

import type { BodyAssessmentSummary, Goal, GoalStatus, HealthProfile, HealthProfileChanges, Household, NewAssessment, NewEntry, NewGoal, ProgressHistory } from './health.ts';

export interface Call {
  readonly signal?: AbortSignal;
}

export interface GoalChanges {
  readonly title?: string;
  readonly targetValue?: number;
  readonly deadline?: string | null;
  readonly status?: GoalStatus;
}

export interface EntryChanges {
  readonly value?: number;
  readonly date?: string;
  readonly note?: string | null;
}

export interface HistoryQuery {
  readonly memberId: string;
  readonly goalId?: string;
  readonly measureId?: string;
  readonly performanceName?: string;
  readonly from?: string;
  readonly to?: string;
}

export interface HealthGateway {
  getHousehold(call?: Call): Promise<Household>;
  listGoals(memberId: string, status: GoalStatus | undefined, call?: Call): Promise<ReadonlyArray<Goal>>;
  getGoal(goalId: string, call?: Call): Promise<Goal>;
  getProgressHistory(query: HistoryQuery, call?: Call): Promise<ProgressHistory>;
  /** The new goal's id comes back in `aggregateId` (DEC-050). */
  createGoal(goal: NewGoal): Promise<{ readonly goalId: string }>;
  updateGoal(goalId: string, changes: GoalChanges): Promise<void>;
  deleteGoal(goalId: string): Promise<void>;
  recordProgress(entry: NewEntry): Promise<void>;
  updateProgressEntry(entryId: string, changes: EntryChanges): Promise<void>;
  deleteProgressEntry(entryId: string): Promise<void>;
  /** With `estimateInputs`, the service also saves sex and date of birth in the health profile (RN-SAU-PROGRESSO-011). */
  recordBodyAssessment(assessment: NewAssessment): Promise<void>;
  deleteBodyAssessment(assessmentId: string): Promise<void>;
  /** The member's body assessments, newest first (QRY-ListBodyAssessments). */
  listBodyAssessments(memberId: string, call?: Call): Promise<ReadonlyArray<BodyAssessmentSummary>>;
  /** The adult member's health profile (QRY-GetHealthProfile); a dependent has none (422 dependent-no-health-profile). */
  getHealthProfile(memberId: string, call?: Call): Promise<HealthProfile>;
  /** CMD-UpdateHealthProfile: an absent field does not change, null clears it. */
  updateHealthProfile(memberId: string, changes: HealthProfileChanges): Promise<void>;
  /** Today in the member's local calendar (YYYY-MM-DD). */
  today(): string;
}
