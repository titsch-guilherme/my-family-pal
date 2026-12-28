// What the screens ask before a dish goes into a meal of the menu (RN-ALI-RESTRICAO-005, RF-ALI-CARDAPIO-004 C03): the
// assistant checks the same (RN-IA-LIMITES-003), with the same words.
import type { ToolContext } from '../../../ports/tools.ts';
import { FOOD_TRAITS, RESTRICTIONS, RESTRICTION_ALLERGENS } from './card-lines.generated.ts';
import { MAX_VALUE, fitted, mealLabel, textOf, type Meal } from './labels.ts';
import type { Marked } from './portions.ts';
import type { Member, Read } from './reads.ts';

interface Dish extends Marked {
  /** Of a recipe: the meals it is for. */
  readonly meals?: readonly Meal[];
  /** Of a food: the meals it is offered for in the menu. */
  readonly menuMeals?: readonly Meal[];
  readonly ingredients?: ReadonlyArray<{ readonly name: string; readonly allergens?: readonly string[] }>;
}

interface Restrictions {
  readonly diet: string | null;
  readonly restrictions: readonly string[];
  readonly excludedAllergens: readonly string[];
}

export interface Conflict {
  readonly text: string;
  /** Without the ingredients it comes from: in a list, one line has the whole change. */
  readonly short: string;
}

/** A snack also serves the late one (RN-ALI-CARDAPIO-006). */
const serves = (meals: readonly Meal[], meal: Meal): boolean => meals.length === 0 || meals.includes(meal) || (meal === 'late_snack' && meals.includes('afternoon_snack'));

/** The dish and, one by one, why it may not suit the meal or who eats it. */
export const dishConflicts = async (
  read: Read,
  { id, isFood }: { readonly id: string; readonly isFood: boolean },
  meal: Meal,
  { locale }: ToolContext,
): Promise<{ readonly name: string; readonly conflicts: readonly Conflict[] }> => {
  const [dish, { items }] = await Promise.all([
    isFood ? read<Dish>('nutrition', 'GetFood', { foodId: id }) : read<Dish>('nutrition', 'GetRecipe', { recipeId: id }),
    read<{ items: readonly Member[] }>('family', 'ListFamilyMembers'),
  ]);
  const inText = (name: string): string => name.toLocaleLowerCase(locale);
  const mealText = (each: Meal): string => inText(mealLabel(each, locale));
  const restrictionText = (own: Restrictions, allergen: string): string => {
    const restriction = own.restrictions.find((each) => RESTRICTION_ALLERGENS[each]?.includes(allergen));
    return inText((restriction ? RESTRICTIONS[restriction] : FOOD_TRAITS.allergens[allergen])?.[locale] ?? allergen);
  };
  const allergenConflict = (own: Restrictions, allergen: string, member: string): Conflict => {
    const name = inText(FOOD_TRAITS.allergens[allergen]?.[locale] ?? allergen);
    const textWith = (contained: string): string => textOf('nutrition.restrictionWarning', locale, { allergen: contained, restriction: restrictionText(own, allergen), member });
    const short = textWith(name);
    const sources = (dish.ingredients ?? []).filter(({ allergens = [] }) => allergens.includes(allergen)).map((each) => each.name);
    // Long names of ingredients are cut here: at the end of the line is who cannot eat it.
    return { text: sources.length ? textWith(`${name} (${fitted(sources.join(', '), MAX_VALUE - short.length - ' ()'.length)})`) : short, short };
  };
  const always = (text: string): Conflict => ({ text, short: text });
  const ofMembers = await Promise.all(
    items
      // Who was only invited eats nothing yet, and has no restrictions to read.
      .filter(({ status }) => status === 'active')
      .map(async ({ memberId, displayName: member }) => {
        const own = await read<Restrictions>('nutrition', 'GetDietaryRestrictions', { memberId });
        const { diet } = own;
        return [
          ...dish.allergens.filter((each) => own.excludedAllergens.includes(each)).map((each) => allergenConflict(own, each, member)),
          ...(diet && dish.notForDiets?.includes(diet) ? [always(textOf('diary.dietWarning', locale, { diet: inText(FOOD_TRAITS.diets[diet]?.[locale] ?? diet), member }))] : []),
        ];
      }),
  );
  const meals = dish.meals ?? dish.menuMeals ?? [];
  return {
    name: dish.name,
    conflicts: [...(serves(meals, meal) ? [] : [always(textOf('menu.incompatibleMeal', locale, { meals: meals.map(mealText).join(', '), meal: mealText(meal) }))]), ...ofMembers.flat()],
  };
};
