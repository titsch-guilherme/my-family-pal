// Domain events of servico-saude. `data` follows `codigo/contratos/health/events/<Name>.v1.json`: references only,
// never measure values, loads or notes (RNF-PRIV-004, RNF-PRIV-008). The CloudEvent envelope is built by the outbox.
import type { EntrySource, GoalStatus, GoalType } from './model.ts';

export interface EventDataMap {
  readonly CustomExerciseCreated: { readonly exerciseId: string; readonly createdBy: string };
  readonly CustomExerciseUpdated: { readonly exerciseId: string };
  readonly CustomExerciseDeleted: { readonly exerciseId: string; readonly removedFromWorkoutIds: ReadonlyArray<string> };
  readonly WorkoutCreated: {
    readonly workoutId: string;
    readonly memberId: string;
    readonly name: string;
    readonly exerciseCount: number;
    readonly copiedFrom: string | null;
  };
  readonly WorkoutUpdated: { readonly workoutId: string; readonly memberId: string; readonly exerciseCount: number };
  readonly WorkoutDeleted: { readonly workoutId: string; readonly memberId: string };
  readonly WorkoutPlanSet: {
    readonly planId: string;
    readonly memberId: string;
    readonly model: 'weekly' | 'cycle';
    readonly deactivatedPlanId: string | null;
  };
  readonly WorkoutCopied: {
    readonly scope: 'workout' | 'plan';
    readonly sourceId: string;
    readonly sourceMemberId: string;
    readonly targetMemberId: string;
    readonly createdIds: ReadonlyArray<string>;
  };
  readonly WorkoutSessionStarted: {
    readonly sessionId: string;
    readonly memberId: string;
    readonly workoutId: string | null;
    readonly recordedBy: string;
  };
  readonly WorkoutSessionCompleted: {
    readonly sessionId: string;
    readonly memberId: string;
    readonly workoutId: string | null;
    readonly mode: 'quick' | 'guided';
    readonly performedAt: string;
    readonly durationMinutes: number | null;
    readonly setCount: number;
    readonly recordedBy: string;
  };
  readonly WorkoutSessionUpdated: { readonly sessionId: string; readonly memberId: string };
  readonly WorkoutSessionDeleted: { readonly sessionId: string; readonly memberId: string };
  readonly WorkoutSessionDiscarded: { readonly sessionId: string; readonly memberId: string };
  readonly GoalCreated: {
    readonly goalId: string;
    readonly memberId: string;
    readonly type: GoalType;
    readonly measureId: string | null;
    readonly createdAt: string;
  };
  readonly GoalUpdated: { readonly goalId: string; readonly memberId: string; readonly status: GoalStatus; readonly statusChangedAt: string };
  readonly GoalDeleted: { readonly goalId: string; readonly memberId: string; readonly deletedEntryCount: number };
  readonly ProgressRecorded: {
    readonly entryId: string;
    readonly memberId: string;
    readonly measureId: string | null;
    readonly performanceName: string | null;
    readonly date: string;
    readonly source: EntrySource;
    readonly goalIds: ReadonlyArray<string>;
    readonly recordedBy: string;
    readonly createdAt: string;
  };
  readonly ProgressEntryUpdated: {
    readonly entryId: string;
    readonly memberId: string;
    readonly editedBy: string;
    readonly createdAt: string;
    readonly editedAt: string;
  };
  readonly ProgressEntryDeleted: { readonly entryId: string; readonly memberId: string };
  readonly BodyAssessmentRecorded: {
    readonly assessmentId: string;
    readonly memberId: string;
    readonly protocolId: string | null;
    readonly date: string;
    readonly entryIds: ReadonlyArray<string>;
    readonly hasEstimate: boolean;
  };
  readonly BodyAssessmentDeleted: {
    readonly assessmentId: string;
    readonly memberId: string;
    readonly deletedEntryIds: ReadonlyArray<string>;
  };
  /** References only: never a value of the profile. */
  readonly HealthProfileUpdated: { readonly memberId: string; readonly updatedBy: string; readonly updatedAt: string };
}

export type EventName = keyof EventDataMap;

export interface DomainEvent<N extends EventName = EventName> {
  readonly type: N;
  readonly major: 1;
  readonly eventId: string;
  /** `member/<memberId>` or `family/<familyId>` (custom exercises): the CloudEvent `subject`. */
  readonly subject: string;
  readonly aggregateId: string;
  readonly familyId: string;
  readonly occurredAt: string;
  readonly data: EventDataMap[N];
}

export type AnyDomainEvent = { [N in EventName]: DomainEvent<N> }[EventName];
