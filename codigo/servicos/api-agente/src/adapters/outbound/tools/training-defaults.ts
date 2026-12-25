import { numberLabel, textOf } from './labels.ts';
import { isRefusal, targetOf } from './reads.ts';
import type { DescribeDirect } from './results.ts';

interface TrainingDefaults {
  readonly sets: number;
  readonly reps: number;
  readonly durationSeconds: number;
  readonly restSeconds: number;
}

/** m:ss, as on the screen of preferences. */
const restClock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** What a new exercise comes with. The workouts that exist stay as they are (RN-SAU-TREINO-019). */
export const setTrainingDefaults: DescribeDirect = async (args, context, read) => {
  const { locale } = context;
  const memberId = String(args.memberId);
  const { sets, reps, durationSeconds, restSeconds } = args as unknown as TrainingDefaults;
  const whose = await targetOf(read, context, memberId);
  if (isRefusal(whose)) return whose;
  const title = textOf('preferences.training', locale);
  const meta = textOf('preferences.trainingMeta', locale, { sets: numberLabel(sets, locale), reps: numberLabel(reps, locale), seconds: numberLabel(durationSeconds, locale), rest: restClock(restSeconds) });
  const data = { note: 'Only for exercises added from now on: tell the person that the workouts they already have do not change.' };
  return { title: 'preferences.training', value: meta, record: title, ...whose, data, result: { title, meta, link: { destination: 'family.preferences', ...(whose.target ? { entityId: memberId } : {}) } } };
};
