import type { Locale } from '../../../domain/message-request.ts';
import { RESTRICTIONS } from './card-lines.generated.ts';
import { card, cardOfSomeone } from './confirmation-card.ts';
import { diaryOf } from './entries.ts';
import { dateLabel, dayLabel, joined, mealLabel, numberLabel, textOf, type Meal } from './labels.ts';
import { invalid, isRefusal, targetOf } from './reads.ts';
import type { DescribeDirect } from './results.ts';

interface Targets {
  readonly kcal?: number | null;
  readonly proteinG: number | null;
  readonly carbsG: number | null;
  readonly fatG: number | null;
  readonly mode: 'grams' | 'percent';
  readonly percent?: { readonly carbs: number; readonly protein: number; readonly fat: number } | null;
}

/** In the way it is defined: grams, or calories and percentages. */
const targetsLabel = ({ mode, kcal, percent, ...grams }: Targets, locale: Locale): string => {
  const macro = (key: 'nutrition.carbs' | 'nutrition.protein' | 'nutrition.fat', value: number | null | undefined, unit: string) =>
    value === null || value === undefined ? undefined : `${textOf(key, locale)} ${numberLabel(value, locale)}${unit}`;
  if (mode === 'percent') {
    return joined(kcal ? `${numberLabel(kcal, locale)} kcal` : undefined, macro('nutrition.carbs', percent?.carbs, '%'), macro('nutrition.protein', percent?.protein, '%'), macro('nutrition.fat', percent?.fat, '%'));
  }
  return joined(macro('nutrition.carbs', grams.carbsG, ' g'), macro('nutrition.protein', grams.proteinG, ' g'), macro('nutrition.fat', grams.fatG, ' g'));
};

export const setMemberMacroTargets: DescribeDirect = async (args, context, read) => {
  const memberId = String(args.memberId);
  const whose = await targetOf(read, context, memberId);
  if (isRefusal(whose)) return whose;
  const title = textOf('targets.title', context.locale);
  const meta = targetsLabel(args.targets as Targets, context.locale);
  if (!meta) return invalid('At least one macro is needed.');
  return { title: 'targets.editTitle', value: meta, record: title, ...whose, result: { title, meta, link: { destination: 'nutrition.targets', entityId: memberId } } };
};

export const deleteMemberMacroTargets = card(async (read, args, context) => {
  const memberId = String(args.memberId);
  const [whose, { targets }] = await Promise.all([targetOf(read, context, memberId), read<{ targets: Targets | null }>('nutrition', 'GetMemberMacroTargets', { memberId })]);
  if (isRefusal(whose)) return whose;
  if (!targets) return invalid('There are no targets to remove.');
  const now = ['data', targetsLabel(targets, context.locale)] as const;
  // The texts of the screen speak to the person whose target it is.
  return whose.target ? { title: 'targets.remove', ...cardOfSomeone(whose, now) } : { title: 'targets.removeTitle', ...cardOfSomeone(whose, now, ['effect', { text: 'targets.removeBody' }]) };
});

/** The command replaces the set: the card says what comes in and what goes out, so that no allergy leaves unseen. */
export const setDietaryRestrictions = card(async (read, args, context) => {
  const { locale } = context;
  const memberId = String(args.memberId);
  const next = args as unknown as { readonly diet: string | null; readonly restrictions: readonly string[] };
  const [whose, current] = await Promise.all([targetOf(read, context, memberId), read<{ diet: string | null; restrictions: readonly string[] }>('nutrition', 'GetDietaryRestrictions', { memberId })]);
  if (isRefusal(whose)) return whose;
  const nameOf = (id: string): string => RESTRICTIONS[id]?.[locale] ?? id;
  const dietOf = (id: string | null): string => (id ? nameOf(id) : textOf('restrictions.noDiet', locale));
  const changes = [
    ...(next.diet === current.diet ? [] : [`${dietOf(current.diet)} → ${dietOf(next.diet)}`]),
    ...next.restrictions.filter((id) => !current.restrictions.includes(id)).map((id) => `+ ${nameOf(id)}`),
    ...current.restrictions.filter((id) => !next.restrictions.includes(id)).map((id) => `− ${nameOf(id)}`),
  ];
  if (changes.length === 0) return invalid('Nothing changes: these are already the diet and the restrictions.');
  const { note: who = '', ...shown } = cardOfSomeone(whose, ...changes.map((change) => ['change', change] as const), ...(whose.target ? [] : [['effect', { text: 'restrictions.explain' }] as const]));
  return { title: 'restrictions.title', ...shown, note: joined(who, ...changes), recorded: { note: who } };
});

/** The favorites are the family's (DEC-1563): the card does not name the member, whose id only says who may mark. */
export const setFavoriteItem: DescribeDirect = async (args, context, read) => {
  const { locale } = context;
  const id = String(args.itemId);
  const food = args.itemKind === 'food';
  const [whose, { name }] = await Promise.all([targetOf(read, context, String(args.memberId)), read<{ name: string }>('nutrition', food ? 'GetFood' : 'GetRecipe', food ? { foodId: id } : { recipeId: id })]);
  if (isRefusal(whose)) return whose;
  const title = args.favorite ? 'nutrition.markFavorite' : 'nutrition.unmarkFavorite';
  return { title, value: name, result: { title: name, meta: textOf(args.favorite ? 'nutrition.favorite' : title, locale), link: { destination: food ? 'nutrition.food' : 'nutrition.recipe', entityId: id } } };
};

export const copyDiaryMeal: DescribeDirect = async (args, context, read) => {
  const { locale } = context;
  const memberId = String(args.memberId);
  const [whose, { entries }] = await Promise.all([targetOf(read, context, memberId), diaryOf(read, memberId, args.fromDate)]);
  if (isRefusal(whose)) return whose;
  const copied = entries.filter(({ meal }) => meal === args.fromMeal);
  if (copied.length === 0) return invalid('There is nothing in that meal of that day.');
  const names = copied.map(({ name }) => name).join(', ');
  const between = (label: typeof dateLabel): string =>
    `${joined(mealLabel(args.fromMeal as Meal, locale), label(String(args.fromDate), context))} → ${joined(mealLabel(args.toMeal as Meal, locale), label(String(args.toDate), context))}`;
  return {
    title: 'diary.copyMealFromOtherDay',
    value: `${between(dateLabel)}: ${names}`,
    record: `${textOf('diary.copyMealFromOtherDay', locale)}: ${between(dayLabel)}`,
    ...whose,
    result: { title: names, meta: between(dateLabel), link: { destination: 'nutrition.diary', entityId: memberId } },
  };
};
