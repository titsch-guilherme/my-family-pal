import { isDeepStrictEqual } from 'node:util';
import type { CloudEvent } from '@mfp/contracts';
import type { AccessState, AnyDoc, DirectoryMember, DocKind, FamilyDirectory } from '../domain/model.ts';
import { revealOf } from '../domain/reveal.ts';
import { DirectoryConflictError, FamilyDeletedError, type ReadModelRepository, type WriteModelSource } from '../ports/read-model.ts';
import { SERVICE_SLUG } from '../service-info.ts';

export type ProjectionOutcome = 'applied' | 'skipped' | 'ignored';

const HEALTH = `mfp.${SERVICE_SLUG}.`;
const FAMILY = 'mfp.family.';

type Data = Readonly<Record<string, unknown>>;
type Ref = readonly [DocKind, string];

const str = (data: Data, key: string): string | undefined => (typeof data[key] === 'string' ? (data[key] as string) : undefined);
const strs = (data: Data, key: string): string[] => (Array.isArray(data[key]) ? (data[key] as unknown[]).filter((v): v is string => typeof v === 'string') : []);
const nameOf = (type: string): string => type.replace(/^mfp\.[a-z-]+\./, '').replace(/\.v\d+$/, '');

/** Documents an event touched, and the kinds of the member to re-read in full. */
const touched = (name: string, data: Data): { refs: Ref[]; memberKinds: DocKind[] } => {
  const ids = (kind: DocKind, ...values: Array<string | undefined>) => values.flatMap((v) => (v ? [[kind, v] as Ref] : []));
  switch (name) {
    case 'CustomExerciseCreated':
    case 'CustomExerciseUpdated':
      return { refs: ids('EXERCISE', str(data, 'exerciseId')), memberKinds: [] };
    case 'CustomExerciseDeleted':
      return { refs: [...ids('EXERCISE', str(data, 'exerciseId')), ...ids('VIDEO', str(data, 'exerciseId')), ...strs(data, 'removedFromWorkoutIds').map((id) => ['WORKOUT', id] as Ref)], memberKinds: [] };
    case 'ExerciseVideoSet':
      return { refs: ids('VIDEO', str(data, 'exerciseId')), memberKinds: [] };
    case 'WorkoutCreated':
    case 'WorkoutUpdated':
      return { refs: ids('WORKOUT', str(data, 'workoutId')), memberKinds: [] };
    case 'WorkoutDeleted':
      return { refs: ids('WORKOUT', str(data, 'workoutId')), memberKinds: ['PLAN'] };
    case 'WorkoutPlanSet':
      return { refs: ids('PLAN', str(data, 'planId'), str(data, 'deactivatedPlanId')), memberKinds: [] };
    case 'WorkoutPlanArchived':
    case 'WorkoutPlanDeleted':
      return { refs: ids('PLAN', str(data, 'planId')), memberKinds: [] };
    case 'WorkoutCopied':
      return { refs: [], memberKinds: ['WORKOUT', 'PLAN'] };
    case 'WorkoutSessionStarted':
    case 'WorkoutSessionUpdated':
    case 'WorkoutSessionDiscarded':
    case 'WorkoutSessionDeleted':
      return { refs: ids('SESSION', str(data, 'sessionId')), memberKinds: [] };
    case 'WorkoutSessionCompleted':
      return { refs: [...ids('SESSION', str(data, 'sessionId')), ...ids('WORKOUT', str(data, 'workoutId'))], memberKinds: ['PLAN'] };
    case 'GoalCreated':
    case 'GoalUpdated':
      return { refs: ids('GOAL', str(data, 'goalId')), memberKinds: [] };
    case 'GoalDeleted':
      return { refs: ids('GOAL', str(data, 'goalId')), memberKinds: ['ENTRY'] };
    case 'ProgressRecorded':
    case 'ProgressEntryUpdated':
      return { refs: ids('ENTRY', str(data, 'entryId')), memberKinds: [] };
    case 'ProgressEntryDeleted':
      return { refs: ids('ENTRY', str(data, 'entryId')), memberKinds: ['ASSESSMENT'] };
    case 'HealthProfileUpdated':
      return { refs: ids('PROFILE', str(data, 'memberId')), memberKinds: [] };
    case 'TrainingDefaultsSet':
      return { refs: ids('TRAININGDEFAULTS', str(data, 'memberId')), memberKinds: [] };
    case 'BodyAssessmentRecorded':
    case 'BodyAssessmentDeleted':
      return {
        refs: [...ids('ASSESSMENT', str(data, 'assessmentId')), ...[...strs(data, 'entryIds'), ...strs(data, 'deletedEntryIds')].map((id) => ['ENTRY', id] as Ref)],
        memberKinds: [],
      };
    default:
      return { refs: [], memberKinds: [] };
  }
};

