// "Treino concluído" of a workout saved on the panel: the same card the service makes when it is finished by talking
// (RN-IA-TREINO-013), in the unit of who uses the app.

import type { ViewCardPart } from '../../../domain/conversation.ts';
import type { RecordKind, WorkoutSummary } from '../../../domain/workout.ts';
import { count, today } from './labels.ts';
import { t } from './texts.ts';

/** A record is of a load, except the one of repetitions. */
const RECORDS: Readonly<Record<RecordKind, () => string>> = {
  max_load: () => t.exercises.metricHeaviest,
  max_estimated_1rm: () => t.exercises.metric1rm,
  max_reps: () => t.exercises.recordMostReps,
  max_session_volume: () => t.exercises.recordVolume,
};

export function summaryCard({ sessionId, name, target, exerciseCount, durationMinutes, volumeKg, setCount, records }: WorkoutSummary, load: (kg: number) => string): ViewCardPart {
  const exercises = exerciseCount === 1 ? t.workouts.countExercisesOne(exerciseCount) : t.workouts.countExercises(exerciseCount);
  return {
    type: 'view_card',
    kind: 'workout_summary',
    title: name ?? t.workouts.freeWorkout,
    subtitle: `${today()} · ${exercises}`,
    ...(target ? { target } : {}),
    syncState: 'synced',
    stats: [
      { labelKey: 'assistant.view.stat.duration', value: t.health.durationMinutes(durationMinutes) },
      { labelKey: 'assistant.view.stat.volume', value: load(volumeKg) },
      { labelKey: 'assistant.view.stat.sets', value: count(setCount) },
      ...(records.length > 0 ? [{ labelKey: 'assistant.view.stat.records', value: count(records.length), tone: 'record' as const }] : []),
    ],
    rows: records.map(({ exerciseName, kind, value }) => {
      const label = Object.hasOwn(RECORDS, kind) ? `${RECORDS[kind]()}: ` : '';
      return { title: exerciseName, detail: `${label}${kind === 'max_reps' ? `${count(value)} ${t.assistant.workout.repsUnit}` : load(value)}`, state: 'record' };
    }),
    link: { destination: 'health.workoutSummary', entityId: sessionId },
  };
}
