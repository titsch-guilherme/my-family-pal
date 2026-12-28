import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { assertAccess, type Access } from './access.ts';
import { BODY_FAT, BODY_WEIGHT, measure, protocol, type Measure } from './catalogs.ts';
import type {
  BodyAssessment,
  DirectoryMember,
  EntrySource,
  FamilyDirectory,
  Goal,
  GoalStatus,
  GoalType,
  ProgressEntry,
} from './model.ts';
import { statusChangedAtOf } from './model.ts';
import { ageOn } from './local-date.ts';
import { missingForEstimate, writeProfile } from './profile.ts';
import type { Work } from './work.ts';

const invalid = (code: string, message: string, pointer?: string): DomainError =>
  new DomainError(code, message, 422, pointer ? [{ pointer, detail: message }] : undefined);

/** Measure a goal or an entry refers to: a catalog measure, or a performance (name + unit, case-insensitive). */
export const measureKey = (x: { readonly measureId: string | null; readonly performanceName: string | null; readonly unit: string }): string =>
  x.measureId ?? `performance:${(x.performanceName ?? '').trim().toLowerCase()}|${x.unit.trim().toLowerCase()}`;

/**
 * A body weight value (kg, the catalog unit) of an adult, for the events the nutrition service's suggested target reads
 * (DEC-744, RN-ALI-MACRO-014); null for any other measure and for dependents, who never get a suggestion (RN-ALI-MACRO-004).
 */
const bodyWeightKg = (directory: FamilyDirectory, memberId: string, measureId: string | null, value: number): number | null =>
  measureId === BODY_WEIGHT && directory.members.find((m) => m.memberId === memberId)?.kind === 'adult' ? value : null;

/** Accepts the catalog unit id or its symbol (`%`). */
const sameUnit = (catalog: Measure, unit: string): boolean =>
  unit === catalog.unit || (catalog.unit === 'percent' && unit === '%');

/** Limits of the measures (RN-SAU-PROGRESSO-009): skinfolds 2 to 80 mm (one decimal), circumferences 10 to 250 cm. */
export const checkMeasureValue = (m: Measure, value: number, pointer: string): void => {
  if (m.group === 'skinfold' && (value < 2 || value > 80 || Math.round(value * 10) !== value * 10)) {
    throw invalid('measure-out-of-range', 'Dobras ficam entre 2 e 80 mm, com uma casa decimal.', pointer);
  }
  if (m.group === 'circumference' && (value < 10 || value > 250)) {
    throw invalid('measure-out-of-range', 'Circunferências ficam entre 10 e 250 cm.', pointer);
  }
  if (m.unit === 'percent' && value > 100) throw invalid('measure-out-of-range', 'Percentual vai até 100.', pointer);
};

const requireMeasure = (measureId: string, pointer: string): Measure => {
  const m = measure(measureId);
  if (!m) throw invalid('measure-not-found', 'Medida fora do catálogo.', pointer);
  return m;
};

/** Most recent entry by date, the last created on a tie. */
const latestOf = (entries: ReadonlyArray<ProgressEntry>): ProgressEntry | undefined =>
  [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)).at(-1);

/** Current value of a goal: its most recent entry by date, the last created on a tie (RN-SAU-PROGRESSO-003). */
export const currentEntry = (goal: Goal, entries: ReadonlyArray<ProgressEntry>): ProgressEntry | undefined =>
  latestOf(entries.filter((e) => e.goalIds.includes(goal.id)));

/** Target reached in the goal's direction (RN-SAU-OBJETIVO-004); the state only changes if the person accepts. */
export const targetReached = (goal: Goal, current: number): boolean =>
  goal.targetValue < goal.initialValue ? current <= goal.targetValue : current >= goal.targetValue;

const activeGoalsOf = (work: Work, memberId: string, key: string): Goal[] =>
  work.all('GOAL', memberId).filter((g) => g.status === 'active' && measureKey(g) === key);

/**
 * Goals the initial value of a new one also counts for: the active ones of the measure, when it differs from the latest
 * entry. An equal value stays only in the new goal, so the point is not repeated in the others (RN-SAU-PROGRESSO-008).
 */
