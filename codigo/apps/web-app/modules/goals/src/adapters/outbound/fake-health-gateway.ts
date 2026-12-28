// Fake HealthGateway (dev with `dev.fakeAdapters`, standalone and tests): the data of the approved prototypes
// (05-design/telas/3-aprovado/saude-e-exercicios/{Objetivos,Progresso,AvaliacaoCorporal}): Guilherme ("Você"),
// Marina and the dependent Theo, "today" 8 Dec 2026 (r09: no data after it), the weight series 86,0 → 81,4 kg. Synthetic data only.
// A `variant` reproduces a prototype state that needs other data (see `variantOf`).
// Like the service, it refuses what the contract refuses (400 validation-failed) instead of fixing the input.

import type { Call, EntryChanges, GoalChanges, HealthGateway, HistoryQuery } from '../../domain/health-gateway.ts';
import {
  ADULT_AGE,
  ageOn,
  entryKey,
  estimateBodyFat,
  goalKey,
  latestOf,
  progressOf,
  type Goal,
  type GoalStatus,
  type GoalType,
  type Household,
  type Member,
  type NewAssessment,
  type NewEntry,
  type NewGoal,
  type ProgressEntry,
  type AssessmentProtocolId,
  type BodyAssessmentSummary,
  type HealthProfile,
  type HealthProfileChanges,
} from '../../domain/health.ts';

/** UTC instant of a local date and time (the contract's createdAt/statusChangedAt, DEC-050). */
const instant = (date: string, time = '12:00'): string => new Date(`${date}T${time}:00`).toISOString();
import { BODY_FAT, BODY_WEIGHT, measureById, protocolById } from '../../domain/measures.ts';

export const FAMILY_ID = 'f-1';
export const GUILHERME = 'm-guilherme';
export const MARINA = 'm-marina';
export const THEO = 'm-theo';
export const TODAY = '2026-12-08';

/** Prototype states that need data other than the default. */
export type FakeVariant = 'default' | 'noWaistGoal' | 'singleWeight' | 'waistStartOnly' | 'theoViewer' | 'marinaViewer' | 'error';

interface StoredGoal {
  readonly goalId: string;
  readonly memberId: string;
  readonly type: GoalType;
  readonly measureId: string | null;
  readonly performanceName: string | null;
  readonly unit: string;
  title: string;
  targetValue: number;
  deadline: string | null;
  status: GoalStatus;
  statusChangedAt: string | null;
  createdAt: string;
  readonly initialEntryId?: string;
  /** Frozen values of a goal that is no longer active and has no entries here. */
  readonly snapshot?: { readonly initialValue: number; readonly currentValue: number };
}

export interface FakeState {
  viewerMemberId: string;
  members: Member[];
  goals: StoredGoal[];
  entries: (ProgressEntry & { memberId: string })[];
  /** Health profile of each adult who has one (RN-SAU-PROGRESSO-011). */
  profiles: Map<string, HealthProfile>;
  /** Protocol of each body assessment (QRY-ListBodyAssessments). */
  assessments: Map<string, AssessmentProtocolId | null>;
  today: string;
  /** Next id suffix. */
  seq: number;
  /** Fail every call (the error states). */
  failing: boolean;
}

const member = (memberId: string, displayName: string, kind: Member['kind'], extra: Partial<Member> = {}): Member => ({
  memberId,
  displayName,
  kind,
  hasLinkedAccount: kind === 'adult',
  isGuardianOf: false,
  ...extra,
});

type Seed = Omit<ProgressEntry, 'entryId' | 'source' | 'createdBy' | 'unit'> & { readonly by?: string; readonly unit?: string; readonly source?: ProgressEntry['source']; /** Local time it was recorded (createdAt). */ readonly at?: string };

