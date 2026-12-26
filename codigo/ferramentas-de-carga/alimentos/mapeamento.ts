// Maps one USDA FoodData Central item (Foundation or SR Legacy, JSON release) to an item of the base food catalog of
// servico-alimentacao (the `BaseFoodView` shape, ADR-0046 and ADR-0074). Pure functions: the generator (`gerar.ts`)
// and its tests use them; nothing here reads files or the network.

export interface UsdaNutrient {
  readonly nutrient?: { readonly number?: string; readonly unitName?: string };
  readonly amount?: number;
}

export interface UsdaPortion {
  readonly id: number;
  readonly amount?: number;
  readonly value?: number;
  readonly modifier?: string;
  readonly gramWeight?: number;
  readonly measureUnit?: { readonly name?: string; readonly abbreviation?: string };
  readonly portionDescription?: string;
}

export interface UsdaFood {
  readonly fdcId: number;
  readonly description: string;
  readonly dataType?: string;
  readonly foodCategory?: { readonly description?: string };
  readonly foodNutrients?: ReadonlyArray<UsdaNutrient>;
  readonly foodPortions?: ReadonlyArray<UsdaPortion>;
}

export interface Measure {
  readonly measureId: string;
  readonly kind: 'custom';
  readonly name: string;
  readonly baseAmount: number;
}

export interface BaseFood {
  readonly foodId: string;
  readonly origin: 'carga';
  readonly source: 'usda-foundation' | 'usda-sr-legacy';
  readonly name: string;
  readonly brand: null;
  readonly barcode: null;
  readonly state: 'solid' | 'liquid';
  readonly category: string;
  readonly per100: { readonly kcal: number; readonly proteinG: number; readonly carbsG: number; readonly fatG: number };
  readonly nutrientsPer100: Readonly<Record<string, number>>;
  readonly measures: ReadonlyArray<Measure>;
  readonly defaultMeasureId: string | null;
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
  readonly verified: true;
  readonly active: true;
}

export type Discard = { readonly fdcId: number; readonly name: string; readonly reason: string };

/** USDA food groups (Foundation and SR Legacy) -> ids of ART-CATEGORIAS-ALIMENTOS (RN-ALI-ALIMENTO-015). */
export const CATEGORY_OF: Readonly<Record<string, string>> = {
  'Beef Products': 'beef',
  'Vegetables and Vegetable Products': 'vegetables',
  'Baked Products': 'bread-and-bakery',
  'Lamb, Veal, and Game Products': 'other',
  'Fruits and Fruit Juices': 'fruits',
  'Poultry Products': 'poultry',
  Beverages: 'beverages',
  Sweets: 'sweets-and-desserts',
  'Baby Foods': 'prepared-meals',
  'Pork Products': 'pork',
  'Dairy and Egg Products': 'dairy',
  'Legumes and Legume Products': 'legumes',
  'Fast Foods': 'prepared-meals',
  'Finfish and Shellfish Products': 'fish-and-seafood',
  'Soups, Sauces, and Gravies': 'sauces-and-condiments',
  'Cereal Grains and Pasta': 'grains-and-cereals',
  'Fats and Oils': 'fats-and-oils',
  'Breakfast Cereals': 'grains-and-cereals',
  'Sausages and Luncheon Meats': 'pork',
  Snacks: 'snacks',
  'American Indian/Alaska Native Foods': 'other',
  'Nut and Seed Products': 'nuts-and-seeds',
  'Restaurant Foods': 'prepared-meals',
  'Meals, Entrees, and Side Dishes': 'prepared-meals',
  'Spices and Herbs': 'sauces-and-condiments',
};

/** USDA nutrient numbers -> optional nutrients of ART-NUTRIENTES (g, except cholesterol, sodium and potassium in mg). */
const OPTIONAL: ReadonlyArray<readonly [string, ReadonlyArray<string>]> = [
  ['fiber', ['291']],
  ['sugars', ['269', '2000']],
  ['added-sugars', ['539']],
  ['saturated-fat', ['606']],
  ['trans-fat', ['605']],
  ['cholesterol', ['601']],
  ['sodium', ['307']],
  ['potassium', ['306']],
];

const round = (n: number, d: number) => Math.round(n * 10 ** d) / 10 ** d;

function amounts(food: UsdaFood): Map<string, number> {
  const out = new Map<string, number>();
  for (const n of food.foodNutrients ?? []) {
    const num = n.nutrient?.number;
    if (num && typeof n.amount === 'number' && Number.isFinite(n.amount) && !out.has(num)) out.set(num, n.amount);
  }
  return out;
}

