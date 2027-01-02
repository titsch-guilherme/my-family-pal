// Exercise library rules (capacidade exercicios): the base catalog (ART-EXERCICIOS), names of muscle groups, equipment
// and log types, the search and its ranking (RN-SAU-EXERCICIO-004), the swap suggestions (RN-SAU-TREINO-014), the
// estimated 1RM (RN-SAU-EXERCICIO-006) and the personal records (RN-SAU-EXERCICIO-007). Pure (R2): the locale comes
// in as an argument.

import { EXERCISE_CATALOG } from './exercises-catalog.generated.ts';
import { compareInstants, estimatedOneRepMax, type DoneSet, type Equipment, type Exercise, type ExerciseHistoryItem, type ExerciseMuscles, type ExerciseSummary, type LogType, type Muscle, type PersonalRecord, type RecordKind, type TimerMode } from './workouts.ts';

export type Locale = 'pt-BR' | 'en-US';
export type LocalizedText = Readonly<Record<Locale, string>>;

export interface CatalogExercise {
  readonly id: string;
  readonly status: string;
  readonly name: LocalizedText;
  readonly synonyms: Readonly<Record<Locale, ReadonlyArray<string>>>;
  readonly primaryMuscles: ReadonlyArray<string>;
  readonly secondaryMuscles: ReadonlyArray<string>;
  readonly equipment: string;
  readonly logType: string;
  readonly steps: Readonly<Record<Locale, ReadonlyArray<string>>>;
  readonly illustration: string | null;
  /** How the pt-BR text was made (`machine`: translated by the load, DEC-550); absent in the hand-written items. */
  readonly translation?: string;
  /** Where the item came from (`free-exercise-db:<id>`); absent in the hand-written items. */
  readonly source?: string;
  /** Works one side at a time: shows the per side label (RN-SAU-EXERCICIO-002, FB-EXR-03). Absent means false. */
  readonly perSide?: boolean;
  /** Exercises by time only: the time is the goal or the result (RN-SAU-EXERCICIO-010). */
  readonly timerMode?: string;
}

export interface ExerciseCatalog {
  readonly version: string;
  readonly muscleGroups: ReadonlyArray<{ readonly id: string; readonly name: LocalizedText }>;
  readonly equipment: ReadonlyArray<{ readonly id: string; readonly name: LocalizedText }>;
  readonly logTypes: ReadonlyArray<{ readonly id: string; readonly name: LocalizedText }>;
  readonly exercises: ReadonlyArray<CatalogExercise>;
}

const nameIn = (list: ExerciseCatalog['muscleGroups'], id: string, locale: Locale): string => list.find((x) => x.id === id)?.name[locale] ?? id;

export const muscleName = (muscle: Muscle, locale: Locale): string => nameIn(EXERCISE_CATALOG.muscleGroups, muscle, locale);
export const equipmentName = (equipment: Equipment, locale: Locale): string => nameIn(EXERCISE_CATALOG.equipment, equipment, locale);
export const logTypeName = (logType: LogType, locale: Locale): string => nameIn(EXERCISE_CATALOG.logTypes, logType, locale);

/** An exercise as the search sees it: the summary plus the synonyms in the app language. */
export interface SearchableExercise extends ExerciseSummary {
  readonly synonyms?: ReadonlyArray<string>;
  readonly status?: 'active' | 'inactive';
}

/** The base exercises of the catalog in one language. */
export function catalogExercises(locale: Locale): Array<Exercise & { readonly synonyms: ReadonlyArray<string>; readonly curated: boolean }> {
  return EXERCISE_CATALOG.exercises.map((e) => ({
    exerciseId: e.id,
    origin: 'base',
    name: e.name[locale],
    synonyms: e.synonyms[locale],
    primaryMuscles: e.primaryMuscles as Muscle[],
    secondaryMuscles: e.secondaryMuscles as Muscle[],
    equipment: e.equipment as Equipment,
    logType: e.logType as LogType,
    ...(e.timerMode ? { timerMode: e.timerMode as TimerMode } : {}),
    steps: e.steps[locale],
    illustration: e.illustration,
    status: e.status === 'inactive' ? 'inactive' : 'active',
    // The hand-written items have no source: the search puts them a little above the imported ones (ADR-0076).
    curated: e.source === undefined,
  }));
}