export function createFakeState(variant: FakeVariant = 'default'): FakeState {
  const state: FakeState = {
    viewerMemberId: variant === 'theoViewer' ? THEO : variant === 'marinaViewer' ? MARINA : GUILHERME,
    members: [
      member(GUILHERME, 'Guilherme', 'adult'),
      member(MARINA, 'Marina', 'adult'),
      member(THEO, 'Theo', 'dependent', { hasLinkedAccount: true, isGuardianOf: variant !== 'theoViewer' }),
    ],
    goals: [],
    entries: [],
    // Guilherme's profile: male, born 14 Mar 1996 (AvaliacaoCorporal, estado perfil; RF-SAU-PROGRESSO-008 C03). Marina has none.
    profiles: new Map([[GUILHERME, { ...emptyProfile(GUILHERME), sex: 'male', birthDate: '1996-03-14', updatedAt: instant('2026-12-08') }]]),
    assessments: new Map([['a-1', 'jackson-pollock-3-male']]),
    today: TODAY,
    seq: 1,
    failing: variant === 'error',
  };
  const add = (memberId: string, seeds: ReadonlyArray<Seed>) => {
    for (const s of seeds) {
      const measure = measureById(s.measureId);
      const { at, by: _by, ...seed } = s;
      state.entries.push({
        ...seed,
        createdAt: instant(s.date, at),
        editedAt: null,
        entryId: `e-${state.seq++}`,
        memberId,
        unit: s.unit ?? measure?.unit ?? '',
        source: s.source ?? 'manual',
        createdBy: s.by ?? GUILHERME,
      });
    }
  };
  const goal = (g: Omit<StoredGoal, 'statusChangedAt' | 'status' | 'deadline'> & Partial<Pick<StoredGoal, 'status' | 'statusChangedAt' | 'deadline'>>) =>
    state.goals.push({ status: 'active', statusChangedAt: null, deadline: null, ...g });

  const w = (date: string, value: number, extra: Partial<Seed> = {}): Seed => ({ measureId: BODY_WEIGHT, date, value, ...extra });
  // Weight: the goal "Chegar a 78 kg" started at 86,0 kg on 6 Oct, ten entries (Progresso, estado objetivo).
  if (variant === 'singleWeight') {
    add(GUILHERME, [w(TODAY, 85.4)]);
    goal({ goalId: 'g-weight', memberId: GUILHERME, type: 'body_weight', measureId: BODY_WEIGHT, performanceName: null, unit: 'kg', title: 'Chegar a 78 kg', targetValue: 78, deadline: '2027-03-31', createdAt: TODAY });
  } else {
    add(GUILHERME, [
      w('2026-10-06', 86.0),
      w('2026-10-13', 85.4),
      w('2026-10-20', 85.1),
      w('2026-10-27', 84.3),
      w('2026-11-03', 84.0),
      w('2026-11-10', 83.2),
      w('2026-11-17', 82.9, { note: 'depois do feriado' }),
      w('2026-11-24', 82.1),
      w('2026-12-01', 81.6, { by: MARINA, at: '07:42' }),
      w('2026-12-08', 81.4),
    ]);
    goal({ goalId: 'g-weight', memberId: GUILHERME, type: 'body_weight', measureId: BODY_WEIGHT, performanceName: null, unit: 'kg', title: 'Chegar a 78 kg', targetValue: 78, deadline: '2027-03-31', createdAt: '2026-10-06' });
  }

  const perf = (performanceName: string, unit: string, date: string, value: number, extra: Partial<Seed> = {}): Seed => ({ performanceName, unit, date, value, ...extra });
  add(GUILHERME, [perf('Nadar 1.500 m', 'min', '2026-09-15', 38), perf('Nadar 1.500 m', 'min', '2026-10-20', 35.2), perf('Nadar 1.500 m', 'min', '2026-12-02', 33.5)]);
  goal({ goalId: 'g-swim1500', memberId: GUILHERME, type: 'performance', measureId: null, performanceName: 'Nadar 1.500 m', unit: 'min', title: 'Nadar 1.500 m em 30 min', targetValue: 30, createdAt: '2026-09-15' });

  // Waist: three entries (5 Nov, 19 Nov, 3 Dec). With `noWaistGoal` they have no goal yet (criarMedida, semObjetivo).
  const waist = (date: string, value: number, extra: Partial<Seed> = {}): Seed => ({ measureId: 'circumference-waist', date, value, ...extra });
  // The goal starts at the latest one (90,5 cm on 3 Dec), so only its start entry counts (r09: 0%, excluirSimples).
  add(GUILHERME, [waist('2026-11-05', 92.0), waist('2026-11-19', 91.2), waist('2026-12-03', 90.5)]);
  if (variant !== 'noWaistGoal') {
    goal({ goalId: 'g-waist', memberId: GUILHERME, type: 'body_measure', measureId: 'circumference-waist', performanceName: null, unit: 'cm', title: 'Reduzir a cintura para 86 cm', targetValue: 86, deadline: '2027-02-28', createdAt: '2026-12-03' });
  }

  add(GUILHERME, [perf('Nado contínuo', 'm', '2026-09-01', 1200), perf('Nado contínuo', 'm', '2026-10-15', 1600), perf('Nado contínuo', 'm', '2026-12-05', 2000)]);
  goal({ goalId: 'g-swim2k', memberId: GUILHERME, type: 'performance', measureId: null, performanceName: 'Nado contínuo', unit: 'm', title: 'Nadar 2 km contínuos', targetValue: 2000, createdAt: '2026-09-01' });

  // Completed and archived goals (Objetivos, estados concluidos e arquivados): values frozen when they left the list.
  goal({ goalId: 'g-weight82', memberId: GUILHERME, type: 'body_weight', measureId: BODY_WEIGHT, performanceName: null, unit: 'kg', title: 'Chegar a 82 kg', targetValue: 82, status: 'completed', statusChangedAt: '2026-11-20', createdAt: '2026-06-02', snapshot: { initialValue: 84, currentValue: 81.9 } });
  goal({ goalId: 'g-bench', memberId: GUILHERME, type: 'performance', measureId: null, performanceName: 'Supino', unit: 'kg', title: 'Supino com 80 kg', targetValue: 80, status: 'archived', statusChangedAt: '2026-10-02', createdAt: '2026-05-10', snapshot: { initialValue: 60, currentValue: 70 } });

  // Single measures of 3 Dec and the 3-skinfold assessment of 8 Dec with its estimated body fat (Progresso, medidas).
  add(GUILHERME, [
    { measureId: 'circumference-arm-flexed-right', date: '2026-12-03', value: 38.0 },
    { measureId: 'circumference-thigh-right', date: '2026-12-03', value: 58.5 },
    { measureId: 'skinfold-chest', date: '2026-12-08', value: 12.0, source: 'assessment', assessmentId: 'a-1' },
    { measureId: 'skinfold-abdominal', date: '2026-12-08', value: 22.5, source: 'assessment', assessmentId: 'a-1' },
    { measureId: 'skinfold-thigh', date: '2026-12-08', value: 15.0, source: 'assessment', assessmentId: 'a-1' },
    { measureId: BODY_FAT, date: '2026-12-08', value: 14.9, source: 'estimated_from_skinfolds', assessmentId: 'a-1' },
  ]);

  // Theo: "Nadar 50 m contínuos", recorded by his guardian (Progresso, estado dependente).
  {
    add(THEO, [perf('Nado contínuo', 'm', '2026-10-18', 25), perf('Nado contínuo', 'm', '2026-11-08', 30), perf('Nado contínuo', 'm', '2026-11-29', 30), perf('Nado contínuo', 'm', '2026-12-06', 35)]);
    goal({ goalId: 'g-theo-swim', memberId: THEO, type: 'performance', measureId: null, performanceName: 'Nado contínuo', unit: 'm', title: 'Nadar 50 m contínuos', targetValue: 50, createdAt: '2026-10-18' });
  }
  return state;
}

