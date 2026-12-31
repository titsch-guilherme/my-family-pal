// A meal of the menu with several foods and recipes (RN-ALI-CARDAPIO-026): what enters, what leaves and what changes, in the
// words of the card, and who may not eat what enters (RN-ALI-CARDAPIO-027).
import type { ToolContext } from '../../../ports/tools.ts';
import type { Card } from './confirmation-card.ts';
import { MAX_VALUE, fitted, portionLabel, type Meal } from './labels.ts';
import { dishConflicts } from './menu-conflicts.ts';
import type { FlexibleIngredient, MenuMeal } from './menu.ts';
import { measuredFood } from './portions.ts';
import { invalid, isRefusal, type Read, type Refusal } from './reads.ts';
import type { Conflict } from './restriction-conflicts.ts';

interface Serving {
  readonly measureId: string;
  readonly measureName: string;
  readonly quantity: number;
}

export interface PlanItem {
  readonly itemId: string;
  readonly name: string;
  readonly itemKind: 'recipe' | 'food';
  /** Of one serving of the plate, in the measure of `serving`; servings of a recipe. */
  readonly quantity: number;
  readonly serving?: Serving;
  readonly members?: ReadonlyArray<{ readonly memberId: string; readonly quantity: number }>;
  readonly flexibleIngredients?: readonly FlexibleIngredient[];
}

export interface AskedItem {
  readonly itemKind: 'recipe' | 'food';
  readonly itemId: string;
  readonly measureId?: string;
  readonly quantity: number;
}

/** The items of a meal; the only dish of the others is one too. */
export const itemsOf = (meal: MenuMeal | undefined): readonly PlanItem[] => {
  if (!meal) return [];
  const { items, recipeId, recipeName = '', itemKind = 'recipe', serving, flexibleIngredients } = meal;
  return items ?? [{ itemId: recipeId, name: recipeName, itemKind, quantity: serving?.quantity ?? 1, ...(serving ? { serving } : {}), ...(flexibleIngredients ? { flexibleIngredients } : {}) }];
};

/** "150 g", "1 concha", "2 porções". */
export const itemAmount = ({ serving }: Pick<PlanItem, 'serving'>, quantity: number, context: ToolContext): string => portionLabel(quantity, serving?.measureName ?? 'serving', context);

interface PlateChange {
  /** One for each item that enters, leaves or has another amount. */
  readonly pieces: readonly string[];
  readonly entered: readonly string[];
  readonly conflicts: readonly Conflict[];
  readonly mentions: NonNullable<Card['mentions']>;
}

export const plateChange = async (read: Read, before: readonly PlanItem[], asked: readonly AskedItem[], meal: Meal, context: ToolContext): Promise<PlateChange | Refusal> => {
  const entering = asked.filter(({ itemId }) => !before.some((each) => each.itemId === itemId));
  const dishes = new Map(await Promise.all(entering.map(async ({ itemId, itemKind }) => [itemId, await dishConflicts(read, { id: itemId, isFood: itemKind === 'food' }, itemKind === 'food' ? undefined : meal, context)] as const)));
  const pieces: string[] = [];
  for (const { itemId, itemKind, measureId, quantity } of asked) {
    const old = before.find((each) => each.itemId === itemId);
    let isSameMeasure = old && (!old.serving || measureId === old.serving.measureId);
    let amount = isSameMeasure ? itemAmount(old!, quantity, context) : itemAmount({}, quantity, context);
    if (itemKind === 'food' && !isSameMeasure) {
      // Without a measure it is the default one of the food, whatever the menu has: the service reads it the same way.
      const food = await measuredFood(read, { foodId: itemId, quantity, ...(measureId ? { measureId } : {}) }, context);
      if (isRefusal(food)) return food;
      amount = food.portion;
      isSameMeasure = food.chosen.measureId === old?.serving?.measureId;
    }
    if (!old) pieces.push(`+ ${dishes.get(itemId)?.name ?? ''} ${amount}`);
    else if (!isSameMeasure || old.quantity !== quantity) pieces.push(`${old.name} ${itemAmount(old, old.quantity, context)} → ${amount}`);
  }
  pieces.push(...before.filter(({ itemId }) => !asked.some((each) => each.itemId === itemId)).map(({ name }) => `− ${name}`));
  const found = [...dishes.values()];
  return {
    pieces,
    entered: found.map(({ name }) => name),
    conflicts: found.flatMap(({ name, conflicts }) => (found.length > 1 ? conflicts.map(({ text, short }) => ({ text: named(name, text), short: named(name, short) })) : conflicts)),
    mentions: [...new Map(found.flatMap((dish) => dish.mentions).map((member) => [member.memberId, member])).values()],
  };
};

/** With several dishes entering, the reason says of which; the end of the line, which says who, always fits. */
const named = (name: string, why: string): string => `${fitted(name, Math.max(12, MAX_VALUE - why.length - ': '.length))}: ${why}`;

export const NOT_IN_MEAL = invalid('This item is not in the meal: use the itemId that get_weekly_menu shows in it.');
