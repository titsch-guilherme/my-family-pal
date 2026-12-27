// Maps one product of the Open Food Facts export (reduced by `extrair.ts`) to an item of the branded food catalog of
// servico-alimentacao: the same shape as the base items (`BaseFoodView`), RN-ALI-ALIMENTO-022. Pure functions: the
// generator (`gerar.ts`) and the tests use them; nothing here reads files or the network.
import { tidy } from '../alimentos/mapeamento.ts';

export interface OffNutrient {
  readonly value?: number;
  readonly unit?: string;
  /** Where the value came from: `packaging`, `manufacturer`, `usda`… or `estimate` (computed from the ingredients). */
  readonly source?: string;
  readonly modifier?: string;
}

/** The export mixes two shapes: `nutrition` (since schema 1003) and the older flat `nutriments`, in grams and kJ. */
export interface OffProduct {
  readonly code?: string;
  readonly lang?: string;
  readonly product_name?: string;
  readonly product_name_en?: string;
  readonly product_name_pt?: string;
  readonly brands?: string;
  readonly categories_tags?: ReadonlyArray<string>;
  readonly food_groups_tags?: ReadonlyArray<string>;
  readonly serving_size?: string;
  readonly serving_quantity?: number | string;
  readonly serving_quantity_unit?: string;
  readonly product_quantity_unit?: string;
  readonly last_modified_t?: number;
  readonly allergens_tags?: ReadonlyArray<string>;
  readonly traces_tags?: ReadonlyArray<string>;
  readonly ingredients_analysis_tags?: ReadonlyArray<string>;
  readonly product_type?: string;
  readonly unique_scans_n?: number;
  readonly nutriments?: Readonly<Record<string, number | string>>;
  readonly nutrition?: { readonly preparation?: string; readonly per?: string; readonly nutrients: Readonly<Record<string, OffNutrient>> };
}

export interface BrandedFood {
  readonly foodId: string;
  readonly origin: 'carga';
  readonly source: 'open-food-facts';
  readonly name: string;
  readonly names?: { readonly 'pt-BR': string };
  readonly brand: string | null;
  readonly barcode: string;
  readonly state: 'solid' | 'liquid';
  readonly category: string;
  readonly per100: { readonly kcal: number; readonly proteinG: number; readonly carbsG: number; readonly fatG: number };
  readonly nutrientsPer100: Readonly<Record<string, number>>;
  readonly measures: ReadonlyArray<{ readonly measureId: string; readonly kind: 'serving'; readonly baseAmount: number }>;
  readonly defaultMeasureId: string | null;
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
  readonly verified: false;
  readonly active: true;
}

/** What the generator needs besides the item: to choose between repeated codes and to order the search. */
export interface Mapped {
  readonly item: BrandedFood;
  readonly modifiedAt: number;
  readonly scans: number;
}

export type Reason =
  | 'não é alimento'
  | 'sem nome'
  | 'código inválido'
  | 'código interno de loja'
  | 'sem calorias, proteína, carboidrato ou gordura'
  | 'valores só do produto preparado'
  | 'valores impossíveis';

const round = (n: number, d: number) => Math.round(n * 10 ** d) / 10 ** d;