const goalsOfInitialValue = (work: Work, memberId: string, key: string, value: number): string[] => {
  const latest = latestOf(work.all('ENTRY', memberId).filter((e) => measureKey(e) === key));
  return latest?.value === value ? [] : activeGoalsOf(work, memberId, key).map((g) => g.id);
};

/** Goals whose target the new value reached (the app warns and offers to complete, RN-SAU-OBJETIVO-005). */
const reachedGoals = (work: Work, goalIds: ReadonlyArray<string>, memberId: string): string[] => {
  const entries = work.all('ENTRY', memberId);
  return goalIds.filter((goalId) => {
    const goal = work.get('GOAL', goalId);
    const current = goal ? currentEntry(goal, entries) : undefined;
    return goal && current ? targetReached(goal, current.value) : false;
  });
};

const notFutureDate = (work: Work, date: string, pointer: string): void => {
  if (date > work.today) throw invalid('future-date', 'Informe uma data até hoje.', pointer);
};

const noteOf = (note: string | undefined, pointer: string): string | undefined => {
  if (note === undefined || note.trim() === '') return undefined;
  if (note.length > 200) throw invalid('note-too-long', 'A nota tem até 200 caracteres.', pointer);
  return note;
};

interface NewEntry {
  readonly memberId: string;
  readonly measureId: string | null;
  readonly performanceName: string | null;
  readonly unit: string;
  readonly value: number;
  readonly date: string;
  readonly note?: string | undefined;
  readonly source: EntrySource;
  readonly assessmentId: string | null;
  readonly goalIds: ReadonlyArray<string>;
}

const addEntry = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, input: NewEntry): ProgressEntry => {
  const { note, ...rest } = input;
  const entry: ProgressEntry = {
    kind: 'ENTRY',
    id: work.ctx.newId(),
    familyId: work.familyId,
    version: 0,
    ...rest,
    ...(note ? { note } : {}),
    createdBy: actor.memberId,
    createdAt: work.now,
    editedBy: null,
    editedAt: null,
  };
  work.put(entry);
  work.emit(
    'ProgressRecorded',
    {
      entryId: entry.id,
      memberId: entry.memberId,
      measureId: entry.measureId,
      performanceName: entry.performanceName,
      date: entry.date,
      source: entry.source,
      goalIds: entry.goalIds,
      recordedBy: actor.memberId,
      createdAt: entry.createdAt,
      bodyWeightKg: bodyWeightKg(directory, entry.memberId, entry.measureId, entry.value),
    },
    entry.memberId,
    entry.id,
  );
  return entry;
};

export interface GoalInput {
  readonly memberId: string;
  readonly type: GoalType;
  readonly measureId?: string;
  readonly performanceName?: string;
  readonly unit: string;
  readonly title?: string;
  readonly initialValue: number;
  readonly targetValue: number;
  readonly deadline?: string;
}

/** Measure of a new goal by its type (RN-SAU-OBJETIVO-002); type, measure and unit never change afterwards. */
const goalMeasure = (input: GoalInput): { measureId: string | null; performanceName: string | null; unit: string } => {
  if (input.type === 'performance') {
    const name = input.performanceName?.trim();
    if (!name) throw invalid('performance-name-required', 'Informe o nome do desempenho.', '/performanceName');
    return { measureId: null, performanceName: name, unit: input.unit.trim() };
  }
  const measureId = input.type === 'body_weight' ? (input.measureId ?? BODY_WEIGHT) : input.measureId;
  if (!measureId) throw invalid('measure-required', 'Escolha a medida da lista.', '/measureId');
  const m = requireMeasure(measureId, '/measureId');
  if ((input.type === 'body_weight') !== (m.id === BODY_WEIGHT)) throw invalid('measure-type-mismatch', 'A medida não corresponde ao tipo do objetivo.', '/measureId');
  if (!sameUnit(m, input.unit)) throw invalid('unit-mismatch', 'A unidade é a da medida.', '/unit');
  return { measureId: m.id, performanceName: null, unit: m.unit };
};

/**
 * CMD-CreateGoal (RF-SAU-OBJETIVO-002, -007): the initial value becomes the first entry (today); the target must differ
 * from it; the deadline, if any, is in the future. That entry may count for the other goals of the measure too
 * (`goalsOfInitialValue`).
 */