const httpError = (status: number, code: string) => Object.assign(new Error(code), { status, code });

export function emptyProfile(memberId: string): HealthProfile {
  return { memberId, sex: null, birthDate: null, heightCm: null, activityLevel: null, restingEnergyKcal: null, updatedAt: null };
}

// ------------------------------------------------------------------- What the contract refuses (400)

const PROTOCOLS: ReadonlyArray<AssessmentProtocolId | null> = ['jackson-pollock-3-male', 'jackson-pollock-3-female', 'jackson-pollock-7', 'circumferences-full', null];
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
const isSex = (v: unknown) => v === 'male' || v === 'female';
const hundredths = (v: number) => Math.abs(Math.round(v * 100) - v * 100) < 1e-6;
const onlyKeys = (o: object, keys: ReadonlyArray<string>) => Object.keys(o).every((k) => keys.includes(k));
const refuse = (ok: boolean) => {
  if (!ok) throw httpError(400, 'validation-failed');
};

/** CMD-RecordBodyAssessment body checks (protocolId enum, 1–25 measures, estimateInputs { sex, birthDate }). */
function checkAssessment(input: NewAssessment): void {
  refuse(onlyKeys(input, ['assessmentId', 'memberId', 'protocolId', 'date', 'measures', 'estimateInputs', 'note']));
  refuse(PROTOCOLS.includes(input.protocolId) && isDate(input.date) && Array.isArray(input.measures) && input.measures.length >= 1 && input.measures.length <= 25);
  for (const m of input.measures) refuse(onlyKeys(m, ['measureId', 'value']) && typeof m.measureId === 'string' && m.measureId.length > 0 && typeof m.value === 'number' && m.value > 0 && m.value <= 100000 && hundredths(m.value));
  const inputs = input.estimateInputs;
  if (inputs !== undefined) refuse(typeof inputs === 'object' && inputs !== null && onlyKeys(inputs, ['sex', 'birthDate']) && isSex(inputs.sex) && isDate(inputs.birthDate));
  refuse(input.note === undefined || (typeof input.note === 'string' && input.note.length <= 200));
}

