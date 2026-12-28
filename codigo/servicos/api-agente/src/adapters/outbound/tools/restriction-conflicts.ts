// What the screens warn of before a person eats something (RN-ALI-RESTRICAO-006): the assistant and the MCP server check the
// same (RN-IA-LIMITES-003), with the same words.
import type { ToolContext } from '../../../ports/tools.ts';
import { FOOD_TRAITS, RESTRICTIONS, RESTRICTION_ALLERGENS } from './card-lines.generated.ts';
import { MAX_VALUE, fitted, textOf } from './labels.ts';
import type { Marked } from './portions.ts';
import type { Member, Read } from './reads.ts';

/** A food, or a recipe with its ingredients. */
export interface Edible extends Marked {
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

export const always = (text: string): Conflict => ({ text, short: text });

/** Why each of these may not suit the person, in the same order. Restrictions that cannot be read are a refusal, and never none. */
export const conflictsOf = async (read: Read, edibles: readonly Edible[], { memberId, displayName: member }: Pick<Member, 'memberId' | 'displayName'>, { locale }: ToolContext): Promise<ReadonlyArray<readonly Conflict[]>> => {
  const own = await read<Restrictions>('nutrition', 'GetDietaryRestrictions', { memberId });
  const { diet } = own;
  const inText = (name: string): string => name.toLocaleLowerCase(locale);
  const restrictionText = (allergen: string): string => {
    const restriction = own.restrictions.find((each) => RESTRICTION_ALLERGENS[each]?.includes(allergen));
    return inText((restriction ? RESTRICTIONS[restriction] : FOOD_TRAITS.allergens[allergen])?.[locale] ?? allergen);
  };
  const allergenConflict = ({ ingredients = [] }: Edible, allergen: string): Conflict => {
    const name = inText(FOOD_TRAITS.allergens[allergen]?.[locale] ?? allergen);
    const textWith = (contained: string): string => textOf('nutrition.restrictionWarning', locale, { allergen: contained, restriction: restrictionText(allergen), member });
    const short = textWith(name);
    const sources = ingredients.filter(({ allergens = [] }) => allergens.includes(allergen)).map((each) => each.name);
    // Long names of ingredients are cut here: at the end of the line is who cannot eat it.
    return { text: sources.length ? textWith(`${name} (${fitted(sources.join(', '), MAX_VALUE - short.length - ' ()'.length)})`) : short, short };
  };
  return edibles.map((edible) => [
    ...edible.allergens.filter((each) => own.excludedAllergens.includes(each)).map((each) => allergenConflict(edible, each)),
    ...(diet && edible.notForDiets?.includes(diet) ? [always(textOf('diary.dietWarning', locale, { diet: inText(FOOD_TRAITS.diets[diet]?.[locale] ?? diet), member }))] : []),
  ]);
};
