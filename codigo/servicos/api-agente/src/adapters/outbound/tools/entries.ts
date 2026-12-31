import type { ToolContext } from '../../../ports/tools.ts';
import { isUniversalPortion, measureLabel, portionLabel, textOf, type Meal, type Measured } from './labels.ts';
import type { PlanItem } from './menu-items.ts';
import type { Values } from './portions.ts';
import { NOT_FOUND, invalid, isRefusal, type Read, type Refusal } from './reads.ts';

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
  /** The food, for the measures it defines. */
  readonly sourceId?: string;
  readonly quantity?: number;
  readonly measureId?: string;
  readonly measureName?: string;
  readonly values: Values;
}

export interface PlannedMeal {
  readonly meal: Meal;
  readonly recipeName: string;
  readonly portion: number;
  readonly kcal: number;
  /** Of a meal with several: what the member would eat of each one (RN-ALI-CARDAPIO-026). */
  readonly items?: ReadonlyArray<Pick<PlanItem, 'itemId' | 'name' | 'quantity' | 'serving'> & { readonly kcal: number }>;
}

export interface Diary {
  readonly entries: readonly DiaryEntry[];
  readonly plannedMeals?: readonly PlannedMeal[];
}

/** The model says where it saw the entry; what the card shows comes from the service. */
export const findProgressEntry = async (read: Read, { entryId, entryDate, memberId, measureId, performanceName }: Args): Promise<ProgressEntry | Refusal> => {
  const measure = { ...(measureId ? { measureId: String(measureId) } : {}), ...(performanceName ? { performanceName: String(performanceName) } : {}) };
  const { items } = await read<{ items: readonly ProgressEntry[] }>('health', 'GetProgressHistory', { memberId: String(memberId), from: String(entryDate), to: String(entryDate), ...measure });
  return items.find((each) => each.entryId === entryId) ?? NOT_FOUND;
};

export const diaryOf = (read: Read, memberId: unknown, date: unknown): Promise<Diary> => read<Diary>('nutrition', 'GetFoodDiary', { memberId: String(memberId), date: String(date) });

export const findDiaryEntry = async (read: Read, { entryId, entryDate, memberId }: Args): Promise<DiaryEntry | Refusal> =>
  (await diaryOf(read, memberId, entryDate)).entries.find((each) => each.entryId === entryId) ?? NOT_FOUND;

export const measureNameOf = async (read: Read, { sourceId }: Pick<DiaryEntry, 'sourceId'>, measureId: string): Promise<{ readonly name: string } | Refusal> => {
  if (isUniversalPortion(measureId)) return { name: measureId };
  if (!sourceId) return invalid('This entry has no other measures.');
  const { measures } = await read<{ measures: ReadonlyArray<{ readonly measureId?: string; readonly kind: string; readonly name?: string }> }>('nutrition', 'GetFood', { foodId: sourceId });
  const found = measures.find((each) => each.measureId === measureId);
  return found ? { name: found.name ?? found.kind } : invalid('The food does not have this measure.');
};

/** How much of it there will be, with what changes; nothing for quick calories. */
export const portionAfter = async (read: Read, entry: DiaryEntry, { quantity, measureId }: Args, context: ToolContext): Promise<{ readonly portion?: string } | Refusal> => {
  const amount = (quantity as number | undefined) ?? entry.quantity;
  // The measure it already has needs no lookup: of a recipe there is no food, and the food may be gone.
  const measure = measureId && measureId !== entry.measureId ? await measureNameOf(read, entry, String(measureId)) : { name: entry.measureName };
  if (isRefusal(measure)) return measure;
  return amount === undefined || !measure.name ? {} : { portion: portionLabel(amount, measure.name, context) };
};

/** The record of actions says which measure, never its value (RN-IA-LIMITES-015). */
export const recordedMeasure = (measured: Measured, { locale }: ToolContext): string =>
  measured.measureId === 'body-weight' ? textOf('assistant.actions.summary.logWeight', locale) : `${textOf('progress.recordAnyMeasure', locale)}: ${measureLabel(measured, locale)}`;