/** CMD-UpdateHealthProfile body checks (each field optional; null clears it). */
function checkProfileChanges(changes: HealthProfileChanges): void {
  const c = changes as Record<string, unknown>;
  refuse(onlyKeys(changes, ['sex', 'birthDate', 'heightCm', 'activityLevel', 'restingEnergyKcal']));
  const nullable = (key: string, ok: (v: unknown) => boolean) => refuse(c[key] === undefined || c[key] === null || ok(c[key]));
  nullable('sex', isSex);
  nullable('birthDate', isDate);
  nullable('heightCm', (v) => typeof v === 'number' && v >= 50 && v <= 272);
  nullable('activityLevel', (v) => typeof v === 'string' && v.length > 0 && v.length <= 32);
  nullable('restingEnergyKcal', (v) => Number.isInteger(v) && (v as number) >= 500 && (v as number) <= 10000);
}

/** Every entry of the goal's measure for the member, including those before it started (RF-SAU-PROGRESSO-005). */
const historyOf = (state: FakeState, g: StoredGoal) => state.entries.filter((e) => e.memberId === g.memberId && entryKey(e) === goalKey(g));

/** Entries that count for the goal: from its start entry on (RN-SAU-OBJETIVO-003). */
const goalEntries = (state: FakeState, g: StoredGoal) => (g.snapshot ? [] : historyOf(state, g).filter((e) => e.date >= g.createdAt));

/** The start entry of a goal: the one it was created with, or the oldest from its creation date. */
const startOf = (state: FakeState, g: StoredGoal): ProgressEntry | undefined =>
  goalEntries(state, g).find((e) => e.entryId === g.initialEntryId) ?? goalEntries(state, g).reduce<ProgressEntry | undefined>((a, e) => (!a || e.date < a.date ? e : a), undefined);

const initialIds = (state: FakeState): Set<string> => new Set(state.goals.flatMap((g) => startOf(state, g)?.entryId ?? []));