export const createGoal = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, input: GoalInput) => {
  assertAccess(directory, actor, input.memberId);
  const target = goalMeasure(input);
  if (target.measureId) {
    const m = requireMeasure(target.measureId, '/measureId');
    checkMeasureValue(m, input.initialValue, '/initialValue');
    checkMeasureValue(m, input.targetValue, '/targetValue');
  }
  if (input.targetValue === input.initialValue) {
    throw invalid('target-equals-initial', 'O alvo precisa ser diferente do valor atual.', '/targetValue');
  }
  if (input.deadline !== undefined && input.deadline <= work.today) {
    throw invalid('deadline-not-future', 'O prazo é uma data futura.', '/deadline');
  }
  const goalId = work.ctx.newId();
  const title = input.title?.trim() || null;
  const entry = addEntry(work, directory, actor, {
    memberId: input.memberId,
    ...target,
    value: input.initialValue,
    date: work.today,
    source: 'goal_initial',
    assessmentId: null,
    goalIds: [goalId, ...goalsOfInitialValue(work, input.memberId, measureKey(target), input.initialValue)],
  });
  const goal: Goal = {
    kind: 'GOAL',
    id: goalId,
    familyId: work.familyId,
    memberId: input.memberId,
    version: 0,
    type: input.type,
    ...target,
    title,
    initialValue: input.initialValue,
    targetValue: input.targetValue,
    deadline: input.deadline ?? null,
    status: 'active',
    initialEntryId: entry.id,
    createdBy: actor.memberId,
    createdAt: work.now,
    updatedAt: work.now,
    statusChangedAt: work.now,
  };
  work.put(goal);
  work.emit(
    'GoalCreated',
    { goalId, memberId: input.memberId, type: input.type, measureId: target.measureId, createdAt: goal.createdAt, targetBodyWeightKg: bodyWeightKg(directory, input.memberId, target.measureId, goal.targetValue) },
    input.memberId,
    goalId,
  );
  return { goalId, initialEntryId: entry.id, status: goal.status };
};

const managedGoal = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, goalId: string, access: Access = 'manage'): Goal => {
  const goal = work.get('GOAL', goalId);
  if (!goal) throw new NotFoundError('Objetivo não encontrado.', 'goal-not-found');
  assertAccess(directory, actor, goal.memberId, access);
  return goal;
};

export interface GoalPatch {
  readonly title?: string;
  readonly targetValue?: number;
  readonly deadline?: string | null;
  readonly status?: GoalStatus;
}

/**
 * CMD-UpdateGoal (RF-SAU-OBJETIVO-004, -005): title, target, deadline and state; the history does not change and the
 * progress is recalculated on reading. Completed and archived goals can be reactivated.
 */
export const updateGoal = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, goalId: string, patch: GoalPatch) => {
  const goal = managedGoal(work, directory, actor, goalId);
  const targetValue = patch.targetValue ?? goal.targetValue;
  if (targetValue === goal.initialValue) throw invalid('target-equals-initial', 'O alvo precisa ser diferente do valor inicial.', '/targetValue');
  if (patch.targetValue !== undefined && goal.measureId) checkMeasureValue(requireMeasure(goal.measureId, '/targetValue'), targetValue, '/targetValue');
  if (patch.deadline && patch.deadline !== goal.deadline && patch.deadline <= work.today) {
    throw invalid('deadline-not-future', 'O prazo é uma data futura.', '/deadline');
  }
  const status = patch.status ?? goal.status;
  const next: Goal = {
    ...goal,
    title: patch.title !== undefined ? patch.title.trim() || null : goal.title,
    targetValue,
    deadline: patch.deadline !== undefined ? patch.deadline : goal.deadline,
    status,
    updatedAt: work.now,
    // Only a change of state moves it (DEC-050): editing the title, target or deadline keeps "arquivado em 2 out".
    statusChangedAt: status !== goal.status ? work.now : statusChangedAtOf(goal),
  };
  work.put(next);
  work.emit('GoalUpdated', { goalId, memberId: goal.memberId, status: next.status, statusChangedAt: statusChangedAtOf(next), targetBodyWeightKg: bodyWeightKg(directory, goal.memberId, next.measureId, next.targetValue) }, goal.memberId, goalId);
  const current = currentEntry(next, work.all('ENTRY', goal.memberId));
  return { goalId, status: next.status, targetReached: current ? targetReached(next, current.value) : false };
};

