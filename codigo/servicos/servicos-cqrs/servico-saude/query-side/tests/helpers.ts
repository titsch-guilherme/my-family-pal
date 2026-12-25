import type { CloudEvent } from '@mfp/contracts';
import { expect } from 'vitest';
import { MemoryReadModel, MemoryWriteModelSource } from '../src/adapters/outbound/memory/memory-read-model.ts';
import type {
  AnyDoc,
  BodyAssessment,
  CustomExercise,
  ExerciseVideo,
  FamilyDirectory,
  Goal,
  HealthProfile,
  TrainingDefaults,
  Plan,
  PlanLog,
  PlanPeriod,
  ProgressEntry,
  Session,
  SessionExercise,
  SessionSet,
  Workout,
  WorkoutExercise,
} from '../src/domain/model.ts';
import { baseExercise } from '../src/domain/catalogs.ts';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import { createLocalContainer as createContainer } from '../src/main/local.ts';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';

/** "Today" of the prototypes (ART-DADOS-EXEMPLO): Tuesday, 8 December 2026. */
export const NOW = new Date('2026-12-08T12:00:00.000Z');
export const FAMILY = 'familia-guilherme';
export const THEO = 'theo';

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  writeTableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
};

export interface Persona {
  readonly userId: string;
  readonly type?: 'user' | 'assistant' | 'admin' | 'system';
}
export const PEOPLE = {
  guilherme: { userId: 'U-GUILHERME' },
  marina: { userId: 'U-MARINA' },
  lia: { userId: 'U-LIA' },
  outsider: { userId: 'U-OUTSIDER' },
} as const satisfies Record<string, Persona>;

const at = '2026-12-01T00:00:00.000Z';
/** Same family as the command side's tests (Guilherme admin, Marina adult, Lia dependent with account, Theo without). */
export const DIRECTORY: FamilyDirectory = {
  familyId: FAMILY,
  members: [
    { memberId: 'guilherme', kind: 'adult', role: 'admin', userId: 'U-GUILHERME', status: 'active', updatedAt: at },
    { memberId: 'marina', kind: 'adult', role: 'member', userId: 'U-MARINA', status: 'active', updatedAt: at },
    { memberId: 'lia', kind: 'dependent', role: null, userId: 'U-LIA', status: 'active', updatedAt: at },
    { memberId: THEO, kind: 'dependent', role: null, userId: null, status: 'active', updatedAt: at },
  ],
};

export const queryUrl = (name: string) => `/api/${SERVICE_SLUG}/v${API_MAJOR}/queries/${name}`;

let eventSeq = 0;
export const cloudEvent = (type: string, data: Record<string, unknown>, familyId = FAMILY, time = NOW.toISOString()): CloudEvent => ({
  specversion: '1.0',
  id: `EVT${String(++eventSeq).padStart(6, '0')}`,
  source: 'mfp/servico-saude',
  type,
  time,
  datacontenttype: 'application/json',
  subject: typeof data.memberId === 'string' ? `member/${data.memberId}` : `family/${familyId}`,
  familyid: familyId,
  aggregateid: 'x',
  correlationid: 'corr-1',
  actortype: 'user',
  data,
});

// --- document builders (the shapes the command side writes) --------------------------------------------------------

const base = <K extends AnyDoc['kind']>(kind: K, id: string, memberId: string | null) => ({ kind, id, familyId: FAMILY, memberId, version: 1 });

export const workout = (id: string, memberId: string, name: string, exercises: Array<Partial<WorkoutExercise> & { exerciseId: string }>, extra: Partial<Workout> = {}): Workout => ({
  ...base('WORKOUT', id, memberId),
  memberId,
  name,
  estimatedMinutes: null,
  exercises: exercises.map((e) => ({ sets: [{ reps: 10 }], restSeconds: 90, supersetGroup: null, ...e })),
  createdBy: memberId,
  updatedBy: memberId,
  createdAt: at,
  updatedAt: at,
  copiedFrom: null,
  copiedFromMemberId: null,
  ...extra,
});

export const plan = (id: string, memberId: string, extra: Partial<Plan>): Plan => ({
  ...base('PLAN', id, memberId),
  memberId,
  name: 'Plano',
  model: 'cycle',
  days: null,
  cycle: null,
  active: true,
  lastPosition: null,
  createdBy: memberId,
  createdAt: at,
  updatedAt: at,
  copiedFrom: null,
  ...extra,
});