const flagged = (state: FakeState, items: ReadonlyArray<ProgressEntry>, goal?: StoredGoal): ProgressEntry[] => {
  const ids = initialIds(state);
  if (!goal) return items.map((e) => ({ ...e, isGoalInitial: ids.has(e.entryId) }));
  const own = startOf(state, goal)?.entryId;
  return items.map((e) => ({ ...e, isGoalInitial: e.entryId === own, ...(e.entryId !== own && ids.has(e.entryId) ? { isOtherGoalInitial: true } : {}) }));
};

export function toGoal(state: FakeState, g: StoredGoal): Goal {
  const entries = goalEntries(state, g);
  const start = startOf(state, g);
  const initial = g.snapshot?.initialValue ?? start?.value ?? g.targetValue;
  const current = g.snapshot?.currentValue ?? latestOf(entries)?.value ?? initial;
  return {
    goalId: g.goalId,
    memberId: g.memberId,
    type: g.type,
    measureId: g.measureId,
    performanceName: g.performanceName,
    unit: g.unit,
    title: g.title,
    initialValue: initial,
    targetValue: g.targetValue,
    currentValue: current,
    ...progressOf(initial, current, g.targetValue),
    deadline: g.deadline,
    status: g.status,
    entryCount: entries.length,
    createdAt: instant(g.createdAt),
    statusChangedAt: g.statusChangedAt ? instant(g.statusChangedAt) : null,
  };
}

