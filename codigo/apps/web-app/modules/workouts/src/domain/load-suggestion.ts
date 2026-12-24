// Suggestion to raise, keep or lower the load (RF-SAU-EXECUCAO-012, RN-SAU-EXECUCAO-015): a fixed calculation over the
// member's last sessions of the exercise at the same load. It never changes the load by itself. Pure (R2).

import { compareInstants } from './instant.ts';
import type { Equipment, ExerciseHistoryItem } from './workouts.ts';

export interface LoadSuggestion {
  readonly kind: 'raise' | 'keep' | 'lower';
  /** Load suggested. */
  readonly loadKg: number;
  /** Load of the last sessions, the base of the suggestion. */
  readonly currentKg: number;
  /** Kept only because the last sessions were not all at this load: every set reached its target (DEC-565 k). */
  readonly newLoad?: true;
}

const DUMBBELLS: ReadonlyArray<Equipment> = ['dumbbell_pair', 'dumbbell_single', 'kettlebell'];

const hundredths = (kg: number): number => Math.round(kg * 100) / 100;

/** One step of load: 1 kg for dumbbells, 2.5 kg for barbells and machines (RN-SAU-EXECUCAO-004). */
export const loadStepKg = (equipment: Equipment): number => (DUMBBELLS.includes(equipment) ? 1 : 2.5);

/** One step in lb: 2 lb for dumbbells, 5 lb for barbells and machines (RN-SAU-EXECUCAO-004, RN-SAU-EXECUCAO-016). */
export const loadStepLb = (equipment: Equipment): number => (DUMBBELLS.includes(equipment) ? 2 : 5);

const KG_PER_LB = 0.45359237;

/**
 * The load one step up or down, in kg with two decimals. In lb the step is taken on the load as the screen shows it (one
 * decimal, DEC-647), so 135 lb + 5 lb shows as 140 lb.
 */
export function stepLoad(kg: number, equipment: Equipment, direction: 1 | -1, unit: 'kg' | 'lb' = 'kg'): number {
  if (unit === 'kg') return hundredths(kg + direction * loadStepKg(equipment));
  const shown = Math.round((kg / KG_PER_LB) * 10) / 10;
  return hundredths((shown + direction * loadStepLb(equipment)) * KG_PER_LB);
}

const SESSIONS_TO_RAISE = 3;
const SESSIONS_TO_LOWER = 2;


/** The load used in most sets of the session (the heavier one in a tie). */
function mainLoad(item: ExerciseHistoryItem): number | null {
  const count = new Map<number, number>();
  for (const x of item.sets) if (x.loadKg) count.set(x.loadKg, (count.get(x.loadKg) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] ?? null;
}

/** "Nota da última vez" (RN-SAU-EXECUCAO-009): the note of the last session of the exercise, and only of that one. */
export function lastNoteOf(history: ReadonlyArray<ExerciseHistoryItem>): string | null {
  const last = [...history].sort((a, b) => compareInstants(b.performedAt, a.performedAt))[0];
  return last?.note?.trim() || null;
}

/**
 * `targets`: target reps of each set of the exercise. Null with fewer than 3 sessions, without target reps or without
 * load in the last session. `unit`: the load unit of whoever uses the app, which sets the step (RN-SAU-EXECUCAO-016).
 */
export function suggestLoad(history: ReadonlyArray<ExerciseHistoryItem>, targets: ReadonlyArray<number | undefined>, equipment: Equipment, unit: 'kg' | 'lb' = 'kg'): LoadSuggestion | null {
  const sessions = [...history].filter((x) => x.sets.length > 0).sort((a, b) => compareInstants(b.performedAt, a.performedAt));
  const fallback = [...targets].reverse().find((r) => r !== undefined);
  if (sessions.length < SESSIONS_TO_RAISE || fallback === undefined) return null;
  const load = mainLoad(sessions[0]!);
  if (load === null) return null;
  // A set beyond the targets of today follows the last target.
  const reached = (x: ExerciseHistoryItem['sets'][number], i: number) => (x.reps ?? 0) >= (targets[x.setIndex ?? i] ?? fallback);
  const step = loadStepKg(equipment);
  if (sessions.slice(0, SESSIONS_TO_RAISE).every((s) => s.sets.every((x, i) => x.loadKg === load && reached(x, i))))
    return { kind: 'raise', loadKg: stepLoad(load, equipment, 1, unit), currentKg: load };
  const missed = (s: ExerciseHistoryItem) => mainLoad(s) === load && s.sets.filter((x, i) => !reached(x, i)).length * 2 >= s.sets.length;
  const lower = stepLoad(load, equipment, -1, unit);
  if (load > step && lower > 0 && sessions.slice(0, SESSIONS_TO_LOWER).every(missed)) return { kind: 'lower', loadKg: lower, currentKg: load };
  const allReached = sessions.slice(0, SESSIONS_TO_RAISE).every((s) => s.sets.every(reached));
  return { kind: 'keep', loadKg: load, currentKg: load, ...(allReached ? { newLoad: true as const } : {}) };
}
