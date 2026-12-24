import type { ServiceSlug } from '@mfp/contracts';
import type { MessagePart } from '../../../domain/conversation.ts';
import type { ActionStep, PendingCommand } from '../../../domain/pending-action.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import type { Args, TO_CONFIRM } from './confirmation-card.ts';
import { diaryOf, findDiaryEntry, findProgressEntry, portionAfter, recordedMeasure } from './entries.ts';
import { FAMILY_RESULTS } from './family.ts';
import { addFoodMeasure, addFoodToFamily, createFood, setFoodAllergens, updateFood, updateRecipe } from './foods.ts';
import { createGoal, updateGoal } from './goals.ts';
import { MAX_VALUE, amountLabel, dateLabel, dayLabel, joined, mealLabel, measureLabel, numberLabel, portionLabel, textOf, type Meal, type Measured, type TextKey } from './labels.ts';
import { duplicateMeal, duplicateWeeklyMenu, updateMenuMeal } from './menu.ts';
import { copyDiaryMeal, setFavoriteItem, setMemberMacroTargets } from './member-nutrition.ts';
import { invalid, isRefusal, targetOf, type Read, type Refusal } from './reads.ts';
import { createCustomExercise, logWorkoutSession, updateCustomExercise } from './workouts.ts';

/** What the person sees of a command that needs no confirmation, written by the system (RN-IA-CONVERSA-006). */
export interface DirectCommand {
  /** For a list that has to be confirmed. */
  readonly title: TextKey;
  readonly value: string;
  /** Line for the record of actions, when `value` has a health value (RN-IA-LIMITES-015) or a day as of today. */
  readonly record?: string;
  readonly target?: ActionStep['target'];
  /** Card shown after it is made. */
  readonly result: { readonly title: string; readonly meta?: string; readonly link: { readonly destination: string; readonly entityId?: string } };
  /** The body of the command, when the tool takes other parameters than the contract. */
  readonly body?: Readonly<Record<string, unknown>>;
  /** What the card only has after the command, from its result, and the buttons that come after it. */
  readonly completed?: (result: unknown) => { readonly meta?: string; readonly shown?: readonly MessagePart[] };
  /** Id of what was created, for the link of the card. */
  readonly createdId?: (result: unknown, aggregateId: string) => string;
  /** What the tool adds to the command. */
  readonly added?: Args;
  /** Only of a simple record: the command that deletes what was created, from the result of the one that created it. */
  readonly undo?: (result: unknown) => PendingCommand;
}

/** Limit of the contract for the title of a card. */
const MAX_TITLE = 120;

export type DescribeDirect = (args: Readonly<Record<string, unknown>>, context: ToolContext, read: Read) => DirectCommand | Refusal | Promise<DirectCommand | Refusal | typeof TO_CONFIRM>;

const progressCard = (memberId: string, measured: Measured, value: number, date: string, context: ToolContext): DirectCommand['result'] => ({
  title: measureLabel(measured, context.locale),
  meta: joined(amountLabel(value, measured, context.locale), dateLabel(date, context)),
  link: { destination: 'health.progress', entityId: memberId },
});

const lineOf = ({ title, meta }: DirectCommand['result']): string => joined(title, meta);

const recordProgress: DescribeDirect = async (args, context, read) => {
  const memberId = String(args.memberId);
  const whose = await targetOf(read, context, memberId);
  if (isRefusal(whose)) return whose;
  const measured = args as Measured;
  const result = progressCard(memberId, measured, Number(args.value), String(args.date ?? context.today), context);
  return {
    title: 'progress.recordAnyMeasure',
    value: lineOf(result),
    record: recordedMeasure(measured, context),
    ...whose,
    result,
    // A dependent records, but does not delete.
    ...(context.member.role === 'dependent'
      ? {}
      : { undo: (made) => ({ service: 'health', name: 'DeleteProgressEntry', body: { familyId: context.member.familyId, entryId: (made as { entryId: string }).entryId } }) }),
  };
};

const updateProgressEntry: DescribeDirect = async (args, context, read) => {
  const memberId = String(args.memberId);
  const [whose, entry] = await Promise.all([targetOf(read, context, memberId), findProgressEntry(read, args)]);
  if (isRefusal(whose)) return whose;
  if (isRefusal(entry)) return entry;
  const result = progressCard(memberId, entry, Number(args.value ?? entry.value), String(args.date ?? entry.date), context);
  return { title: 'diary.editEntry', value: lineOf(result), record: `${textOf('diary.editEntry', context.locale)}: ${result.title}`, ...whose, result };
};