function energyKcal(a: Map<string, number>): number | undefined {
  // 208 is the label energy; Foundation foods often carry only the Atwater values (958 general, 957 specific) or kJ.
  for (const num of ['208', '958', '957']) {
    const v = a.get(num);
    if (v !== undefined) return v;
  }
  const kj = a.get('268');
  return kj === undefined ? undefined : kj / 4.184;
}

/** A name without extra spaces: the family's copy is saved by a form that cleans it, and that must not count as an edit. */
const cleanName = (name: string) => name.trim().replace(/\s+/g, ' ');

/**
 * What the family's copy of the item needs to be saved again unchanged: the forms send the macros with one decimal, and
 * rounded they must still add up to at most 100 g (RN-ALI-ALIMENTO-005). The excess comes out of the largest one.
 */
export function tidy<T extends { readonly name: string; readonly per100: BaseFood['per100'] }>(item: T): T {
  const macros = { proteinG: item.per100.proteinG, carbsG: item.per100.carbsG, fatG: item.per100.fatG };
  const excess = round(Object.values(macros).reduce((sum, v) => sum + round(v, 1), 0) - 100, 1);
  if (excess > 0) {
    const largest = (Object.keys(macros) as (keyof typeof macros)[]).reduce((a, b) => (macros[b] > macros[a] ? b : a));
    macros[largest] = round(round(macros[largest], 1) - excess, 1);
  }
  return { ...item, name: cleanName(item.name), per100: { ...item.per100, ...macros } };
}

