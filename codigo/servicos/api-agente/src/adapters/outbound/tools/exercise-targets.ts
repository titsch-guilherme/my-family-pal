import { joined, loadLabel, textOf, type Reader } from './labels.ts';

export interface LibraryExercise {
  readonly name: string;
  readonly logType: 'weight_reps' | 'reps' | 'duration' | 'distance_duration';
}

export interface AskedExercise {
  readonly exerciseId: string;
  readonly sets: ReadonlyArray<{ readonly reps?: number; readonly durationSeconds?: number; readonly loadKg?: number }>;
  readonly restSeconds?: number;
  readonly supersetGroup?: number | null;
  readonly note?: string;
}

/** Rest between sets when nobody says another (RN-SAU-TREINO-015). */
const DEFAULT_REST_SECONDS = 90;

export const isTimed = ({ logType }: LibraryExercise): boolean => logType === 'duration' || logType === 'distance_duration';

/** The rules of the service, which would answer without saying what is wrong (RN-SAU-TREINO-003, -013). */
export const problemOf = ({ name, exercises }: { readonly name: string; readonly exercises: readonly AskedExercise[] }, known: ReadonlyMap<string, LibraryExercise>): string | undefined => {
  const groups = new Map<number, number[]>();
  for (const [index, { exerciseId, sets, supersetGroup }] of exercises.entries()) {
    const exercise = known.get(exerciseId);
    if (!exercise) return `There is no exercise ${JSON.stringify(exerciseId)}.`;
    const target = isTimed(exercise) ? 'durationSeconds' : 'reps';
    if (sets.some((set) => set[target] === undefined)) return `Each set of ${JSON.stringify(exercise.name)} needs ${target}.`;
    if (supersetGroup) groups.set(supersetGroup, [...(groups.get(supersetGroup) ?? []), index]);
  }
  for (const [group, places] of groups) {
    const isTogether = places.every((place, index) => place === (places[0] ?? 0) + index);
    if (!isTogether || places.length < 2 || places.length > 4) return `The superset ${group} of ${JSON.stringify(name)} needs 2 to 4 exercises in a row.`;
  }
  return undefined;
};

/** One value when it is the same in every set; all of them otherwise. */
const eachOrAll = (labels: readonly string[]): string => (new Set(labels).size === 1 ? (labels[0] ?? '') : labels.join(', '));

/** "Supino reto com barra · 4 × 10 · 40 kg · 90 s", as in the prototype, with the load in the unit of the person. */
export const lineOf = ({ sets, restSeconds, supersetGroup, note }: AskedExercise, exercise: LibraryExercise, reader: Reader): string => {
  const { locale } = reader;
  const timed = isTimed(exercise);
  const targets = sets.map(({ reps, durationSeconds }) => (timed ? `${durationSeconds} s` : String(reps)));
  const loads = timed ? [] : sets.flatMap(({ loadKg }) => (loadKg ? [loadLabel(loadKg, reader)] : []));
  return joined(
    supersetGroup ? `${textOf('workouts.superset', locale)} ${supersetGroup}` : undefined,
    exercise.name,
    new Set(targets).size === 1 ? `${targets.length} × ${targets[0]}` : targets.join(', '),
    loads.length > 0 ? eachOrAll(loads) : undefined,
    `${restSeconds ?? DEFAULT_REST_SECONDS} s`,
    note,
  );
};
