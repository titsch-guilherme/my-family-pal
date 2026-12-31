// What happened to a family and to its accounts (RN-BKO-VISAO-006): the fact, who did it and when. An entry is built from
// ids only, so neither the value of a sensitive field nor a name can reach it.

export const ENTRY_TYPES = ['account', 'family', 'nutrition', 'health', 'team'] as const;
export type EntryType = (typeof ENTRY_TYPES)[number];
export type DomainEntryType = Exclude<EntryType, 'team'>;

export const TIMELINE_MONTHS = 12;

export const timelineStart = (now: Date): Date => {
  const start = new Date(now);
  start.setUTCMonth(start.getUTCMonth() - TIMELINE_MONTHS);
  return start;
};

export interface TimelineEntry {
  readonly id: string;
  /** ISO 8601 in UTC with milliseconds: the entries sort by it as text. */
  readonly at: string;
  readonly type: DomainEntryType;
  /** Name of the domain event, or `SignedIn`. */
  readonly event: string;
  readonly actorType: 'user' | 'assistant' | 'system';
  readonly actorId?: string;
  readonly memberId?: string;
  /** App client of a sign-in. */
  readonly clientId?: string;
}

/** A family, or an account: its sign-ins and what happened to it outside of a family. */
export type TimelineOwner = { readonly familyId: string } | { readonly userId: string };

const EVENTS: Readonly<Record<DomainEntryType, readonly string[]>> = {
  account: [
    'UserAccountRegistered', 'UserTermsAccepted', 'UserPreferencesUpdated', 'InviteCreated', 'InviteAccepted', 'InviteRevoked', 'InviteExpired',
    'AccountLinkedToMember', 'AccountUnlinkedFromMember', 'McpNoticeAccepted', 'McpNoticeWithdrawn', 'McpClientDisconnected',
  ],
  family: [
    'FamilyCreated', 'FamilyRenamed', 'DependentAdded', 'DependentConvertedToAdult', 'MemberJoined', 'MemberProfileUpdated', 'MemberRoleChanged',
    'MemberRemoved', 'MemberLeft',
  ],
  nutrition: [
    'DiaryEntriesLogged', 'DiaryEntryUpdated', 'DiaryEntryDeleted', 'DietaryRestrictionsSet', 'MacroTargetsSet', 'MacroTargetsDeleted', 'FoodCreated',
    'FoodUpdated', 'FoodDeleted', 'RecipeCreated', 'RecipeUpdated', 'RecipeDeleted', 'WeeklyMenuGenerated', 'WeeklyMenuUpdated', 'WeeklyMenuApproved',
    'WeeklyMenuDiscarded',
  ],
  health: [
    'HealthProfileUpdated', 'BodyAssessmentRecorded', 'BodyAssessmentDeleted', 'ProgressRecorded', 'ProgressEntryUpdated', 'ProgressEntryDeleted',
    'GoalCreated', 'GoalUpdated', 'GoalDeleted', 'WorkoutPlanSet', 'WorkoutPlanArchived', 'WorkoutPlanDeleted', 'WorkoutCreated', 'WorkoutUpdated',
    'WorkoutDeleted', 'WorkoutCopied', 'WorkoutSessionStarted', 'WorkoutSessionCompleted', 'WorkoutSessionUpdated', 'WorkoutSessionDiscarded',
    'WorkoutSessionDeleted', 'CustomExerciseCreated', 'CustomExerciseUpdated', 'CustomExerciseDeleted', 'TrainingDefaultsSet',
  ],
};
const TYPE_OF = new Map(
  Object.entries(EVENTS).flatMap(([type, names]) => names.map((name) => [name, type as DomainEntryType] as const)),
);

/** Preferences of a screen and what the timeline has no words for yet; the end of an account or family erases its timeline. */
export const LEFT_OUT: readonly string[] = [
  'FavoriteItemSet', 'FoodMenuMealsSet', 'DailyFoodSet', 'ShoppingListUpdated', 'ExerciseVideoSet', 'MenuSetupGuideDismissed', 'MenuWarningsDismissed', 'FamilyDeleted', 'UserAccountDeleted',
  'McpClientConnected', 'McpClientAllowed',
  // From the trail, also when it was the system.
  'MemberMcpAccessGranted', 'MemberMcpAccessRevoked',
];

/** What the timeline reads of the event of a service. */
export interface ServiceEvent {
  readonly id: string;
  readonly type: string;
  readonly time: string;
  readonly actortype: TimelineEntry['actorType'] | 'admin';
  readonly actorid?: string | undefined;
  readonly data?: unknown;
}

export const eventName = (event: Pick<ServiceEvent, 'type'>): string => event.type.split('.')[2] ?? '';

/** `undefined` for an event the timeline leaves out. What an operator does comes from the trail, with its reason. */
export const entryOf = (event: ServiceEvent): TimelineEntry | undefined => {
  const name = eventName(event);
  const type = TYPE_OF.get(name);
  if (!type || event.actortype === 'admin') return undefined;
  const { memberId, targetMemberId } = (event.data ?? {}) as { readonly memberId?: string; readonly targetMemberId?: string };
  const subject = memberId ?? targetMemberId;
  return {
    id: event.id,
    at: new Date(event.time).toISOString(),
    type,
    event: name,
    actorType: event.actortype,
    ...(event.actorid ? { actorId: event.actorid } : {}),
    ...(subject ? { memberId: subject } : {}),
  };
};
