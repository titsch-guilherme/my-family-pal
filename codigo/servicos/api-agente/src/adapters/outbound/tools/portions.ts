import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { UNIVERSAL_PORTIONS } from './card-lines.generated.ts';
import { foodAmountLabel, numberLabel, portionLabel, textOf } from './labels.ts';
import { ifFound, invalid, type Read, type Refusal } from './reads.ts';

export interface Values {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

export interface Marked {
  readonly name: string;
  readonly allergens: readonly string[];
  readonly notForDiets?: readonly string[];
}

interface Food extends Marked {
  readonly brand?: string | null;
  readonly state: 'solid' | 'liquid';
  readonly per100: Values;
  readonly measures: ReadonlyArray<{ readonly measureId?: string; readonly kind: string; readonly name?: string; readonly baseAmount: number }>;
  readonly defaultMeasureId?: string | null;
}

/** Limit of the contract for the name of an item of a card. */
export const MAX_TITLE = 120;

export const NONE: Values = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };

export const tenth = (value: number): number => Math.round((value + Number.EPSILON) * 10) / 10;

const combine = (values: Values, other: Values, by: (a: number, b: number) => number): Values => ({
  kcal: tenth(by(values.kcal, other.kcal)),
  proteinG: tenth(by(values.proteinG, other.proteinG)),
  carbsG: tenth(by(values.carbsG, other.carbsG)),
  fatG: tenth(by(values.fatG, other.fatG)),
});

/** As the service does when it saves the item. */
export const times = (values: Values, factor: number): Values => combine(values, NONE, (value) => value * factor);

export const plus = (values: Values, other: Values): Values => combine(values, other, (a, b) => a + b);

export const macrosOf = ({ proteinG, carbsG, fatG }: Values, locale: Locale): string => {
  const grams = (value: number): string => numberLabel(Math.round(value), locale);
  return textOf('recipes.macroLine', locale, { protein: grams(proteinG), carbs: grams(carbsG), fat: grams(fatG) });
};

interface KnownMeasure {
  readonly measureId: string;
  readonly name: string;
  readonly baseAmount: number;
}

type OwnMeasure = Food['measures'][number];

/** As the searches say it: a slice or a unit has no name of its own. */
const saidOf = ({ name, kind }: OwnMeasure): string => name ?? kind;

/** The searches say the default measure only by its name, so the name is as good as the id. */
const measureOf = ({ state, measures }: Food, asked: string): KnownMeasure | undefined => {
  const own = measures.find((each) => each.measureId === asked) ?? measures.find((each) => each.measureId && saidOf(each) === asked);
  if (own) return { measureId: own.measureId ?? asked, name: saidOf(own), baseAmount: own.baseAmount };
  const universal = UNIVERSAL_PORTIONS[asked];
  return universal?.unit === (state === 'liquid' ? 'mL' : 'g') ? { measureId: asked, name: asked, baseAmount: universal.baseAmount } : undefined;
};

interface AskedAmount {
  readonly foodId: string;
  /** As the search returned it, when the model says it. */
  readonly name?: string;
  readonly measureId?: string;
  readonly quantity?: number;
}

interface MeasuredFood {
  readonly food: Food;
  /** "1 fatia (50 g)". */
  readonly portion: string;
  readonly values: Values;
  readonly chosen: { readonly measureId: string; readonly quantity: number };
}

const wordsOf = (text: string): readonly string[] => text.normalize('NFD').replaceAll(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** The model mixes up ids of long lists: what it calls the food has to be in the name of the one it chose. */
const isNamed = ({ name, brand }: Food, said: string): boolean => {
  const own = new Set(wordsOf(`${name} ${brand ?? ''}`));
  return wordsOf(said).every((word) => own.has(word));
};

/** An amount of a food of the catalogs, with the values the service will calculate. */
export const measuredFood = async (read: Read, { foodId, name, measureId, quantity }: AskedAmount, context: ToolContext): Promise<MeasuredFood | Refusal> => {
  if (measureId && quantity === undefined) return invalid('With a measure, the quantity is needed. Without both, the default measure of the food is used.');
  const food = await ifFound(read<Food>('nutrition', 'GetFood', { foodId }));
  if (!food) return invalid(`No food has the id ${JSON.stringify(foodId)}: use only ids that search_foods returned.`);
  if (name !== undefined && !isNamed(food, name)) return invalid(`The id ${JSON.stringify(foodId)} is of ${JSON.stringify(food.name)}, not of ${JSON.stringify(name)}: use the id that came with that name.`);
  const plain = food.state === 'liquid' ? 'milliliter' : 'gram';
  const standard = food.defaultMeasureId;
  if (!measureId && !standard && quantity !== undefined) return invalid(`${JSON.stringify(food.name)} has no default measure: say in which one the quantity is.`);
  // Without a default measure of its own, it is 100 g or mL (RN-ALI-ALIMENTO-013).
  const [chosen, amount] = [measureId ?? standard ?? plain, quantity ?? (standard ? 1 : 100)];
  const measure = measureOf(food, chosen);
  if (!measure) {
    const known = [...food.measures.flatMap((each) => (each.measureId ? [`${each.measureId} (${saidOf(each)})`] : [])), plain];
    return invalid(`${JSON.stringify(food.name)} does not have this measure. The ones it has: ${known.join(', ')}.`);
  }
  const base = amount * measure.baseAmount;
  const portion = portionLabel(amount, measure.name, context);
  return {
    food,
    portion: chosen === plain ? portion : `${portion} (${foodAmountLabel(base, food.state === 'liquid' ? 'mL' : 'g', context)})`,
    values: times(food.per100, base / 100),
    chosen: { measureId: measure.measureId, quantity: amount },
  };
};