/**
 * CMD-DeleteGoal (RF-SAU-OBJETIVO-006, RN-SAU-OBJETIVO-007): deletes the goal and its own entries (the ones that count
 * for no other goal; entries recorded before the goal are the measure's history and stay). Entries of a body assessment
 * belong to the assessment and stay too, only unlinked from the goal (B7, DEC-121). Not by a dependent.
 * The confirmation level (simple with only the initial entry, reinforced otherwise) is answered for the clients.
 */
export const deleteGoal = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, goalId: string) => {
  const goal = managedGoal(work, directory, actor, goalId, 'manage-not-dependent');
  let deleted = 0;
  for (const entry of work.all('ENTRY', goal.memberId)) {
    if (!entry.goalIds.includes(goalId)) continue;
    const others = entry.goalIds.filter((id) => id !== goalId);
    if (others.length === 0 && entry.assessmentId === null) {
      work.remove('ENTRY', entry.id);
      deleted += 1;
    } else {
      work.put({ ...entry, goalIds: others });
    }
  }
  work.remove('GOAL', goalId);
  const deletedEntryCount = Math.max(1, deleted);
  work.emit('GoalDeleted', { goalId, memberId: goal.memberId, deletedEntryCount }, goal.memberId, goalId);
  return { goalId, deletedEntryCount, confirmation: deletedEntryCount > 1 ? 'reinforced' : 'simple' };
};

export interface ProgressInput {
  readonly memberId: string;
  readonly measureId?: string;
  readonly performanceName?: string;
  readonly unit?: string;
  readonly value: number;
  readonly date?: string;
  readonly note?: string;
}

/**
 * CMD-RecordProgress (RF-SAU-PROGRESSO-001, -005, -006): counts for every active goal of the measure, without asking;
 * without one, the entry only keeps the history and the clients suggest creating a goal (never required).
 */
export const recordProgress = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, input: ProgressInput) => {
  assertAccess(directory, actor, input.memberId);
  let ref: { measureId: string | null; performanceName: string | null; unit: string };
  if (input.measureId) {
    const m = requireMeasure(input.measureId, '/measureId');
    if (input.unit !== undefined && !sameUnit(m, input.unit)) throw invalid('unit-mismatch', 'A unidade é a da medida.', '/unit');
    checkMeasureValue(m, input.value, '/value');
    ref = { measureId: m.id, performanceName: null, unit: m.unit };
  } else {
    const name = input.performanceName?.trim();
    if (!name || !input.unit) throw invalid('measure-required', 'Informe a medida, ou o nome e a unidade do desempenho.', '/measureId');
    ref = { measureId: null, performanceName: name, unit: input.unit.trim() };
  }
  if (!(input.value > 0)) throw invalid('invalid-value', 'O valor é maior que zero.', '/value');
  const date = input.date ?? work.today;
  notFutureDate(work, date, '/date');
  const goalIds = activeGoalsOf(work, input.memberId, measureKey(ref)).map((g) => g.id);
  const entry = addEntry(work, directory, actor, {
    memberId: input.memberId,
    ...ref,
    value: input.value,
    date,
    note: noteOf(input.note, '/note'),
    source: 'manual',
    assessmentId: null,
    goalIds,
  });
  return {
    entryId: entry.id,
    goalIds,
    reachedGoalIds: reachedGoals(work, goalIds, input.memberId),
    suggestCreateGoal: goalIds.length === 0,
    recordedBy: actor.memberId,
  };
};

const managedEntry = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, entryId: string): ProgressEntry => {
  const entry = work.get('ENTRY', entryId);
  if (!entry) throw new NotFoundError('Registro não encontrado.', 'entry-not-found');
  assertAccess(directory, actor, entry.memberId, 'manage-not-dependent');
  return entry;
};

export interface EntryPatch {
  readonly value?: number;
  readonly date?: string;
  readonly note?: string;
}

