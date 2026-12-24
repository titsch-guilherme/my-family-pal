// The member's training defaults (RF-SAU-TREINO-019, RN-SAU-TREINO-019): the limits and what the person types. The values
// belong to the health service, beside the workouts; they are changed here, in Preferências and in the dependent's
// profile. Pure (R2).

export interface TrainingDefaults {
  readonly sets: number;
  readonly reps: number;
  /** Per set, in the exercises by time. */
  readonly durationSeconds: number;
  readonly restSeconds: number;
}

export type TrainingField = keyof TrainingDefaults;
/** The four fields as typed. */
export type TrainingDraft = Readonly<Record<TrainingField, string>>;

export const TRAINING_FIELDS: ReadonlyArray<TrainingField> = ['sets', 'reps', 'durationSeconds', 'restSeconds'];

/** SetTrainingDefaults.v1.json. */
const LIMITS: Readonly<Record<TrainingField, readonly [min: number, max: number]>> = {
  sets: [1, 20],
  reps: [1, 200],
  durationSeconds: [5, 7200],
  restSeconds: [0, 600],
};

/** Rest as a clock: "1:30". */
export const restClock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export const draftOf = (d: TrainingDefaults): TrainingDraft => ({
  sets: String(d.sets),
  reps: String(d.reps),
  durationSeconds: String(d.durationSeconds),
  restSeconds: restClock(d.restSeconds),
});

/**
 * The rest is typed in minutes: "2:00", or "2" and "1,5" as the rest of an exercise in Treinos takes them (the number
 * keyboard of the phone has no colon).
 */
function restOf(text: string): number | null {
  const clock = /^(\d{1,2}):([0-5]\d)$/.exec(text);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  return /^\d+([.,]\d+)?$/.test(text) ? Math.round(Number(text.replace(',', '.')) * 60) : null;
}

/** The value of a field; null when it is not a number or is out of its limits. */
export function trainingValue(field: TrainingField, typed: string): number | null {
  const text = typed.trim();
  const value = field === 'restSeconds' ? restOf(text) : /^\d+$/.test(text) ? Number(text) : null;
  const [min, max] = LIMITS[field];
  return value !== null && value >= min && value <= max ? value : null;
}

/** The four values, saved together; null when one of them is not valid, and then nothing is saved (C06). */
export function trainingDefaultsOf(draft: TrainingDraft): TrainingDefaults | null {
  const [sets, reps, durationSeconds, restSeconds] = TRAINING_FIELDS.map((field) => trainingValue(field, draft[field]));
  return sets == null || reps == null || durationSeconds == null || restSeconds == null ? null : { sets, reps, durationSeconds, restSeconds };
}
