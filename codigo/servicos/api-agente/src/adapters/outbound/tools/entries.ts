import type { ToolContext } from '../../../ports/tools.ts';
import { textOf, measureLabel, type Meal, type Measured } from './labels.ts';
import { NOT_FOUND, type Read, type Refusal } from './reads.ts';

type Args = Readonly<Record<string, unknown>>;

export interface ProgressEntry extends Measured {
  readonly entryId: string;
  readonly value: number;
  readonly date: string;
  readonly isGoalInitial?: boolean;
}

export interface DiaryEntry {
  readonly entryId: string;
  readonly meal: Meal;
  readonly name: string;
  readonly values: { readonly kcal: number };
}

export interface PlannedMeal {
  readonly meal: Meal;
  readonly recipeName: string;
  readonly portion: number;
  readonly kcal: number;
}

export interface Diary {
  readonly entries: readonly DiaryEntry[];
  readonly plannedMeals?: readonly PlannedMeal[];
}

/** The model says where it saw the entry; what the card shows comes from the service. */
export const findProgressEntry = async (read: Read, { entryId, entryDate, memberId, measureId, performanceName }: Args): Promise<ProgressEntry | Refusal> => {
  const measure = measureId ? { measureId: String(measureId) } : { performanceName: String(performanceName) };
  const { items } = await read<{ items: readonly ProgressEntry[] }>('health', 'GetProgressHistory', { memberId: String(memberId), from: String(entryDate), to: String(entryDate), ...measure });
  return items.find((each) => each.entryId === entryId) ?? NOT_FOUND;
};

export const diaryOf = (read: Read, memberId: unknown, date: unknown): Promise<Diary> => read<Diary>('nutrition', 'GetFoodDiary', { memberId: String(memberId), date: String(date) });

export const findDiaryEntry = async (read: Read, { entryId, entryDate, memberId }: Args): Promise<DiaryEntry | Refusal> =>
  (await diaryOf(read, memberId, entryDate)).entries.find((each) => each.entryId === entryId) ?? NOT_FOUND;

/** The record of actions says which measure, never its value (RN-IA-LIMITES-015). */
export const recordedMeasure = (measured: Measured, { locale }: ToolContext): string =>
  measured.measureId === 'body-weight' ? textOf('assistant.actions.summary.logWeight', locale) : `${textOf('progress.recordAnyMeasure', locale)}: ${measureLabel(measured, locale)}`;
