// Order of the swap suggestions (RN-SAU-TREINO-014). The same order is implemented in Kotlin (app-android) and Swift
// (app-ios); `exercise-swap.reference.json` (next to this file) is checked by the tests of every implementation.
// Pure and dependency free: the web app and servico-saude (and the assistant through it) import it from here.

export interface SwappableExercise {
  readonly exerciseId: string;
  /** Name in the app's language. */
  readonly name: string;
  readonly primaryMuscles: ReadonlyArray<string>;
  readonly secondaryMuscles?: ReadonlyArray<string>;
  readonly equipment: string;
  /** One of the curated exercises of the catalog (the first 45, ADR-0076). */
  readonly curated?: boolean;
}

const common = (a: ReadonlyArray<string>, b: ReadonlyArray<string>): number => a.filter((m) => b.includes(m)).length;

/**
 * Key of a candidate to replace `source`, smaller first: more primary muscles in common; fewer primary muscles that the
 * source does not have; curated before imported; same equipment; more secondary muscles in common. The name breaks ties.
 */
export const swapKey = (e: SwappableExercise, source: SwappableExercise): readonly [number, number, number, number, number] => {
  const shared = common(e.primaryMuscles, source.primaryMuscles);
  return [
    -shared,
    e.primaryMuscles.length - shared,
    e.curated ? 0 : 1,
    e.equipment === source.equipment ? 0 : 1,
    -common(e.secondaryMuscles ?? [], source.secondaryMuscles ?? []),
  ];
};

const compareKeys = (a: ReadonlyArray<number>, b: ReadonlyArray<number>): number => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! - b[i]!;
  return 0;
};

/** The candidates from the best replacement of `source` to the worst; the source itself is left out. */
export function rankSwaps<T extends SwappableExercise>(candidates: ReadonlyArray<T>, source: SwappableExercise, locale = 'pt-BR'): T[] {
  const collator = new Intl.Collator(locale, { sensitivity: 'base' });
  return candidates
    .filter((e) => e.exerciseId !== source.exerciseId)
    .map((e) => ({ e, k: swapKey(e, source) }))
    .sort((a, b) => compareKeys(a.k, b.k) || collator.compare(a.e.name, b.e.name))
    .map((x) => x.e);
}