/** GS1 check digit of a code of 8 to 14 digits. */
export function validGtin(code: string): boolean {
  if (!/^\d{8,14}$/.test(code)) return false;
  const digits = [...code.padStart(14, '0')].map(Number);
  const sum = digits.slice(0, 13).reduce((s, d, i) => s + d * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === digits[13];
}

/** Codes a store prints for itself, usually with the weight or the price inside (GS1 prefixes 02 and 20 to 29): the same
 * code is another product in the next store. The 8-digit ones stay: they belong to a chain's own products. */
const storeCode = (code: string): boolean => /^0?2/.test(code.padStart(14, '0').slice(1)) && code.replace(/^0+/, '').length > 8;

/** Same code, same id: 012345678905 (UPC-A) and 0012345678905 (EAN-13) are one product. */
export const foodIdOf = (code: string): string => `off-${code.padStart(14, '0')}`;

const ENTITIES: Readonly<Record<string, string>> = { '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&#39;': "'", '&apos;': "'", '&nbsp;': ' ' };
function clean(text: string | undefined, max: number): string {
  const t = (text ?? '').replace(/&(?:quot|amp|lt|gt|#39|apos|nbsp);/g, (e) => ENTITIES[e]!).replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

const GRAMS: Readonly<Record<string, number>> = { g: 1, mg: 1e-3, 'µg': 1e-6, mcg: 1e-6 };

const DECLARED = (n: OffNutrient | undefined): n is OffNutrient & { value: number } =>
  n !== undefined && n.source !== 'estimate' && typeof n.value === 'number' && Number.isFinite(n.value);

/** Declared value of a nutrient per 100 g or mL, in grams; a value estimated from the ingredients does not count. */
function grams(p: OffProduct, id: string): number | undefined {
  if (p.nutrition) {
    const n = p.nutrition.nutrients[id];
    const factor = DECLARED(n) ? GRAMS[n.unit ?? 'g'] : undefined;
    return factor === undefined ? undefined : (n!.value as number) * factor;
  }
  const v = Number(p.nutriments?.[id] ?? Number.NaN);
  return Number.isFinite(v) ? v : undefined;
}

function kcalOf(p: OffProduct): number | undefined {
  const read = (id: string): number | undefined => {
    if (p.nutrition) {
      const n = p.nutrition.nutrients[id];
      return DECLARED(n) ? n.value : undefined;
    }
    const v = Number(p.nutriments?.[id] ?? Number.NaN);
    return Number.isFinite(v) ? v : undefined;
  };
  const kj = read('energy-kj') ?? read('energy');
  return read('energy-kcal') ?? (kj === undefined ? undefined : kj / 4.184);
}

/** Optional nutrients of ART-NUTRIENTES: id, field of the source and the factor from grams to the catalog's unit. */
const OPTIONAL: ReadonlyArray<readonly [string, string, number]> = [
  ['added-sugars', 'added-sugars', 1],
  ['cholesterol', 'cholesterol', 1000],
  ['fiber', 'fiber', 1],
  ['potassium', 'potassium', 1000],
  ['saturated-fat', 'saturated-fat', 1],
  ['sodium', 'sodium', 1000],
  ['sugars', 'sugars', 1],
  ['trans-fat', 'trans-fat', 1],
];

/**
 * Allergen tags of the source -> ART-RESTRICOES. `en:gluten` is what the source writes for wheat too, so it marks both:
 * the app warns too much, never too little (ALI-P-54). Celery, mustard, lupin and sulphites have no id in the catalog.
 */
const ALLERGENS: Readonly<Record<string, ReadonlyArray<string>>> = {
  'en:milk': ['milk'],
  'en:eggs': ['egg'],
  'en:fish': ['fish'],
  'en:crustaceans': ['crustacean-shellfish'],
  'en:nuts': ['tree-nuts'],
  'en:peanuts': ['peanut'],
  'en:soybeans': ['soy'],
  'en:sesame-seeds': ['sesame'],
  'en:gluten': ['gluten-cereals', 'wheat'],
  'en:molluscs': ['mollusks'],
};
export const allergensOf = (tags: ReadonlyArray<string>): string[] => [...new Set(tags.flatMap((t) => ALLERGENS[t] ?? []))].sort();

/** Tags of the source -> ids of ART-CATEGORIAS-ALIMENTOS, the most specific first: the first line that matches wins. */
const CATEGORIES: ReadonlyArray<readonly [string, RegExp]> = [
  ['prepared-meals', /^en:(meals|pizzas|pizza-pies-and-quiches|sandwiches|soups|one-dish-meals|baby-foods|frozen-meals|microwave-meals|prepared-salads|burritos|baby-milks)$/],
  ['plant-protein', /^en:(meat-alternatives|meat-analogues|tofu|tempeh|seitan|vegetarian-patties|protein-powders)$/],
  ['sweets-and-desserts', /^en:(sweets|desserts|dairy-desserts|frozen-desserts|ice-cream|ice-creams|ice-creams-and-sorbets|chocolates|chocolate-products|candies|confectioneries|sweet-spreads|jams|honeys|syrups|sugars|biscuits-and-cakes|cakes|biscuits|cookies|pastries|sweet-pastries-and-pies)$/],
  ['snacks', /^en:(snacks|salty-snacks|appetizers|crisps|chips-and-fries|popcorn|crackers|bars|cereal-bars|protein-bars|energy-bars|salty-and-fatty-products)$/],
  ['sauces-and-condiments', /^en:(dressings-and-sauces|sauces|condiments|dips|spices|salad-dressings|seasonings|herbs|salts|vinegars|spreads|broths)$/],
  ['nuts-and-seeds', /^en:(nuts|nuts-and-their-products|seeds|nut-butters|peanut-butters)$/],
  ['fats-and-oils', /^en:(fats|vegetable-oils|oils|butters|margarines|vegetable-margarines|olive-oils)$/],
  ['beverages', /^en:(beverages|waters|waters-and-flavored-waters|sweetened-beverages|unsweetened-beverages|artificially-sweetened-beverages|alcoholic-beverages|fruit-juices|fruit-nectars|teas-and-herbal-teas-and-coffees|coffees|teas|plant-based-milk-substitutes)$/],
  ['dairy', /^en:(dairies|milk-and-yogurt|milk-and-dairy-products|cheese|cheeses|yogurts|milks|creams)$/],
  ['eggs', /^en:(eggs|chicken-eggs)$/],
  ['fish-and-seafood', /^en:(fish-and-seafood|seafood|fishes|fatty-fish|lean-fish|fishes-and-their-products)$/],
  ['poultry', /^en:(poultry|poultries|chickens|turkeys|chicken-and-its-products|turkey-and-its-products)$/],
  ['pork', /^en:(pork|pork-and-its-products|hams|bacon|processed-meat|sausages|prepared-meats)$/],
  ['beef', /^en:(beef|beef-and-its-products|ground-beef|beef-jerkies)$/],
  ['pasta', /^en:(pastas|noodles)$/],
  ['bread-and-bakery', /^en:(bread|breads|bakery-products|flatbreads|tortillas|bagels|buns)$/],
  ['grains-and-cereals', /^en:(cereals|breakfast-cereals|rices|flours|cereal-grains|oat-flakes|cereals-and-their-products)$/],
  ['legumes', /^en:(legumes|legumes-and-their-products|pulses|beans|canned-legumes)$/],
  ['vegetables', /^en:(vegetables|vegetables-based-foods|frozen-vegetables|canned-vegetables|potatoes)$/],
  ['fruits', /^en:(fruits|dried-fruits|fruits-based-foods|canned-fruits|frozen-fruits)$/],
];
export function categoryOf(tags: ReadonlyArray<string>): string {
  for (const [id, pattern] of CATEGORIES) if (tags.some((t) => pattern.test(t))) return id;
  return 'other';
}

/** Diets the product does not fit, by what the source found in the ingredients and by the declared allergens (not the traces). */
function notForDietsOf(p: OffProduct, category: string): string[] {
  const contains = allergensOf(p.allergens_tags ?? []);
  const analysis = p.ingredients_analysis_tags ?? [];
  const seafood = category === 'fish-and-seafood' || contains.some((a) => ['fish', 'crustacean-shellfish', 'mollusks'].includes(a));
  if (['beef', 'pork', 'poultry'].includes(category)) return ['pescatarian', 'vegan', 'vegetarian'];
  if (analysis.includes('en:non-vegetarian') && !seafood) return ['pescatarian', 'vegan', 'vegetarian'];
  if (seafood || analysis.includes('en:non-vegetarian')) return ['vegan', 'vegetarian'];
  if (analysis.includes('en:non-vegan') || contains.includes('milk') || contains.includes('egg')) return ['vegan'];
  return [];
}

/** One product -> one item, or the reason it stays out (RN-ALI-ALIMENTO-022 a). */
export function mapProduct(p: OffProduct): Mapped | Reason {
  if (p.product_type !== undefined && p.product_type !== 'food') return 'não é alimento';
  const name = clean(p.product_name_en, 120) || clean(p.product_name, 120);
  if (!name) return 'sem nome';
  const code = p.code ?? '';
  if (!validGtin(code)) return 'código inválido';
  if (storeCode(code)) return 'código interno de loja';
  if (p.nutrition && p.nutrition.preparation !== undefined && p.nutrition.preparation !== 'as_sold') return 'valores só do produto preparado';
  const kcal = kcalOf(p);
  const protein = grams(p, 'proteins');
  const carbs = grams(p, 'carbohydrates');
  const fat = grams(p, 'fat');
  if (kcal === undefined || protein === undefined || carbs === undefined || fat === undefined) return 'sem calorias, proteína, carboidrato ou gordura';
  const fromMacros = 4 * protein + 4 * carbs + 9 * fat;
  // 0 kcal with real macros is a label left blank, not a food without calories.
  if (kcal === 0 && fromMacros > 50) return 'sem calorias, proteína, carboidrato ou gordura';
  if ([kcal, protein, carbs, fat].some((v) => v < 0) || kcal > 900 || protein + carbs + fat > 100) return 'valores impossíveis';

  const nutrientsPer100: Record<string, number> = {};
  for (const [id, field, factor] of OPTIONAL) {
    const v = grams(p, field);
    if (v !== undefined && v >= 0 && v <= 100) nutrientsPer100[id] = round(v * factor, 2);
  }
  const mono = grams(p, 'monounsaturated-fat');
  const poly = grams(p, 'polyunsaturated-fat');
  const unsaturated = mono !== undefined || poly !== undefined ? (mono ?? 0) + (poly ?? 0) : grams(p, 'unsaturated-fat');
  if (unsaturated !== undefined && unsaturated >= 0 && unsaturated <= 100) nutrientsPer100['unsaturated-fat'] = round(unsaturated, 2);

  const unit = p.serving_quantity_unit?.toLowerCase();
  const liquid = p.nutrition?.per === '100ml' || unit === 'ml' || (unit === undefined && p.product_quantity_unit?.toLowerCase() === 'ml');
  const serving = round(Number(p.serving_quantity ?? Number.NaN), 2);
  const measures = serving > 0 && serving <= 2000 ? [{ measureId: 'off-porcao', kind: 'serving' as const, baseAmount: serving }] : [];
  const tags = [...(p.categories_tags ?? []), ...(p.food_groups_tags ?? [])];
  const category = categoryOf(tags);
  const pt = clean(p.product_name_pt, 120) || (p.lang === 'pt' ? clean(p.product_name, 120) : '');
  const brand = clean((p.brands ?? '').split(',').map((b) => b.replace(/^[a-z]{2}:/, '').trim()).find(Boolean), 80);
  const item = tidy({
    foodId: foodIdOf(code),
    origin: 'carga',
    source: 'open-food-facts',
    name,
    brand: brand || null,
    barcode: code,
    state: liquid ? 'liquid' : 'solid',
    category,
    per100: { kcal: round(kcal, 1), proteinG: round(protein, 2), carbsG: round(carbs, 2), fatG: round(fat, 2) },
    nutrientsPer100,
    measures,
    defaultMeasureId: measures[0]?.measureId ?? null,
    allergens: allergensOf([...(p.allergens_tags ?? []), ...(p.traces_tags ?? [])]),
    notForDiets: notForDietsOf(p, category),
    verified: false,
    active: true,
  } as const) satisfies BrandedFood;
  return { item: pt && pt !== name ? { ...item, names: { 'pt-BR': pt } } : item, modifiedAt: p.last_modified_t ?? 0, scans: p.unique_scans_n ?? 0 };
}