/** Events that may change which plan a member follows: the log of the plans in force is copied before the plan (DEC-318). */
const CHANGES_THE_PLAN: ReadonlySet<string> = new Set(['WorkoutPlanSet', 'WorkoutPlanArchived', 'WorkoutDeleted', 'WorkoutCopied']);

/** Copy of the document with only its own fields (the source may carry storage attributes). */
const clean = (doc: AnyDoc): AnyDoc => {
  const { PK: _pk, SK: _sk, entity: _entity, ...rest } = doc as AnyDoc & Record<string, unknown>;
  return rest as unknown as AnyDoc;
};

const ACCESS_EVENTS: ReadonlySet<string> = new Set(['UserBlocked', 'UserUnblocked', 'FamilyBlocked', 'FamilyUnblocked']);

/** Blocks and unblocks (RN-BKO-ACAO-003): the older of two events never wins over the newer, whatever else changed meanwhile. */
const applyAccessEvent = (directory: FamilyDirectory, name: string, data: Data, at: string): FamilyDirectory | 'unchanged' => {
  const access = { blocked: name === 'UserBlocked' || name === 'FamilyBlocked', updatedAt: at };
  const isLate = (current: { readonly access?: AccessState | undefined }): boolean => (current.access?.updatedAt ?? '') > at;
  if (name === 'FamilyBlocked' || name === 'FamilyUnblocked') return isLate(directory) ? 'unchanged' : { ...directory, access };
  const member = directory.members.find((m) => m.memberId === str(data, 'memberId') && m.userId === str(data, 'userId'));
  if (!member || isLate(member)) return 'unchanged';
  return { ...directory, members: directory.members.map((m) => (m === member ? { ...m, access } : m)) };
};

/** Members of the family as this service needs them (RN-IDF-MEMBRO-012): kind, role, linked account and state. */
const applyFamilyEvent = (directory: FamilyDirectory, name: string, data: Data, at: string): FamilyDirectory | 'unchanged' => {
  if (ACCESS_EVENTS.has(name)) return applyAccessEvent(directory, name, data, at);
  const memberId = str(data, 'memberId');
  const current = memberId ? directory.members.find((m) => m.memberId === memberId) : undefined;
  if (current && current.updatedAt > at) return 'unchanged';
  const upsert = (patch: Partial<DirectoryMember>): FamilyDirectory => {
    const base: DirectoryMember = current ?? { memberId: memberId as string, kind: 'adult', role: null, userId: null, status: 'active', updatedAt: at };
    const next: DirectoryMember = { ...base, ...patch, updatedAt: at };
    return { ...directory, members: current ? directory.members.map((m) => (m === current ? next : m)) : [...directory.members, next] };
  };
  switch (name) {
    case 'MemberJoined': {
      const kind = str(data, 'kind') === 'dependent' ? 'dependent' : 'adult';
      const role = str(data, 'role');
      return upsert({ kind, role: kind === 'dependent' ? null : role === 'admin' ? 'admin' : 'member', userId: str(data, 'userId') ?? null, status: 'active' });
    }
    case 'AccountLinkedToMember': {
      const userId = str(data, 'userId') ?? null;
      // Another account starts clean; the same one, delivered again, keeps the block that came after it.
      return current ? upsert({ userId, ...(current.userId === userId || !current.access ? {} : { access: undefined }) }) : 'unchanged';
    }
    case 'AccountUnlinkedFromMember':
      return current ? upsert({ userId: null, ...(current.access ? { access: undefined } : {}) }) : 'unchanged';
    case 'DependentConvertedToAdult':
      return current ? upsert({ kind: 'adult', role: 'member', userId: str(data, 'userId') ?? current.userId }) : 'unchanged';
    case 'MemberRoleChanged':
      return current ? upsert({ role: str(data, 'role') === 'admin' ? 'admin' : 'member' }) : 'unchanged';
    case 'MemberRemoved':
    case 'MemberLeft':
      // Without the member yet (out-of-order delivery), a tombstone with the event time keeps an older MemberJoined
      // from bringing the member back as active (B8).
      return upsert({ ...(current ? {} : { kind: str(data, 'kind') === 'dependent' ? 'dependent' : 'adult' }), status: 'removed', userId: null });
    default:
      return 'unchanged';
  }
};

