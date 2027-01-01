import type { ServiceSlug } from '@mfp/contracts';
import type { MessagePart } from '../../../domain/conversation.ts';
import type { ActionStep, PendingCommand } from '../../../domain/pending-action.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import type { Args, TO_CONFIRM } from './confirmation-card.ts';
import { diaryOf, findDiaryEntry, findProgressEntry, portionAfter, recordedMeasure } from './entries.ts';
import { FAMILY_RESULTS } from './family.ts';
import { createCompositeFood, updateCompositeFood } from './composite-foods.ts';
import { addFoodMeasure, addFoodToFamily, createFood, setFoodAllergens, updateFood, updateRecipe, withMeasureIds, type Ingredient } from './foods.ts';
import { logFood } from './food-log.ts';
import { createGoal, updateGoal } from './goals.ts';
import { amountLabel, dateLabel, dayLabel, fitted, joined, mealLabel, measureLabel, numberLabel, portionLabel, textOf, type Meal, type Measured, type TextKey } from './labels.ts';
import { itemAmount } from './menu-items.ts';
import { duplicateMeal, duplicateWeeklyMenu, updateMenuMeal } from './menu.ts';
import { generateWeeklyMenu } from './menu-generation.ts';
import { setTrainingDefaults } from './training-defaults.ts';
import { createWorkout, setWorkoutPlan, updateWorkout } from './workout-changes.ts';
import { macrosOf, type Values } from './portions.ts';
import { copyDiaryMeal, setFavoriteItem, setMemberMacroTargets } from './member-nutrition.ts';
import { invalid, isRefusal, targetOf, type Read, type Refusal } from './reads.ts';
import { addShoppingItems, setShoppingItemsChecked, updateShoppingItem } from './shopping.ts';
import { createCustomExercise, logWorkoutSession, setExerciseVideo, updateCustomExercise } from './workouts.ts';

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
  /** What the model tells the person and the card does not say. */
  readonly data?: unknown;
  /** What the tool adds to the command. */
  readonly added?: Args;
  /** What was asked for in the command, one by one, in words: the card says the ones that were applied. */
  readonly requests?: readonly string[];
  /** Only of a simple record: the command that deletes what was created, from the result of the one that created it. */
  readonly undo?: (result: unknown) => PendingCommand;
}

/** Limit of the contract for the title of a card. */
const MAX_TITLE = 120;

export type DescribeDirect = (args: Readonly<Record<string, unknown>>, context: ToolContext, read: Read) => DirectCommand | Refusal | Promise<DirectCommand | Refusal | typeof TO_CONFIRM>;