const BASE_MUSCLES: ReadonlyMap<string, ExerciseMuscles> = new Map(EXERCISE_CATALOG.exercises.map((e) => [e.id, { primaryMuscles: e.primaryMuscles as Muscle[], secondaryMuscles: e.secondaryMuscles as Muscle[] }]));

/** The muscles of a base exercise, from the catalog the app ships with; undefined for one of the family. */
export const baseMuscles = (exerciseId: string): ExerciseMuscles | undefined => BASE_MUSCLES.get(exerciseId);

const PER_SIDE = new Set(EXERCISE_CATALOG.exercises.filter((e) => e.perSide).map((e) => e.id));

/** The base exercise works one side at a time: the library row ends with "por lado" (RN-SAU-EXERCICIO-002). */
export const isPerSide = (exerciseId: string): boolean => PER_SIDE.has(exerciseId);

/** Text compared without accents and case (RN-SAU-EXERCICIO-004). */
export const normalizeText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/* ------------------------------------------------------------------------------------------ filters */

export type MuscleFilterId = 'all' | 'back' | 'chest' | 'legs' | 'shoulders' | 'arms' | 'abs' | 'cardio';
export type EquipmentFilterId = 'dumbbells' | 'barbell' | 'machine' | 'cable' | 'bodyweight';

/** Chips "Grupo muscular" of the library (prototype BibliotecaExercicios): "Pernas" and "Braços" gather muscles. */
export const MUSCLE_FILTERS: ReadonlyArray<{ readonly id: MuscleFilterId; readonly muscles: ReadonlyArray<Muscle> }> = [
  { id: 'all', muscles: [] },
  { id: 'back', muscles: ['back'] },
  { id: 'chest', muscles: ['chest'] },
  { id: 'legs', muscles: ['quadriceps', 'hamstrings', 'glutes', 'calves'] },
  { id: 'shoulders', muscles: ['shoulders'] },
  { id: 'arms', muscles: ['biceps', 'triceps', 'forearms'] },
  { id: 'abs', muscles: ['abs'] },
  { id: 'cardio', muscles: ['cardio'] },
];

/** Chips "Equipamento": "Halteres" gathers the pair and the single dumbbell. */
export const EQUIPMENT_FILTERS: ReadonlyArray<{ readonly id: EquipmentFilterId; readonly equipment: ReadonlyArray<Equipment> }> = [
  { id: 'dumbbells', equipment: ['dumbbell_pair', 'dumbbell_single'] },
  { id: 'barbell', equipment: ['barbell'] },
  { id: 'machine', equipment: ['machine'] },
  { id: 'cable', equipment: ['cable'] },
  { id: 'bodyweight', equipment: ['bodyweight'] },
];

export const musclesOfFilter = (id: MuscleFilterId | null | undefined): ReadonlyArray<Muscle> => MUSCLE_FILTERS.find((f) => f.id === id)?.muscles ?? [];
export const equipmentOfFilter = (id: EquipmentFilterId | null | undefined): ReadonlyArray<Equipment> => EQUIPMENT_FILTERS.find((f) => f.id === id)?.equipment ?? [];

/* ------------------------------------------------------------------------------------------- search */

export interface LibraryQuery {
  readonly text?: string;
  /** Any of these, as primary or secondary muscle. */
  readonly muscles?: ReadonlyArray<Muscle>;
  readonly equipment?: ReadonlyArray<Equipment>;
  /** Swap: the exercise being replaced; listed in the order of RN-SAU-TREINO-014. */
  readonly similarTo?: ExerciseSummary | null;
}

export function matchesText(exercise: SearchableExercise, text: string | undefined): boolean {
  const q = normalizeText(text ?? '');
  if (!q) return true;
  return [exercise.name, ...(exercise.synonyms ?? [])].some((n) => normalizeText(n).includes(q));
}

const isExact = (exercise: SearchableExercise, text: string | undefined): boolean => {
  const q = normalizeText(text ?? '');
  return !!q && [exercise.name, ...(exercise.synonyms ?? [])].some((n) => normalizeText(n) === q);
};

