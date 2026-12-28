// `log_food`, only of a channel without proposal cards (RN-IA-MCP-005): the assistant proposes the meal instead.
import type { ActionStep } from '../../../domain/pending-action.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { TO_CONFIRM, card, cardOfSomeone, type Args } from './confirmation-card.ts';
import { MAX_VALUE, dateLabel, dayLabel, fitted, joined, mealLabel, textOf, type Meal } from './labels.ts';
import { isRefusal, targetOf, type Read, type Refusal } from './reads.ts';
import { conflictsOf, type Edible } from './restriction-conflicts.ts';
import type { DescribeDirect } from './results.ts';

interface Item {
  readonly kind: 'food' | 'recipe' | 'quick';
  readonly foodId?: string;
  readonly recipeId?: string;
}

interface Log {
  readonly whose: { readonly target?: ActionStep['target'] };
  /** Item by item, why it may not suit who eats it (RN-ALI-DIARIO-012). */
  readonly warnings: readonly string[];
}

/** Each food and each recipe once. Quick calories say nothing of what was eaten. */
const ediblesIn = (read: Read, items: readonly Item[]): Promise<readonly Edible[]> => {
  const idsOf = (kind: Item['kind'], id: 'foodId' | 'recipeId'): string[] => [...new Set(items.filter((item) => item.kind === kind).flatMap((item) => item[id] ?? []))];
  return Promise.all([
    ...idsOf('food', 'foodId').map((foodId) => read<Edible>('nutrition', 'GetFood', { foodId })),
    ...idsOf('recipe', 'recipeId').map((recipeId) => read<Edible>('nutrition', 'GetRecipe', { recipeId })),
  ]);
};

const logOf = async (read: Read, args: Args, context: ToolContext): Promise<Log | Refusal> => {
  const { member } = context;
  const whose = await targetOf(read, context, String(args.memberId));
  if (isRefusal(whose)) return whose;
  const edibles = await ediblesIn(read, args.items as readonly Item[]);
  if (edibles.length === 0) return { whose, warnings: [] };
  const conflicts = await conflictsOf(read, edibles, whose.target ?? member, context);
  const warnings = edibles.flatMap(({ name }, index) =>
    (conflicts[index] ?? []).map(({ text, short }) => {
      const why = name.length + text.length + ': '.length <= MAX_VALUE ? text : short;
      return `${fitted(name, MAX_VALUE - why.length - ': '.length)}: ${why}`;
    }),
  );
  return { whose, warnings };
};

const whenOf = ({ meal, date }: Args, context: ToolContext, label: typeof dateLabel): string => joined(mealLabel(meal as Meal, context.locale), label(String(date), context));

/** Made at once, unless something in it may not suit who eats it: then the person hears of it before (RN-ALI-DIARIO-012). */
export const logFood: DescribeDirect = async (args, context, read) => {
  const log = await logOf(read, args, context);
  if (isRefusal(log)) return log;
  if (log.warnings.length > 0) return TO_CONFIRM;
  const date = String(args.date);
  return {
    title: 'recipes.logToDiary',
    value: whenOf(args, context, dateLabel),
    record: `${textOf('recipes.logToDiary', context.locale)}: ${whenOf(args, context, dayLabel)}`,
    ...log.whose,
    result: { title: mealLabel(args.meal as Meal, context.locale), meta: dateLabel(date, context), link: { destination: 'nutrition.diary', entityId: String(args.memberId) } },
  };
};

export const confirmLogFood = card(async (read, args, context) => {
  const log = await logOf(read, args, context);
  if (isRefusal(log)) return log;
  const when = whenOf(args, context, dateLabel);
  return {
    title: 'recipes.logToDiary',
    ...cardOfSomeone(log.whose, ['data', when], ...log.warnings.map((warning) => ['effect', warning] as const)),
    note: when,
    // The record of actions keeps no health data (RN-IA-LIMITES-015).
    recorded: { note: whenOf(args, context, dayLabel) },
  };
});