/** Plans in force over time of a member, as the command side logs them. */
export const planLog = (memberId: string, periods: PlanPeriod[]): PlanLog => ({ ...base('PLANLOG', memberId, memberId), memberId, periods });

/** Sets done: `[load, reps]` pairs (load `null` for bodyweight). */
export const sets = (performedAt: string, ...values: Array<[number | null, number]>): SessionSet[] =>
  values.map(([load, reps], setIndex) => ({ setIndex, reps, ...(load !== null ? { loadKg: load } : {}), completedAt: performedAt }));

export const sessionExercise = (exerciseId: string, done: SessionSet[], extra: Partial<SessionExercise> = {}): SessionExercise => {
  const b = baseExercise(exerciseId);
  return {
    exerciseId,
    logType: b?.logType ?? 'weight_reps',
    equipment: b?.equipment ?? 'other',
    primaryMuscles: b?.primaryMuscles ?? [],
    secondaryMuscles: b?.secondaryMuscles ?? [],
    sets: done,
    targets: [],
    restSeconds: 90,
    supersetGroup: null,
    ...extra,
  };
};

export const session = (id: string, memberId: string, performedAt: string, exercises: SessionExercise[], extra: Partial<Session> = {}): Session => ({
  ...base('SESSION', id, memberId),
  memberId,
  status: 'completed',
  mode: 'guided',
  workoutId: null,
  workoutName: null,
  startedAt: performedAt,
  finishedAt: performedAt,
  performedAt,
  durationMinutes: 50,
  exercises,
  recordedBy: memberId,
  lastActivityAt: performedAt,
  revision: 1,
  planId: null,
  planPosition: null,
  createdAt: performedAt,
  ...extra,
});

export const goal = (id: string, memberId: string, extra: Partial<Goal> = {}): Goal => ({
  ...base('GOAL', id, memberId),
  memberId,
  type: 'body_weight',
  measureId: 'body-weight',
  performanceName: null,
  unit: 'kg',
  title: null,
  initialValue: 86,
  targetValue: 78,
  deadline: null,
  status: 'active',
  initialEntryId: `${id}-E0`,
  createdBy: memberId,
  createdAt: '2026-10-01T10:00:00.000Z',
  updatedAt: '2026-10-01T10:00:00.000Z',
  ...extra,
});

export const entry = (id: string, memberId: string, value: number, date: string, extra: Partial<ProgressEntry> = {}): ProgressEntry => ({
  ...base('ENTRY', id, memberId),
  memberId,
  measureId: 'body-weight',
  performanceName: null,
  unit: 'kg',
  value,
  date,
  source: 'manual',
  assessmentId: null,
  goalIds: [],
  createdBy: memberId,
  createdAt: `${date}T08:00:00.000Z`,
  editedBy: null,
  editedAt: null,
  ...extra,
});

export const assessment = (id: string, memberId: string, date: string, entryIds: string[], extra: Partial<BodyAssessment> = {}): BodyAssessment => ({
  ...base('ASSESSMENT', id, memberId),
  memberId,
  protocolId: null,
  date,
  entryIds,
  hasEstimate: false,
  createdBy: memberId,
  createdAt: `${date}T08:00:00.000Z`,
  ...extra,
});

export const customExercise = (id: string, name: string, extra: Partial<CustomExercise> = {}): CustomExercise => ({
  ...base('EXERCISE', id, null),
  memberId: null,
  name,
  primaryMuscles: ['quadriceps'],
  secondaryMuscles: [],
  equipment: 'other',
  logType: 'weight_reps',
  duplicatedFrom: null,
  createdBy: 'marina',
  createdAt: at,
  updatedAt: at,
  ...extra,
});

export const healthProfile = (memberId: string, extra: Partial<HealthProfile> = {}): HealthProfile => ({
  ...base('PROFILE', memberId, memberId),
  memberId,
  sex: null,
  birthDate: null,
  heightCm: null,
  activityLevel: null,
  restingEnergyKcal: null,
  updatedBy: memberId,
  updatedAt: '2026-12-08T10:00:00.000Z',
  ...extra,
});

/** The family's video of an exercise (`null`: it was taken out). */
export const exerciseVideo = (exerciseId: string, video: ExerciseVideo['video']): ExerciseVideo => ({
  ...base('VIDEO', exerciseId, null),
  video,
  updatedBy: video?.addedBy ?? 'guilherme',
  updatedAt: '2026-12-08T10:00:00.000Z',
});