/** Fake gateway over `state`; `delay` (ms) simulates the network in dev. */
export function createFakeHealthGateway(state: FakeState = createFakeState(), delay = 0): HealthGateway {
  const wait = async (call?: Call) => {
    if (delay) await new Promise((r) => setTimeout(r, delay));
    if (call?.signal?.aborted) throw httpError(499, 'aborted');
    if (state.failing) throw httpError(503, 'unavailable');
  };
  const findGoal = (goalId: string) => state.goals.find((g) => g.goalId === goalId) ?? (() => { throw httpError(404, 'goal_not_found'); })();
  const findEntry = (entryId: string) => state.entries.find((e) => e.entryId === entryId) ?? (() => { throw httpError(404, 'entry_not_found'); })();
  const viewer = () => state.members.find((m) => m.memberId === state.viewerMemberId)!;
  const isDependent = (memberId: string) => state.members.find((m) => m.memberId === memberId)?.kind === 'dependent';
  /** Every active adult manages every member of the family (DIV-015); a dependent only records his own data. */
  const assertCanWrite = (memberId: string, fix = false) => {
    const me = viewer();
    if (!state.members.some((m) => m.memberId === memberId)) throw httpError(403, 'forbidden');
    if (me.kind === 'dependent' && (memberId !== me.memberId || fix)) throw httpError(403, 'forbidden');
  };
  const saveProfile = (memberId: string, changes: HealthProfileChanges) => {
    const current = state.profiles.get(memberId) ?? emptyProfile(memberId);
    const defined = Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined));
    state.profiles.set(memberId, { ...current, ...defined, updatedAt: new Date().toISOString() });
  };

  return {
    today: () => state.today,
    async getHousehold(call) {
      await wait(call);
      const me = viewer();
      const household: Household = { familyId: FAMILY_ID, viewerMemberId: me.memberId, viewerKind: me.kind, members: state.members };
      return household;
    },
    async listGoals(memberId, status, call) {
      await wait(call);
      return state.goals.filter((g) => g.memberId === memberId && (!status || g.status === status)).map((g) => toGoal(state, g));
    },
    async getGoal(goalId, call) {
      await wait(call);
      return toGoal(state, findGoal(goalId));
    },
    async getProgressHistory(query: HistoryQuery, call) {
      await wait(call);
      let items = state.entries.filter((e) => e.memberId === query.memberId);
      let targetValue: number | null = null;
      if (query.goalId) {
        const g = findGoal(query.goalId);
        items = historyOf(state, g);
        targetValue = g.targetValue;
      }
      if (query.measureId) items = items.filter((e) => e.measureId === query.measureId);
      if (query.performanceName) items = items.filter((e) => e.performanceName === query.performanceName);
      if (query.from) items = items.filter((e) => e.date >= query.from!);
      if (query.to) items = items.filter((e) => e.date <= query.to!);
      return { items: flagged(state, [...items].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)), query.goalId ? findGoal(query.goalId) : undefined), targetValue };
    },
    async createGoal(input: NewGoal) {
      await wait();
      assertCanWrite(input.memberId);
      const key = entryKey(input);
      const previous = latestOf(state.entries.filter((e) => e.memberId === input.memberId && entryKey(e) === key));
      // The start value is the first entry of the goal (RN-SAU-OBJETIVO-003); an unchanged latest entry is reused.
      const reuse = previous && previous.value === input.initialValue;
      const createdAt = reuse ? previous.date : state.today;
      const initialEntryId = reuse ? previous.entryId : `e-${state.seq++}`;
      if (!reuse) {
        state.entries.push({ entryId: initialEntryId, memberId: input.memberId, measureId: input.measureId ?? null, performanceName: input.performanceName ?? null, value: input.initialValue, unit: input.unit, date: state.today, source: 'manual', createdBy: state.viewerMemberId, createdAt: new Date().toISOString(), editedAt: null });
      }
      const goalId = `g-${state.seq++}`;
      state.goals.push({ goalId, memberId: input.memberId, type: input.type, measureId: input.measureId ?? null, performanceName: input.performanceName ?? null, unit: input.unit, title: input.title, targetValue: input.targetValue, deadline: input.deadline ?? null, status: 'active', statusChangedAt: null, createdAt, initialEntryId });
      return { goalId };
    },
    async updateGoal(goalId, changes: GoalChanges) {
      await wait();
      const g = findGoal(goalId);
      assertCanWrite(g.memberId);
      if (changes.title !== undefined) g.title = changes.title;
      if (changes.targetValue !== undefined) g.targetValue = changes.targetValue;
      if (changes.deadline !== undefined) g.deadline = changes.deadline;
      if (changes.status !== undefined && changes.status !== g.status) {
        g.status = changes.status;
        g.statusChangedAt = changes.status === 'active' ? null : state.today;
      }
    },
    async deleteGoal(goalId) {
      await wait();
      const g = findGoal(goalId);
      assertCanWrite(g.memberId);
      const own = new Set(goalEntries(state, g).map((e) => e.entryId));
      state.entries = state.entries.filter((e) => !own.has(e.entryId));
      state.goals = state.goals.filter((x) => x.goalId !== goalId);
    },
    async recordProgress(input: NewEntry) {
      await wait();
      assertCanWrite(input.memberId);
      state.entries.push({
        entryId: `e-${state.seq++}`,
        memberId: input.memberId,
        measureId: input.measureId ?? null,
        performanceName: input.performanceName ?? null,
        value: input.value,
        unit: input.unit ?? measureById(input.measureId)?.unit ?? '',
        date: input.date,
        note: input.note ?? null,
        source: 'manual',
        createdBy: state.viewerMemberId,
        createdAt: new Date().toISOString(),
        editedAt: null,
      });
    },
    async updateProgressEntry(entryId, changes: EntryChanges) {
      await wait();
      const e = findEntry(entryId);
      assertCanWrite(e.memberId, true);
      const i = state.entries.indexOf(e);
      state.entries[i] = { ...e, ...(changes.value !== undefined ? { value: changes.value } : {}), ...(changes.date !== undefined ? { date: changes.date } : {}), ...(changes.note !== undefined ? { note: changes.note } : {}), editedBy: state.viewerMemberId, editedAt: new Date().toISOString() };
    },
    async deleteProgressEntry(entryId) {
      await wait();
      const e = findEntry(entryId);
      assertCanWrite(e.memberId, true);
      if (initialIds(state).has(entryId)) throw httpError(409, 'goal_initial_entry');
      state.entries = state.entries.filter((x) => x.entryId !== entryId);
    },
    async getHealthProfile(memberId, call) {
      await wait(call);
      if (!state.members.some((m) => m.memberId === memberId)) throw httpError(403, 'forbidden');
      if (isDependent(memberId)) throw httpError(422, 'dependent-no-health-profile');
      return state.profiles.get(memberId) ?? emptyProfile(memberId);
    },
    async updateHealthProfile(memberId, changes) {
      await wait();
      checkProfileChanges(changes);
      assertCanWrite(memberId);
      if (isDependent(memberId)) throw httpError(422, 'dependent-no-health-profile');
      if (changes.birthDate && changes.birthDate > state.today) throw httpError(422, 'future-date');
      saveProfile(memberId, changes);
    },
    async recordBodyAssessment(input: NewAssessment) {
      await wait();
      checkAssessment(input);
      assertCanWrite(input.memberId);
      if (input.date > state.today) throw httpError(422, 'future-date');
      const inputs = input.estimateInputs;
      if (inputs) {
        if (isDependent(input.memberId)) throw httpError(422, 'dependent-no-health-profile');
        if (inputs.birthDate > state.today) throw httpError(422, 'future-date');
        if (ageOn(inputs.birthDate, input.date) < ADULT_AGE) throw httpError(422, 'estimate-adult-only');
        // Sex and date of birth go into the health profile with the assessment (RN-SAU-PROGRESSO-011).
        saveProfile(input.memberId, inputs);
      }
      for (const m of input.measures) {
        state.entries.push({ entryId: `e-${state.seq++}`, memberId: input.memberId, measureId: m.measureId, value: m.value, unit: measureById(m.measureId)?.unit ?? '', date: input.date, source: 'assessment', assessmentId: input.assessmentId, createdBy: state.viewerMemberId, createdAt: new Date().toISOString(), editedAt: null });
      }
      state.assessments.set(input.assessmentId, input.protocolId);
      // Without estimateInputs the estimate uses the profile; missing sex or date of birth saves the skinfolds alone.
      const protocol = input.protocolId ? protocolById(input.protocolId) : undefined;
      const profile = isDependent(input.memberId) ? undefined : state.profiles.get(input.memberId);
      const estimate =
        protocol && input.protocolId && profile?.sex && profile.birthDate
          ? estimateBodyFat(input.protocolId, protocol.measures.map((id) => input.measures.find((m) => m.measureId === id)?.value ?? 0), profile.sex, ageOn(profile.birthDate, input.date))
          : null;
      if (estimate !== null) {
        state.entries.push({ entryId: `e-${state.seq++}`, memberId: input.memberId, measureId: BODY_FAT, value: estimate, unit: 'percent', date: input.date, source: 'estimated_from_skinfolds', assessmentId: input.assessmentId, createdBy: state.viewerMemberId, createdAt: new Date().toISOString(), editedAt: null });
      }
    },
    async deleteBodyAssessment(assessmentId) {
      await wait();
      const own = state.entries.filter((e) => e.assessmentId === assessmentId);
      if (own[0]) assertCanWrite(own[0].memberId);
      state.entries = state.entries.filter((e) => e.assessmentId !== assessmentId);
      state.assessments.delete(assessmentId);
    },
    async listBodyAssessments(memberId, call) {
      await wait(call);
      const byId = new Map<string, (ProgressEntry & { memberId: string })[]>();
      for (const e of state.entries) if (e.memberId === memberId && e.assessmentId) byId.set(e.assessmentId, [...(byId.get(e.assessmentId) ?? []), e]);
      const items: BodyAssessmentSummary[] = [...byId].map(([assessmentId, own]) => ({
        assessmentId,
        date: own[0]!.date,
        protocolId: state.assessments.get(assessmentId) ?? null,
        measureCount: own.filter((e) => e.source !== 'estimated_from_skinfolds').length,
        estimatedBodyFatPercent: own.find((e) => e.source === 'estimated_from_skinfolds')?.value ?? null,
      }));
      return items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    },
  };
}