const progressCard = (memberId: string, measured: Measured, value: number, date: string, context: ToolContext): DirectCommand['result'] => ({
  title: measureLabel(measured, context.locale),
  meta: joined(amountLabel(value, measured, context), dateLabel(date, context)),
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
  const asked = args.items as ReadonlyArray<{ readonly itemId: string; readonly quantity?: number }> | undefined;
  const eaten = (asked ?? []).map(({ itemId, quantity }) => {
    const item = planned.items?.find((each) => each.itemId === itemId);
    return item && { name: item.name, amount: itemAmount(item, quantity ?? item.quantity, context), kcal: item.quantity > 0 ? (item.kcal * (quantity ?? item.quantity)) / item.quantity : 0 };
  });
  if (eaten.includes(undefined)) return invalid('One of these items is not in this meal: use the itemId that get_food_diary shows in plannedMeals.');
  const items = eaten.filter((each) => each !== undefined);
  const servings = Number(args.servings ?? planned.portion);
  const name = items.length ? fitted(items.map((each) => each.name).join(', '), MAX_TITLE) : planned.recipeName;
  const portion = items.length === 1 ? items[0]!.amount : items.length ? '' : portionLabel(servings, 'serving', context);
  const kcal = items.length ? items.reduce((sum, each) => sum + each.kcal, 0) : (planned.kcal * servings) / planned.portion;
  // Each item is an entry of its own, and what is undone in one touch is one entry.
  const isOneEntry = (items.length || (planned.items?.length ?? 1)) === 1;
  const date = String(args.date);
  const meal = mealLabel(planned.meal, locale);
  const when = joined(meal, dateLabel(date, context));
  return {
    title: 'diary.atePlanned',
    value: joined(name, when),
    record: `${textOf('diary.atePlanned', locale)}: ${joined(name, meal, dayLabel(date, context))}`,
    ...whose,
    result: { title: name, meta: joined(when, portion, `${numberLabel(Math.round(kcal), locale)} kcal`), link: { destination: 'nutrition.diary', entityId: memberId } },
    ...(isOneEntry ? { undo: (made) => ({ service: 'nutrition', name: 'DeleteDiaryEntry', body: { familyId: member.familyId, entryId: (made as { entryIds: [string] }).entryIds[0] } }) } : {}),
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
  // Quick calories: the entry with its new values (RF-ALI-DIARIO-020). The record of actions never says a value.
  const values = args.quick ? { ...entry.values, ...(args.quick as Partial<Values>) } : undefined;
  const name = args.quickName === undefined ? entry.name : ((args.quickName as string | null) ?? textOf('addFood.quickCalories', context.locale));
  const meta = joined(change.portion, values && `${numberLabel(values.kcal, context.locale)} kcal`, values && macrosOf(values, context.locale), meal, dateLabel(date, context));
  const result = { title: name, meta, link: { destination: 'nutrition.diary', entityId: memberId } };
  const record = `${textOf('diary.editEntry', context.locale)}: ${joined(name, meal, dayLabel(date, context))}`;
  return { title: 'diary.editEntry', value: lineOf(result), record, ...whose, result };
};

/** Only of a channel without proposal cards (RN-IA-MCP-005): the assistant proposes it. */
const createRecipe: DescribeDirect = async ({ name, ingredients: asked }, context, read) => {
  const ingredients = await withMeasureIds(read, asked as readonly Ingredient[], [], context);
  if (isRefusal(ingredients)) return ingredients;
  return {
    title: 'recipes.newRecipeTitle',
    value: String(name),
    result: { title: String(name), link: { destination: 'nutrition.recipe' } },
    createdId: (made) => (made as { recipeId: string }).recipeId,
    added: { ingredients },
  };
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
  AddShoppingItems: addShoppingItems,
  CreateWorkout: createWorkout,
  SetWorkoutPlan: setWorkoutPlan,
  UpdateWorkout: updateWorkout,
  AddFoodToFamilyCatalog: addFoodToFamily,
  CopyDiaryMeal: copyDiaryMeal,
  CreateCustomExercise: createCustomExercise,
  CreateCompositeFood: createCompositeFood,
  CreateFood: createFood,
  CreateGoal: createGoal,
  CreateRecipe: createRecipe,
  DuplicateMeal: duplicateMeal,
  DuplicateWeeklyMenu: duplicateWeeklyMenu,
  GenerateWeeklyMenu: generateWeeklyMenu,
  LogFood: logFood,
  LogPlannedMeal: logPlannedMeal,
  LogWorkoutSession: logWorkoutSession,
  RecordProgress: recordProgress,
  SetExerciseVideo: setExerciseVideo,
  SetFavoriteItem: setFavoriteItem,
  SetFoodAllergens: setFoodAllergens,
  SetMemberMacroTargets: setMemberMacroTargets,
  SetShoppingItemsChecked: setShoppingItemsChecked,
  SetTrainingDefaults: setTrainingDefaults,
  UpdateCustomExercise: updateCustomExercise,
  UpdateDiaryEntry: updateDiaryEntry,
  UpdateCompositeFood: updateCompositeFood,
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
  UpdateShoppingItem: updateShoppingItem,
};

/** Which requests of the command the service could not meet: it says `constraint:<index>:<reason>` for each one. */
export const unmetIn = (made: unknown): ReadonlySet<number> => {
  const { warnings = [] } = (made ?? {}) as { readonly warnings?: readonly string[] };
  return new Set(warnings.flatMap((code) => /^constraint:(\d+):/.exec(code)?.[1] ?? []).map(Number));
};

/** The meta of a card, with the requests that were applied. */
const metaOf = ({ result, requests = [] }: DirectCommand, made: unknown): string => {
  const unmet = unmetIn(made);
  return joined(...(result.meta ? [result.meta] : []), ...requests.filter((_, index) => !unmet.has(index)));
};

/** `target` only for data of someone: in the family, the title already says who it is. */
export const resultCard = (domain: ServiceSlug, command: DirectCommand, { result: made, aggregateId }: { readonly result?: unknown; readonly aggregateId: string }): MessagePart => {
  const { result, target, createdId } = command;
  const meta = metaOf(command, made);
  return {
    type: 'result_card',
    domain,
    ...result,
    title: result.title.slice(0, MAX_TITLE),
    ...(meta ? { meta: fitted(meta) } : {}),
    ...(createdId ? { link: { ...result.link, entityId: createdId(made, aggregateId) } } : {}),
    ...(target && domain !== 'family' ? { target } : {}),
  };
};