export function matchesFilters(exercise: SearchableExercise, query: LibraryQuery): boolean {
  if (exercise.status === 'inactive') return false;
  if (!matchesText(exercise, query.text)) return false;
  const muscles = query.muscles ?? [];
  if (muscles.length && ![...exercise.primaryMuscles, ...(exercise.secondaryMuscles ?? [])].some((m) => muscles.includes(m))) return false;
  const equipment = query.equipment ?? [];
  if (equipment.length && !equipment.includes(exercise.equipment)) return false;
  return true;
}

/** Primary muscles two exercises have in common (the swap order of RN-SAU-TREINO-014). */
export const sharedPrimaryMuscles = (exercise: ExerciseSummary, source: ExerciseSummary): number => exercise.primaryMuscles.filter((m) => source.primaryMuscles.includes(m)).length;

/**
 * Search of the library (RN-SAU-EXERCICIO-004): name and synonyms without accents or case; muscle (primary or
 * secondary) and equipment filters; exact match first, then the ones the member used (most recent first), then
 * alphabetical. In a swap, the order of RN-SAU-TREINO-014.
 */
/**
 * The order of RN-SAU-TREINO-014 for a swap. It is `rankSwaps` of @mfp/contracts (shared with the service and the native
 * apps), which the domain may not import (R2): the adapter passes it in.
 */
export type RankSwaps = <T extends SearchableExercise>(candidates: ReadonlyArray<T>, source: SearchableExercise, locale: Locale) => T[];

export function searchLibrary<T extends SearchableExercise>(all: ReadonlyArray<T>, query: LibraryQuery, locale: Locale, rankSwaps?: RankSwaps): T[] {
  if (query.similarTo && rankSwaps) return rankSwaps(all.filter((e) => matchesFilters(e, query)), query.similarTo, locale);
  const key = (e: T): Array<number | string> => {
    const used = e.lastUsedAt ? -Date.parse(e.lastUsedAt) : Number.POSITIVE_INFINITY;
    return [isExact(e, query.text) ? 0 : 1, e.lastUsedAt ? 0 : 1, used];
  };
  const collator = new Intl.Collator(locale, { sensitivity: 'base' });
  return all
    .filter((e) => matchesFilters(e, query))
    .map((e) => ({ e, k: key(e) }))
    .sort((a, b) => {
      for (let i = 0; i < a.k.length; i++) {
        const x = a.k[i]!;
        const y = b.k[i]!;
        if (x !== y) return x < y ? -1 : 1;
      }
      return collator.compare(a.e.name, b.e.name);
    })
    .map((x) => x.e);
}

/** Muscles shown in a list row: the first two of primary then secondary ("Costas · bíceps"). */
export const listMuscles = (exercise: ExerciseSummary): Muscle[] => [...new Set([...exercise.primaryMuscles, ...(exercise.secondaryMuscles ?? [])])].slice(0, 2);

/* ------------------------------------------------------------------------------------------- 1RM */

/** Rounded to 0.5 kg for display (RN-SAU-EXERCICIO-006). */
export const roundHalf = (value: number): number => Math.round(value * 2) / 2;

/** 1RM of a set: only with load > 0 and 1 to 12 reps; null otherwise. */
export function setOneRepMax(set: DoneSet): number | null {
  if (!set.loadKg || set.loadKg <= 0 || !set.reps || set.reps < 1 || set.reps > 12) return null;
  return estimatedOneRepMax(set.loadKg, set.reps);
}

/** The session 1RM is the best of its sets (null if none applies). */
export function sessionOneRepMax(sets: ReadonlyArray<DoneSet>): number | null {
  const values = sets.map(setOneRepMax).filter((v): v is number => v !== null);
  return values.length ? Math.max(...values) : null;
}

/** Volume of a session: load × reps of each set; a pair of dumbbells counts both. */
export function sessionVolume(sets: ReadonlyArray<DoneSet>, equipment: Equipment): number {
  const factor = equipment === 'dumbbell_pair' ? 2 : 1;
  return sets.reduce((sum, s) => sum + (s.loadKg ?? 0) * (s.reps ?? 0) * factor, 0);
}

export const oneRepMaxApplies = (logType: LogType): boolean => logType === 'weight_reps';