const MAX_ATTEMPTS = 3;

/**
 * Idempotent projector. Health events: re-reads from the write model the documents the event touched and moves the
 * read model forward (a deleted document leaves a tombstone), so duplicates and out-of-order deliveries converge on
 * the current state. Identity events (`mfp.family.*`): keeps the family projection used to authorize
 * and the reveals of the operators (RN-BKO-VISAO-005).
 */
export const createProjector = (read: ReadModelRepository, source: WriteModelSource) => {
  const resync = async (familyId: string, kind: DocKind, id: string) => {
    const doc = await source.get(familyId, kind, id);
    if (doc) await read.putIfNewer(clean(doc));
    else await read.remove(familyId, kind, id);
  };

  const resyncMemberKind = async (familyId: string, kind: DocKind, memberId: string) => {
    // The copies first: one made by another delivery between the two reads would look like a document that is gone.
    const stored = await read.list(familyId, kind, memberId);
    const current = await source.list(familyId, kind, memberId);
    for (const doc of current) await read.putIfNewer(clean(doc));
    for (const doc of stored) if (!current.some((d) => d.id === doc.id)) await read.remove(familyId, kind, doc.id);
  };

  const projectFamily = async (event: CloudEvent): Promise<ProjectionOutcome> => {
    const name = nameOf(event.type);
    const data = (event.data ?? {}) as Data;
    if (name === 'SensitiveDataRevealed') {
      const reveal = revealOf(event.familyid, data);
      if (!reveal) return 'ignored';
      await read.putReveal(reveal);
      return 'applied';
    }
    // The events of an account belong to no family; the ones that matter here say which one it is in.
    const familyId = str(data, 'familyId') ?? event.familyid;
    if (name === 'FamilyDeleted') {
      await read.deleteDirectory(familyId);
      return 'applied';
    }
    // The health profile leaves with the member (RN-SAU-PROGRESSO-011): its copy is removed from the read model, also when
    // the family went with them (one transaction) and that event came first.
    const memberId = str(data, 'memberId');
    const forgetProfile = async () => {
      if ((name === 'MemberRemoved' || name === 'MemberLeft') && memberId) await read.remove(familyId, 'PROFILE', memberId);
    };
    for (let attempt = 1; ; attempt += 1) {
      const stored = await read.getDirectory(familyId);
      const next = applyFamilyEvent(stored?.directory ?? { familyId, members: [] }, name, data, event.time ?? new Date(0).toISOString());
      if (next === 'unchanged') return 'ignored';
      const isKnown = isDeepStrictEqual(next, stored?.directory);
      try {
        if (!isKnown) await read.putDirectory(next, stored?.version);
        await forgetProfile();
        return isKnown ? 'skipped' : 'applied';
      } catch (error) {
        if (error instanceof FamilyDeletedError) {
          await forgetProfile();
          return 'skipped';
        }
        if (!(error instanceof DirectoryConflictError) || attempt >= MAX_ATTEMPTS) throw error;
      }
    }
  };

  return async (event: CloudEvent): Promise<ProjectionOutcome> => {
    if (event.type.startsWith(FAMILY)) return projectFamily(event);
    if (!event.type.startsWith(HEALTH)) return 'ignored';
    const data = (event.data ?? {}) as Data;
    const { refs, memberKinds } = touched(nameOf(event.type), data);
    if (refs.length === 0 && memberKinds.length === 0) return 'ignored';
    const memberId = str(data, 'memberId') ?? str(data, 'targetMemberId');
    if (memberId && CHANGES_THE_PLAN.has(nameOf(event.type))) {
      // Never removed: without a log yet there is nothing to copy, and a tombstone would refuse the one that comes later.
      const log = await source.get(event.familyid, 'PLANLOG', memberId);
      if (log) await read.putIfNewer(clean(log));
    }
    for (const [kind, id] of refs) await resync(event.familyid, kind, id);
    if (memberId) for (const kind of memberKinds) await resyncMemberKind(event.familyid, kind, memberId);
    return 'applied';
  };
};

export type Projector = ReturnType<typeof createProjector>;