const logPlannedMeal: DescribeDirect = async (args, context, read) => {
  const { locale, member } = context;
  const memberId = String(args.memberId);
  const [whose, { plannedMeals = [] }] = await Promise.all([targetOf(read, context, memberId), diaryOf(read, memberId, args.date)]);
  if (isRefusal(whose)) return whose;
  const planned = plannedMeals.find(({ meal }) => meal === args.meal);
  if (!planned) return invalid('The menu has nothing planned for this meal of that day.');
  const servings = Number(args.servings ?? planned.portion);
  const date = String(args.date);
  const meal = mealLabel(planned.meal, locale);
  const when = joined(meal, dateLabel(date, context));
  return {
    title: 'diary.atePlanned',
    value: joined(planned.recipeName, when),
    record: `${textOf('diary.atePlanned', locale)}: ${joined(planned.recipeName, meal, dayLabel(date, context))}`,
    ...whose,
    result: { title: planned.recipeName, meta: joined(when, portionLabel(servings, 'serving', locale), `${numberLabel(Math.round((planned.kcal * servings) / planned.portion), locale)} kcal`), link: { destination: 'nutrition.diary', entityId: memberId } },
    undo: (made) => ({ service: 'nutrition', name: 'DeleteDiaryEntry', body: { familyId: member.familyId, entryId: (made as { entryIds: [string] }).entryIds[0] } }),
  };
};

const updateDiaryEntry: DescribeDirect = async (args, context, read) => {
  const memberId = String(args.memberId);
  const [whose, entry] = await Promise.all([targetOf(read, context, memberId), findDiaryEntry(read, args)]);
  if (isRefusal(whose)) return whose;
  if (isRefusal(entry)) return entry;
  const change = await portionAfter(read, entry, args, context);
  if (isRefusal(change)) return change;
  const date = String(args.entryDate);
  const meal = mealLabel((args.meal as Meal | undefined) ?? entry.meal, context.locale);
  const meta = joined(change.portion, meal, dateLabel(date, context));
  const result = { title: entry.name, meta, link: { destination: 'nutrition.diary', entityId: memberId } };
  const record = `${textOf('diary.editEntry', context.locale)}: ${joined(entry.name, meal, dayLabel(date, context))}`;
  return { title: 'diary.editEntry', value: lineOf(result), record, ...whose, result };
};

/** By command. One without its entry cannot be offered: the catalog refuses to load. */
export const RESULTS: Readonly<Record<string, DescribeDirect>> = {
  ...FAMILY_RESULTS,
  AddDependent: ({ displayName }, { locale }) => ({
    title: 'family.addDependent',
    value: String(displayName),
    result: { title: String(displayName), meta: textOf('badge.dependent', locale), link: { destination: 'family' } },
  }),
  AddFoodMeasure: addFoodMeasure,
  AddFoodToFamilyCatalog: addFoodToFamily,
  CopyDiaryMeal: copyDiaryMeal,
  CreateCustomExercise: createCustomExercise,
  CreateFood: createFood,
  CreateGoal: createGoal,
  DuplicateMeal: duplicateMeal,
  DuplicateWeeklyMenu: duplicateWeeklyMenu,
  LogPlannedMeal: logPlannedMeal,
  LogWorkoutSession: logWorkoutSession,
  RecordProgress: recordProgress,
  SetFavoriteItem: setFavoriteItem,
  SetFoodAllergens: setFoodAllergens,
  SetMemberMacroTargets: setMemberMacroTargets,
  UpdateCustomExercise: updateCustomExercise,
  UpdateDiaryEntry: updateDiaryEntry,
  UpdateFood: updateFood,
  UpdateGoal: updateGoal,
  UpdateMemberProfile: ({ memberId, displayName }) => ({
    title: 'adult.editName',
    value: String(displayName),
    target: { memberId: String(memberId), displayName: String(displayName) },
    result: { title: String(displayName), link: { destination: 'family' } },
  }),
  UpdateMenuMeal: updateMenuMeal,
  UpdateProgressEntry: updateProgressEntry,
  UpdateRecipe: updateRecipe,
};

/** `target` only for data of someone: in the family, the title already says who it is. */
export const resultCard = (domain: ServiceSlug, { result, target, createdId }: DirectCommand, { result: made, aggregateId }: { readonly result?: unknown; readonly aggregateId: string }): MessagePart => ({
  type: 'result_card',
  domain,
  ...result,
  title: result.title.slice(0, MAX_TITLE),
  ...(result.meta ? { meta: result.meta.slice(0, MAX_VALUE) } : {}),
  ...(createdId ? { link: { ...result.link, entityId: createdId(made, aggregateId) } } : {}),
  ...(target && domain !== 'family' ? { target } : {}),
});
