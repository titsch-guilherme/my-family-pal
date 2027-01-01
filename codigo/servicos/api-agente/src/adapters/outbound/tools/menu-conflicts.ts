// What the screens ask before a dish goes into a meal of the menu (RN-ALI-RESTRICAO-005, RF-ALI-CARDAPIO-004 C03): the
// assistant checks the same (RN-IA-LIMITES-003), with the same words.
import type { ToolContext } from '../../../ports/tools.ts';
import { mealLabel, textOf, type Meal } from './labels.ts';
import type { Member, Read } from './reads.ts';
import { always, conflictsOf, type Conflict, type Edible } from './restriction-conflicts.ts';

interface Dish extends Edible {
  /** Of a recipe: the meals it is for. */
  readonly meals?: readonly Meal[];
  /** Of a food: the meals it is offered for in the menu. */
  readonly menuMeals?: readonly Meal[];
}

/** A snack also serves the late one (RN-ALI-CARDAPIO-006). */
const serves = (meals: readonly Meal[], meal: Meal): boolean => meals.length === 0 || meals.includes(meal) || (meal === 'late_snack' && meals.includes('afternoon_snack'));

/** The dish and, one by one, why it may not suit the meal or who eats it. */
export const dishConflicts = async (
  read: Read,
  { id, isFood }: { readonly id: string; readonly isFood: boolean },
  /** Nothing when it may go into any meal: a food picked for one (RN-ALI-CARDAPIO-027). */
  meal: Meal | undefined,
  context: ToolContext,
): Promise<{ readonly name: string; readonly conflicts: readonly Conflict[]; readonly mentions: ReadonlyArray<Pick<Member, 'memberId' | 'displayName'>> }> => {
  const [dish, { items }] = await Promise.all([
    isFood ? read<Dish>('nutrition', 'GetFood', { foodId: id }) : read<Dish>('nutrition', 'GetRecipe', { recipeId: id }),
    read<{ items: readonly Member[] }>('family', 'ListFamilyMembers'),
  ]);
  const { locale } = context;
  const mealText = (each: Meal): string => mealLabel(each, locale).toLocaleLowerCase(locale);
  // Who was only invited eats nothing yet, and has no restrictions to read.
  const members = items.filter(({ status }) => status === 'active');
  const ofMembers = await Promise.all(members.map((member) => conflictsOf(read, [dish], member, context)));
  const meals = dish.meals ?? dish.menuMeals ?? [];
  return {
    name: dish.name,
    conflicts: [...(!meal || serves(meals, meal) ? [] : [always(textOf('menu.incompatibleMeal', locale, { meals: meals.map(mealText).join(', '), meal: mealText(meal) }))]), ...ofMembers.flat(2)],
    mentions: members.filter((_, index) => ofMembers[index]?.flat().length).map(({ memberId, displayName }) => ({ memberId, displayName })),
  };
};