/** CMD-UpdateProgressEntry (RF-SAU-PROGRESSO-003, RN-SAU-PROGRESSO-006): author and creation kept; editor recorded. */
export const updateEntry = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, entryId: string, patch: EntryPatch) => {
  const entry = managedEntry(work, directory, actor, entryId);
  if (patch.value !== undefined && entry.measureId) checkMeasureValue(requireMeasure(entry.measureId, '/value'), patch.value, '/value');
  if (patch.date !== undefined) notFutureDate(work, patch.date, '/date');
  const note = patch.note !== undefined ? noteOf(patch.note, '/note') : entry.note;
  const { note: _old, ...rest } = entry;
  // RN-SAU-OBJETIVO-006: the initial value of a goal is corrected by editing its first entry (cr01 SAU-016).
  const value = patch.value ?? entry.value;
  if (value !== entry.value) {
    for (const goal of work.all('GOAL', entry.memberId).filter((g) => g.initialEntryId === entryId)) {
      if (goal.targetValue === value) throw invalid('target-equals-initial', 'O alvo precisa ser diferente do valor inicial.', '/value');
      const next: Goal = { ...goal, initialValue: value, updatedAt: work.now };
      work.put(next);
      work.emit('GoalUpdated', { goalId: goal.id, memberId: goal.memberId, status: next.status, statusChangedAt: statusChangedAtOf(next), targetBodyWeightKg: bodyWeightKg(directory, goal.memberId, next.measureId, next.targetValue) }, goal.memberId, goal.id);
    }
  }
  // Author and creation instant stay (RN-SAU-PROGRESSO-006); only the editor and the edit instant change.
  work.put({
    ...rest,
    value,
    date: patch.date ?? entry.date,
    ...(note ? { note } : {}),
    editedBy: actor.memberId,
    editedAt: work.now,
  });
  work.emit(
    'ProgressEntryUpdated',
    { entryId, memberId: entry.memberId, editedBy: actor.memberId, createdAt: entry.createdAt, editedAt: work.now, date: patch.date ?? entry.date, bodyWeightKg: bodyWeightKg(directory, entry.memberId, entry.measureId, value) },
    entry.memberId,
    entryId,
  );
  return { entryId, reachedGoalIds: reachedGoals(work, entry.goalIds, entry.memberId) };
};

/** CMD-DeleteProgressEntry (RF-SAU-PROGRESSO-004, RN-SAU-PROGRESSO-007): the initial entry of a goal stays. */
export const deleteEntry = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, entryId: string) => {
  const entry = managedEntry(work, directory, actor, entryId);
  if (entry.source === 'goal_initial' && entry.goalIds.some((id) => work.get('GOAL', id)?.initialEntryId === entryId)) {
    throw invalid('initial-entry-not-deletable', 'O registro inicial não é excluído sozinho: edite-o ou exclua o objetivo.');
  }
  if (entry.assessmentId) {
    const assessment = work.get('ASSESSMENT', entry.assessmentId);
    if (assessment) {
      const entryIds = assessment.entryIds.filter((id) => id !== entryId);
      if (entryIds.length === 0) work.remove('ASSESSMENT', assessment.id);
      else work.put({ ...assessment, entryIds });
    }
  }
  work.remove('ENTRY', entryId);
  work.emit('ProgressEntryDeleted', { entryId, memberId: entry.memberId }, entry.memberId, entryId);
  return { entryId };
};

/**
 * Body density by Jackson & Pollock and fat by Siri (RN-SAU-PROGRESSO-010), rounded to 0.1 %. Adults only (the
 * equations are for 18+), with sex and age.
 */
export const estimateBodyFat = (protocolId: string, sex: 'male' | 'female', age: number, sum: number): number => {
  let density: number;
  if (protocolId === 'jackson-pollock-7') {
    density =
      sex === 'male'
        ? 1.112 - 0.00043499 * sum + 0.00000055 * sum ** 2 - 0.00028826 * age
        : 1.097 - 0.00046971 * sum + 0.00000056 * sum ** 2 - 0.00012828 * age;
  } else if (sex === 'male') {
    density = 1.10938 - 0.0008267 * sum + 0.0000016 * sum ** 2 - 0.0002574 * age;
  } else {
    density = 1.0994921 - 0.0009929 * sum + 0.0000023 * sum ** 2 - 0.0001392 * age;
  }
  return Math.round((495 / density - 450) * 10) / 10;
};