export const trainingDefaults = (memberId: string, extra: Partial<TrainingDefaults> = {}): TrainingDefaults => ({
  ...base('TRAININGDEFAULTS', memberId, memberId),
  memberId,
  sets: 4,
  reps: 10,
  durationSeconds: 45,
  restSeconds: 120,
  updatedBy: memberId,
  updatedAt: '2026-12-08T10:00:00.000Z',
  ...extra,
});

/** Event that makes the projector re-read a document of the given kind. */
const eventFor = (doc: AnyDoc): [string, Record<string, unknown>] => {
  switch (doc.kind) {
    case 'EXERCISE': return ['CustomExerciseCreated', { exerciseId: doc.id, createdBy: doc.createdBy }];
    case 'WORKOUT': return ['WorkoutCreated', { workoutId: doc.id, memberId: doc.memberId }];
    case 'PLAN': return ['WorkoutPlanSet', { planId: doc.id, memberId: doc.memberId, model: doc.model, deactivatedPlanId: null }];
    case 'SESSION': return [doc.status === 'completed' ? 'WorkoutSessionCompleted' : 'WorkoutSessionStarted', { sessionId: doc.id, memberId: doc.memberId, workoutId: doc.workoutId }];
    case 'GOAL': return ['GoalCreated', { goalId: doc.id, memberId: doc.memberId }];
    case 'ENTRY': return ['ProgressRecorded', { entryId: doc.id, memberId: doc.memberId }];
    case 'ASSESSMENT': return ['BodyAssessmentRecorded', { assessmentId: doc.id, memberId: doc.memberId, entryIds: doc.entryIds }];
    case 'PLANLOG': return ['WorkoutPlanSet', { planId: 'none', memberId: doc.memberId, deactivatedPlanId: null }];
    case 'VIDEO': return ['ExerciseVideoSet', { exerciseId: doc.id }];
    case 'TRAININGDEFAULTS': return ['TrainingDefaultsSet', { memberId: doc.memberId, updatedBy: doc.updatedBy }];
    case 'PROFILE': return ['HealthProfileUpdated', { memberId: doc.memberId, updatedBy: doc.updatedBy, updatedAt: doc.updatedAt }];
  }
};

export const makeHarness = async () => {
  const read = new MemoryReadModel([DIRECTORY]);
  const source = new MemoryWriteModelSource();
  const clock = { current: new Date(NOW), now: () => new Date(clock.current) };
  /** Extra headers of every request (e.g. `x-time-zone`). */
  const headers: Record<string, string> = {};
  const container = await createContainer(testConfig, { read, source, clock });
  const app = buildApp(container);

  /** Writes documents as the command side would and delivers the matching event to the projector. */
  const save = async (...docs: AnyDoc[]) => {
    for (const doc of docs) {
      const current = source.docs.get(`${doc.familyId}|${doc.kind}|${doc.id}`);
      const stored = { ...doc, version: (current?.version ?? 0) + 1 } as AnyDoc;
      source.put(stored);
      const [name, data] = eventFor(stored);
      await container.project(cloudEvent(`mfp.health.${name}.v1`, data));
    }
  };

  const get = async <T = Record<string, unknown>>(who: Persona, name: string, params: Record<string, string | number> = {}, extra: Record<string, string> = {}) => {
    const qs = new URLSearchParams(Object.entries({ familyId: FAMILY, ...params }).map(([k, v]) => [k, String(v)])).toString();
    const res = await app.inject({
      method: 'GET',
      url: `${queryUrl(name)}?${qs}`,
      headers: { 'x-dev-actor': JSON.stringify({ userId: who.userId, memberships: { [FAMILY]: 'member' }, type: who.type ?? 'user' }), ...headers, ...extra },
    });
    return { status: res.statusCode, body: res.json() as T & { code?: string } };
  };

  const ok = async <T = Record<string, unknown>>(who: Persona, name: string, params: Record<string, string | number> = {}, headers: Record<string, string> = {}): Promise<T> => {
    const reply = await get<T>(who, name, params, headers);
    expect(reply.status, `${name}: ${JSON.stringify(reply.body)}`).toBe(200);
    return reply.body;
  };

  const refused = async (who: Persona, name: string, params: Record<string, string | number>, status = 403) => {
    const reply = await get(who, name, params);
    expect(reply.status, `${name}: ${JSON.stringify(reply.body)}`).toBe(status);
    return reply.body.code;
  };

  return { app, read, source, clock, headers, container, save, get, ok, refused };
};

export type Harness = Awaited<ReturnType<typeof makeHarness>>;