/* ---------------------------------------------------------------------------------------- records */

/** The marks a new set has to beat (RN-SAU-EXERCICIO-007); a first session has none. */
export interface PreviousBest {
  readonly loadKg?: number;
  readonly oneRmKg?: number;
  readonly reps?: number;
}

/**
 * Best marks of the finished sessions of an exercise. `ListPersonalRecords` is not enough for this: it only has what a
 * second or later session beat, so the marks of the first one, which the second has to beat, are not there.
 */
export function previousBest(history: ReadonlyArray<ExerciseHistoryItem>): PreviousBest | null {
  const sets = history.flatMap((item) => item.sets);
  const top = (values: ReadonlyArray<number | null | undefined>) => Math.max(0, ...values.map((v) => v ?? 0));
  const loadKg = top(sets.map((x) => x.loadKg));
  const oneRmKg = top(sets.map(setOneRepMax));
  const reps = top(sets.map((x) => x.reps));
  return loadKg || reps ? { ...(loadKg ? { loadKg } : {}), ...(oneRmKg ? { oneRmKg } : {}), ...(reps ? { reps } : {}) } : null;
}

/**
 * Personal records of a member in an exercise (RN-SAU-EXERCICIO-007): heaviest set, best estimated 1RM, most reps in a
 * set and biggest session volume, each with the session where it was first reached. A record only counts from the
 * second session of the exercise: with one session there is none.
 */
export function personalRecords(exercise: ExerciseSummary, history: ReadonlyArray<ExerciseHistoryItem>): PersonalRecord[] {
  const sessions = [...history].sort((a, b) => compareInstants(a.performedAt, b.performedAt));
  if (sessions.length < 2) return [];
  type Best = { value: number; item: ExerciseHistoryItem; detail: { loadKg?: number; reps?: number } };
  const best = new Map<RecordKind, Best>();
  const offer = (kind: RecordKind, value: number | null, item: ExerciseHistoryItem, detail: { loadKg?: number; reps?: number }) => {
    if (value === null || value <= 0) return;
    const current = best.get(kind);
    // Most reps: the same count with a heavier load is the better set (Pullover: 12 with 14 kg beats 12 with 12,5 kg).
    const heavierTie = kind === 'max_reps' && !!current && value === current.value && (detail.loadKg ?? 0) > (current.detail.loadKg ?? 0);
    if (!current || value > current.value || heavierTie) best.set(kind, { value, item, detail });
  };
  for (const item of sessions) {
    for (const set of item.sets) {
      if (set.loadKg !== undefined) offer('max_load', set.loadKg, item, { loadKg: set.loadKg, ...(set.reps !== undefined ? { reps: set.reps } : {}) });
      const orm = setOneRepMax(set);
      if (orm !== null) offer('max_estimated_1rm', roundHalf(orm), item, { loadKg: set.loadKg!, reps: set.reps! });
      if (set.reps !== undefined) offer('max_reps', set.reps, item, { reps: set.reps, ...(set.loadKg !== undefined ? { loadKg: set.loadKg } : {}) });
    }
    offer('max_session_volume', sessionVolume(item.sets, exercise.equipment), item, {});
  }
  const order: RecordKind[] = ['max_load', 'max_estimated_1rm', 'max_reps', 'max_session_volume'];
  return order
    .map((kind) => [kind, best.get(kind)] as const)
    .filter((x): x is readonly [RecordKind, Best] => !!x[1])
    .map(([kind, b]) => ({
      exerciseId: exercise.exerciseId,
      exerciseName: exercise.name,
      kind,
      value: b.value,
      unit: kind === 'max_reps' ? 'reps' : 'kg',
      sessionId: b.item.sessionId,
      achievedAt: b.item.performedAt,
      detail: b.detail,
    }));
}

/** The last session done up to now (a session dated later than the clock is not "your last time"). */
export function lastSession(history: ReadonlyArray<ExerciseHistoryItem>, nowMs: number): ExerciseHistoryItem | null {
  const past = history.filter((h) => Date.parse(h.performedAt) <= nowMs).sort((a, b) => compareInstants(b.performedAt, a.performedAt));
  return past[0] ?? null;
}