const words = (name: string) => ` ${name.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
const has = (w: string, terms: ReadonlyArray<string>) => terms.some((t) => w.includes(` ${t} `) || w.includes(` ${t}s `));

/**
 * Allergens by the name and the food group (ART-RESTRICOES ids). USDA has no allergen field for these datasets, so
 * this is a conservative keyword heuristic: it errs on the side of marking. The load report lists the rule.
 */
export function allergensOf(name: string, group: string): string[] {
  const w = words(name);
  const out = new Set<string>();
  const dairyEgg = group === 'Dairy and Egg Products';
  if (has(w, ['egg', 'eggnog', 'mayonnaise']) || (dairyEgg && has(w, ['egg']))) out.add('egg');
  if (has(w, ['milk', 'cheese', 'yogurt', 'butter', 'cream', 'whey', 'casein', 'buttermilk', 'kefir', 'ghee']) && !has(w, ['peanut butter', 'cocoa butter', 'coconut milk', 'soymilk', 'almond milk', 'rice milk', 'oat milk']))
    out.add('milk');
  if (dairyEgg && !out.has('egg')) out.add('milk');
  if (group === 'Finfish and Shellfish Products') {
    if (has(w, ['shrimp', 'crab', 'lobster', 'crayfish', 'prawn', 'crustaceans'])) out.add('crustacean-shellfish');
    else if (has(w, ['clam', 'oyster', 'mussel', 'scallop', 'squid', 'octopus', 'snail', 'whelk', 'abalone', 'cuttlefish', 'mollusks'])) out.add('mollusks');
    else out.add('fish');
  }
  if (has(w, ['peanut'])) out.add('peanut');
  if (has(w, ['almond', 'walnut', 'pecan', 'cashew', 'pistachio', 'hazelnut', 'filbert', 'macadamia', 'brazilnut', 'pine nut', 'chestnut', 'nut'])) {
    if (!has(w, ['peanut', 'coconut', 'nutmeg', 'butternut', 'doughnut', 'donut'])) out.add('tree-nuts');
  }
  if (has(w, ['soy', 'soybean', 'tofu', 'tempeh', 'edamame', 'miso', 'natto', 'soymilk'])) out.add('soy');
  if (has(w, ['sesame', 'tahini'])) out.add('sesame');
  if (has(w, ['wheat', 'bread', 'flour', 'pasta', 'spaghetti', 'macaroni', 'noodle', 'couscous', 'bulgur', 'semolina', 'cracker', 'cookie', 'cake', 'pie', 'biscuit', 'muffin', 'bagel', 'croissant', 'pretzel', 'waffle', 'pancake', 'tortilla', 'pizza', 'farina', 'seitan'])) {
    if (!has(w, ['corn tortilla', 'rice cracker', 'rice noodle', 'rice flour', 'corn flour', 'buckwheat'])) {
      out.add('wheat');
      out.add('gluten-cereals');
    }
  }
  if (has(w, ['barley', 'rye', 'malt', 'spelt', 'triticale'])) out.add('gluten-cereals');
  return [...out].sort();
}

/** Diets the item does not fit (ART-RESTRICOES), by the food group and the allergens. */
export function notForDietsOf(group: string, name: string, allergens: ReadonlyArray<string>): string[] {
  const meat = ['Beef Products', 'Pork Products', 'Poultry Products', 'Lamb, Veal, and Game Products', 'Sausages and Luncheon Meats'];
  const w = words(name);
  if (meat.includes(group) || has(w, ['beef', 'pork', 'chicken', 'turkey', 'ham', 'bacon', 'lamb', 'veal', 'meat', 'sausage', 'gelatin', 'lard'])) {
    return ['pescatarian', 'vegan', 'vegetarian'];
  }
  if (group === 'Finfish and Shellfish Products' || allergens.some((a) => ['fish', 'crustacean-shellfish', 'mollusks'].includes(a))) return ['vegan', 'vegetarian'];
  if (allergens.includes('milk') || allergens.includes('egg') || has(w, ['honey'])) return ['vegan'];
  return [];
}

function measuresOf(food: UsdaFood): Measure[] {
  const out: Measure[] = [];
  const seen = new Set<string>();
  const portions = [...(food.foodPortions ?? [])].sort((a, b) => a.id - b.id);
  for (const p of portions) {
    const unit = p.measureUnit?.name && p.measureUnit.name !== 'undetermined' ? p.measureUnit.name : '';
    if (unit === 'RACC') continue;
    const qty = p.amount ?? p.value ?? 1;
    if (!p.gramWeight || !(qty > 0) || !(p.gramWeight > 0)) continue;
    const label = [unit, p.modifier?.trim() ?? '', p.portionDescription?.trim() ?? ''].filter((s) => s && !/^\d+$/.test(s)).join(', ').replace(/\s+/g, ' ').trim();
    if (!label) continue;
    const name = label.length > 60 ? `${label.slice(0, 59)}…` : label;
    if (seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push({ measureId: `usda-porcao-${p.id}`, kind: 'custom', name, baseAmount: round(p.gramWeight / qty, 2) });
    if (out.length === 8) break;
  }
  return out;
}

/** One USDA item -> one base item, or the reason it is left out (ADR-0074 item 6). */
export function mapFood(food: UsdaFood, source: BaseFood['source']): BaseFood | Discard {
  const name = food.description?.trim();
  if (!name) return { fdcId: food.fdcId, name: '', reason: 'sem nome' };
  const a = amounts(food);
  const kcal = energyKcal(a);
  const protein = a.get('203');
  const carbs = a.get('205');
  const fat = a.get('204');
  if (kcal === undefined || protein === undefined || carbs === undefined || fat === undefined) {
    return { fdcId: food.fdcId, name, reason: 'sem energia, proteína, carboidrato ou gordura' };
  }
  if ([kcal, protein, carbs, fat].some((v) => v < 0) || protein + carbs + fat > 100.5 || kcal > 902) {
    return { fdcId: food.fdcId, name, reason: 'valores impossíveis' };
  }
  const nutrientsPer100: Record<string, number> = {};
  for (const [id, nums] of OPTIONAL) {
    const v = nums.map((n) => a.get(n)).find((x) => x !== undefined);
    if (v !== undefined && v >= 0) nutrientsPer100[id] = round(v, 2);
  }
  const mufa = a.get('645');
  const pufa = a.get('646');
  if (mufa !== undefined || pufa !== undefined) nutrientsPer100['unsaturated-fat'] = round((mufa ?? 0) + (pufa ?? 0), 2);
  const group = food.foodCategory?.description ?? '';
  const allergens = allergensOf(name, group);
  const measures = measuresOf(food);
  const sorted: Record<string, number> = {};
  for (const k of Object.keys(nutrientsPer100).sort()) sorted[k] = nutrientsPer100[k] as number;
  return {
    foodId: `usda-${food.fdcId}`,
    origin: 'carga',
    source,
    name,
    brand: null,
    barcode: null,
    state: group === 'Beverages' || /\b(juice|milk|beverage|drink|soda|broth)\b/i.test(name.split(',')[0] ?? '') ? 'liquid' : 'solid',
    category: CATEGORY_OF[group] ?? 'other',
    per100: { kcal: round(kcal, 1), proteinG: round(protein, 2), carbsG: round(carbs, 2), fatG: round(fat, 2) },
    nutrientsPer100: sorted,
    measures,
    defaultMeasureId: measures[0]?.measureId ?? null,
    allergens,
    notForDiets: notForDietsOf(group, name, allergens),
    verified: true,
    active: true,
  };
}

export const isDiscard = (x: BaseFood | Discard): x is Discard => 'reason' in x;