export interface AssessmentInput {
  readonly memberId: string;
  readonly assessmentId: string;
  readonly protocolId: string | null;
  readonly date: string;
  readonly measures: ReadonlyArray<{ readonly measureId: string; readonly value: number }>;
  /** Sex and birth date checked or informed before the estimate; saved in the member's health profile (DEC-121). */
  readonly estimateInputs?: { readonly sex: 'male' | 'female'; readonly birthDate: string };
  readonly note?: string;
}

const isSkinfoldProtocol = (protocolId: string | null): boolean => protocolId?.startsWith('jackson-pollock') ?? false;

/**
 * CMD-RecordBodyAssessment (RF-SAU-PROGRESSO-007, -008): each measure becomes its own entry linked to the assessment
 * (and counts for the measure's goals). In a protocol every measure is required. With 3 or 7 skinfolds of an adult,
 * the estimated body fat is recorded too, with the sex and birth date of `estimateInputs` (saved in the health profile
 * in the same transaction) or of the profile; when the profile lacks them, the skinfolds are saved without the estimate
 * and the answer names what is missing. The client's `assessmentId` makes repeats harmless.
 */
export const recordAssessment = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, input: AssessmentInput) => {
  const target = assertAccess(directory, actor, input.memberId);
  const existing = work.get('ASSESSMENT', input.assessmentId);
  if (existing) {
    if (existing.memberId !== input.memberId) throw new ConflictError('Avaliação de outro membro.', 'assessment-id-conflict');
    // Repeat (offline resend): the same answer as the first time, from what was saved.
    const saved = existing.entryIds.map((id) => work.get('ENTRY', id)).filter((e): e is ProgressEntry => e !== undefined);
    const estimated = saved.find((e) => e.source === 'estimated_from_skinfolds');
    const lacked = !existing.hasEstimate && target.kind === 'adult' && isSkinfoldProtocol(existing.protocolId);
    return {
      assessmentId: existing.id,
      entryIds: existing.entryIds,
      hasEstimate: existing.hasEstimate,
      estimatedBodyFatEntryId: estimated?.id ?? null,
      estimatedBodyFatPercent: estimated?.value ?? null,
      reachedGoalIds: reachedGoals(work, [...new Set(saved.flatMap((e) => e.goalIds))], input.memberId),
      missingProfile: lacked ? missingForEstimate(work.get('PROFILE', input.memberId)) : [],
    };
  }
  notFutureDate(work, input.date, '/date');
  const ids = input.measures.map((m) => m.measureId);
  if (new Set(ids).size !== ids.length) throw invalid('duplicate-measure', 'Cada medida entra uma vez na avaliação.', '/measures');
  input.measures.forEach((m, i) => checkMeasureValue(requireMeasure(m.measureId, `/measures/${i}/measureId`), m.value, `/measures/${i}/value`));
  const proto = input.protocolId ? protocol(input.protocolId) : undefined;
  if (input.protocolId && !proto) throw invalid('protocol-not-found', 'Protocolo fora do catálogo.', '/protocolId');
  if (proto) {
    const missing = proto.measures.filter((id) => !ids.includes(id));
    if (missing.length > 0) {
      throw new DomainError(
        'protocol-incomplete',
        'No protocolo todas as medidas são obrigatórias; salve como avaliação livre para registrar só as preenchidas.',
        422,
        missing.map((id) => ({ pointer: `/measures/${id}`, detail: 'obrigatória no protocolo' })),
      );
    }
    const extra = ids.filter((id) => !proto.measures.includes(id));
    if (extra.length > 0) throw invalid('measure-not-in-protocol', 'Medida fora do protocolo.', `/measures/${extra[0]}`);
  }
  const note = noteOf(input.note, '/note');
  const entries = input.measures.map((m) => {
    const catalog = requireMeasure(m.measureId, '/measures');
    return addEntry(work, directory, actor, {
      memberId: input.memberId,
      measureId: catalog.id,
      performanceName: null,
      unit: catalog.unit,
      value: m.value,
      date: input.date,
      source: 'assessment',
      assessmentId: input.assessmentId,
      goalIds: activeGoalsOf(work, input.memberId, catalog.id).map((g) => g.id),
    });
  });
  // Estimate: 3 or 7 skinfolds of an adult (18+ on the assessment date) with sex and birth date; dependents never, and
  // they have no health profile (RN-SAU-PROGRESSO-010, -011).
  let estimate: ProgressEntry | undefined;
  let missingProfile: Array<'sex' | 'birthDate'> = [];
  const adult = target.kind === 'adult';
  const informed = adult && input.estimateInputs ? input.estimateInputs : undefined;
  const skinfolds = proto && isSkinfoldProtocol(proto.id) && adult ? proto : undefined;
  let basis: { sex: 'male' | 'female'; birthDate: string } | undefined = informed;
  if (skinfolds && !basis) {
    const profile = work.get('PROFILE', input.memberId);
    missingProfile = missingForEstimate(profile);
    if (profile?.sex && profile.birthDate) basis = { sex: profile.sex, birthDate: profile.birthDate };
  }
  if (skinfolds && basis && ageOn(basis.birthDate, input.date) < 18) {
    throw invalid('estimate-adult-only', 'The body fat estimate is only for adults (18 or older on the assessment date).', informed ? '/estimateInputs/birthDate' : undefined);
  }
  if (informed) writeProfile(work, actor, input.memberId, { sex: informed.sex, birthDate: informed.birthDate });
  if (skinfolds && basis) {
    const sex = skinfolds.sex === 'any' ? basis.sex : skinfolds.sex;
    const sum = input.measures.reduce((s, m) => s + m.value, 0);
    const value = estimateBodyFat(skinfolds.id, sex, ageOn(basis.birthDate, input.date), sum);
    if (value > 0 && value < 100) {
      estimate = addEntry(work, directory, actor, {
        memberId: input.memberId,
        measureId: BODY_FAT,
        performanceName: null,
        unit: 'percent',
        value,
        date: input.date,
        source: 'estimated_from_skinfolds',
        assessmentId: input.assessmentId,
        goalIds: activeGoalsOf(work, input.memberId, BODY_FAT).map((g) => g.id),
      });
    }
  }
  const all = estimate ? [...entries, estimate] : entries;
  const assessment: BodyAssessment = {
    kind: 'ASSESSMENT',
    id: input.assessmentId,
    familyId: work.familyId,
    memberId: input.memberId,
    version: 0,
    protocolId: input.protocolId,
    date: input.date,
    entryIds: all.map((e) => e.id),
    hasEstimate: estimate !== undefined,
    ...(note ? { note } : {}),
    createdBy: actor.memberId,
    createdAt: work.now,
  };
  work.put(assessment);
  work.emit(
    'BodyAssessmentRecorded',
    { assessmentId: assessment.id, memberId: input.memberId, protocolId: input.protocolId, date: input.date, entryIds: assessment.entryIds, hasEstimate: assessment.hasEstimate },
    input.memberId,
    assessment.id,
  );
  const goalIds = [...new Set(all.flatMap((e) => e.goalIds))];
  return {
    assessmentId: assessment.id,
    entryIds: assessment.entryIds,
    hasEstimate: assessment.hasEstimate,
    estimatedBodyFatEntryId: estimate?.id ?? null,
    estimatedBodyFatPercent: estimate?.value ?? null,
    reachedGoalIds: reachedGoals(work, goalIds, input.memberId),
    missingProfile,
  };
};

/** CMD-DeleteBodyAssessment (RF-SAU-PROGRESSO-007): deletes the assessment and its entries; not by a dependent. */
export const deleteAssessment = (work: Work, directory: FamilyDirectory, actor: DirectoryMember, assessmentId: string) => {
  const assessment = work.get('ASSESSMENT', assessmentId);
  if (!assessment) throw new NotFoundError('Avaliação não encontrada.', 'assessment-not-found');
  assertAccess(directory, actor, assessment.memberId, 'manage-not-dependent');
  const deleted = assessment.entryIds.filter((id) => work.get('ENTRY', id));
  for (const entryId of deleted) {
    work.remove('ENTRY', entryId);
    work.emit('ProgressEntryDeleted', { entryId, memberId: assessment.memberId }, assessment.memberId, entryId);
  }
  work.remove('ASSESSMENT', assessmentId);
  work.emit('BodyAssessmentDeleted', { assessmentId, memberId: assessment.memberId, deletedEntryIds: deleted.length > 0 ? deleted : [...assessment.entryIds] }, assessment.memberId, assessmentId);
  return { assessmentId, deletedEntryIds: deleted };
};
