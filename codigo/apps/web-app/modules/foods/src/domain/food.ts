// Food catalog of the web-app (capability catalogo-de-alimentos, RF-ALI-ALIMENTO-*). Pure rules and the shapes of
// the nutrition contracts (QRY-SearchFoods, QRY-GetFood, CMD-CreateFood...); no React, HTTP or browser here.

export type FoodState = 'solid' | 'liquid';
export type FoodSource = 'base' | 'family';
export type MeasureKind = 'serving' | 'unit' | 'slice' | 'piece' | 'small' | 'medium' | 'large' | 'custom';

/** Meals of the menu, as the contracts name them. */
export type MenuMealId = 'breakfast' | 'lunch' | 'afternoon_snack' | 'dinner' | 'late_snack';

/** The meals as the family marks them on a food, the same groups of the recipes (RN-ALI-ALIMENTO-021, RN-ALI-RECEITA-002). */
export const MENU_MEAL_GROUPS = [
  { id: 'breakfast', meals: ['breakfast'] },
  { id: 'lunchAndDinner', meals: ['lunch', 'dinner'] },
  { id: 'snacks', meals: ['afternoon_snack', 'late_snack'] },
] as const satisfies ReadonlyArray<{ readonly id: string; readonly meals: readonly MenuMealId[] }>;
export type MenuMealGroup = (typeof MENU_MEAL_GROUPS)[number]['id'];

/** Groups with a marked meal, in the order of the day. */
export const markedGroups = (meals: readonly MenuMealId[] = []): MenuMealGroup[] => MENU_MEAL_GROUPS.filter((g) => g.meals.some((m) => meals.includes(m))).map((g) => g.id);

/** Every meal of the groups, as CMD-SetFoodMenuMeals takes them. */
export const mealsOfGroups = (groups: readonly MenuMealGroup[]): MenuMealId[] => MENU_MEAL_GROUPS.filter((g) => groups.includes(g.id)).flatMap((g) => [...g.meals]);

export interface Macros {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

export interface Measure {
  readonly measureId: string;
  readonly kind: MeasureKind;
  readonly name?: string;
  readonly baseAmount: number;
}

/** Line of QRY-SearchFoods. */
export interface FoodSummary {
  readonly foodId: string;
  readonly source: FoodSource;
  readonly name: string;
  readonly brand?: string | null;
  readonly verified: boolean;
  readonly defaultMeasure?: string;
  readonly defaultQuantity?: number;
  readonly perDefault: Macros;
  readonly baseAmount?: number;
  readonly baseUnit?: 'g' | 'mL';
  readonly nutrients?: Readonly<Record<string, number>>;
}

export interface FoodPage {
  readonly items: readonly FoodSummary[];
  readonly nextCursor: string | null;
}

/** Ingredient of a composite food: a food in one of its measures, with its values. */
/** A food with an amount: an ingredient of a composite food, or a daily food. */
export interface FoodIngredient {
  readonly foodId: string;
  readonly measureId: string;
  readonly name: string;
  readonly measureName: string;
  readonly quantity: number;
  readonly values: Macros;
  readonly baseAmount: number;
  readonly baseUnit: 'g' | 'mL';
}

/** What a composite food is made of (RN-ALI-ALIMENTO-020). */
export interface Composition {
  readonly servingName: string;
  /** How many servings the ingredients make (RN-ALI-ALIMENTO-023). */
  readonly servings: number;
  /** Amount of one serving. */
  readonly servingAmount: number;
  readonly ingredients: readonly FoodIngredient[];
  readonly partialNutrients: readonly string[];
}

/** Body of CMD-CreateCompositeFood; an edit does not send `menuMeals`, which have their own screen. */
export interface CompositeFoodInput {
  readonly name: string;
  readonly category?: string;
  readonly servingName: string;
  readonly servings: number;
  readonly ingredients: ReadonlyArray<Pick<FoodIngredient, 'foodId' | 'measureId' | 'quantity'>>;
  readonly menuMeals?: readonly MenuMealId[];
}

/** Result of QRY-GetFood. */
export interface FoodDetail {
  readonly foodId: string;
  readonly source: FoodSource;
  readonly name: string;
  readonly brand?: string | null;
  readonly state: FoodState;
  readonly category?: string | null;
  readonly per100: Macros;
  readonly nutrientsPer100?: Readonly<Record<string, number>>;
  readonly measures: readonly Measure[];
  /** The food's default measure (QRY-GetFood); older answers without it fall back to the first measure. */
  readonly defaultMeasureId?: string | null;
  readonly split: { readonly carbs: number; readonly protein: number; readonly fat: number };
  readonly allergens?: readonly string[];
  readonly notForDiets?: readonly string[];
  readonly verified: boolean;
  readonly barcode?: string | null;
  /** Where the data came from; a family copy keeps it, and a food the family registered has none (RN-ALI-ALIMENTO-022 f). */
  readonly dataSource?: 'usda' | 'open-food-facts';
  /** Meals the family marked for the generated menu, on a base item too; none is "Não usado" (RN-ALI-ALIMENTO-021). */
  readonly menuMeals?: readonly MenuMealId[];
  /** Only on a base item: the family already has a copy of it (RF-ALI-ALIMENTO-004 C02). */
  readonly inFamily?: boolean;
  readonly createdBy?: string;
  readonly createdAt?: string;
  /** Only in a composite food (RF-ALI-ALIMENTO-018). */
  readonly composition?: Composition;
}

/** Who is using the catalog (from the identity service): adults edit, dependents only read (RF-ALI-ALIMENTO-003 C02). */
export interface FoodsContext {
  readonly familyId: string;
  readonly memberId: string;
  readonly canEdit: boolean;
  /** Display names of the family's members, for "cadastrado por Marina". */
  readonly memberNames: Readonly<Record<string, string>>;
  /** Active members whose diary the user may open (all for an adult, only self for a dependent; DEC-101). Out while the list could not be read. */
  readonly members?: ReadonlyArray<FamilyMember>;
  /** The last read of `members` failed: they are of an earlier one, and who has just joined the family may be missing. */
  readonly membersStale?: true;
}

/** Name of who recorded something; none once they left the family, when only their id is known (DIV-2121). */
export const authorName = (context: Pick<FoodsContext, 'memberNames'>, id: string): string | undefined => context.memberNames[id] || undefined;

export interface FamilyMember {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: 'adult' | 'dependent';
}

export interface FoodInput {
  readonly name: string;
  readonly brand?: string;
  readonly barcode?: string;
  readonly state: FoodState;
  readonly category?: string;
  readonly basis: { readonly kind: 'per100' | 'perServing'; readonly servingAmount?: number };
  readonly values: Macros;
  readonly nutrients?: Readonly<Record<string, number>>;
  readonly measures?: ReadonlyArray<{ readonly kind: MeasureKind; readonly name?: string; readonly baseAmount: number }>;
  readonly allergens?: readonly string[];
  readonly notForDiets?: readonly string[];
}

export const ENERGY = { carbs: 4, protein: 4, fat: 9 } as const;

export const round1 = (n: number) => Math.round(n * 10) / 10;
export const round2 = (n: number) => Math.round(n * 100) / 100;

/** RN-ALI-ALIMENTO-005: calories left blank are computed from the macros (4/4/9). */
export const kcalFromMacros = (m: Pick<Macros, 'proteinG' | 'carbsG' | 'fatG'>) => round1(m.carbsG * ENERGY.carbs + m.proteinG * ENERGY.protein + m.fatG * ENERGY.fat);

/** RN-ALI-ALIMENTO-016: share of calories per macro, largest remainder so they add up to 100; zeros when no macro has calories. */
export function calorieSplit(per: Pick<Macros, 'proteinG' | 'carbsG' | 'fatG'>): { carbs: number; protein: number; fat: number } {
  const kcal = [per.carbsG * ENERGY.carbs, per.proteinG * ENERGY.protein, per.fatG * ENERGY.fat];
  const total = kcal[0]! + kcal[1]! + kcal[2]!;
  if (total <= 0) return { carbs: 0, protein: 0, fat: 0 };
  const raw = kcal.map((k) => (k / total) * 100);
  const floors = raw.map(Math.floor);
  let left = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => ({ i, rest: r - Math.floor(r) })).sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    floors[i]! += 1;
    left -= 1;
  }
  return { carbs: floors[0]!, protein: floors[1]!, fat: floors[2]! };
}

export const hasSplit = (split: FoodDetail['split']) => split.carbs + split.protein + split.fat > 0;

/** Values of `amount` g (or mL) of a food stored per 100. */
export const scaleMacros = (per100: Macros, amount: number): Macros => ({
  kcal: round1((per100.kcal * amount) / 100),
  proteinG: round1((per100.proteinG * amount) / 100),
  carbsG: round1((per100.carbsG * amount) / 100),
  fatG: round1((per100.fatG * amount) / 100),
});

/** RN-ALI-ALIMENTO-018: values of a label serving become values per 100. */
export const servingToPer100 = (values: Macros, serving: number): Macros => scaleMacros(values, (100 * 100) / serving);

/** RN-ALI-ALIMENTO-023: the servings typed in "Rende (porções)", a whole number from 1 to 50; undefined when it is not one. */
export function servingsFrom(text: string): number | undefined {
  const servings = /^\d+$/.test(text.trim()) ? Number(text.trim()) : 0;
  return servings >= 1 && servings <= 50 ? servings : undefined;
}

/**
 * RN-ALI-ALIMENTO-020 and -023: the serving of a composite food is the sum of its ingredients, milliliters as grams,
 * divided by the servings they make.
 */
export function servingOf(ingredients: ReadonlyArray<Pick<FoodIngredient, 'values' | 'baseAmount'>>, servings = 1): { readonly amount: number; readonly values: Macros } {
  const sum = (of: (i: Pick<FoodIngredient, 'values' | 'baseAmount'>) => number) => ingredients.reduce((total, i) => total + of(i), 0) / servings;
  return {
    amount: round2(sum((i) => i.baseAmount)),
    values: { kcal: round1(sum((i) => i.values.kcal)), proteinG: round1(sum((i) => i.values.proteinG)), carbsG: round1(sum((i) => i.values.carbsG)), fatG: round1(sum((i) => i.values.fatG)) },
  };
}

export const defaultMeasureOf = (food: Pick<FoodDetail, 'measures' | 'defaultMeasureId'>): Measure | undefined =>
  (food.defaultMeasureId ? food.measures.find((m) => m.measureId === food.defaultMeasureId) : undefined) ?? food.measures[0];

/* ------------------------------------------------------------------------------------------ form rules */

/** A name as the service keeps it: no spaces around, one between words. */
export const cleanName = (text: string) => text.trim().replace(/\s+/g, ' ');

export type FieldError = 'required' | 'name' | 'positive' | 'macrosOver100' | 'barcode';
export type FormErrors = Partial<Record<'name' | 'kcal' | 'proteinG' | 'carbsG' | 'fatG' | 'servingAmount' | 'barcode', FieldError>>;

export interface FoodForm {
  readonly name: string;
  readonly category: string;
  readonly basis: 'per100' | 'perServing';
  readonly state: FoodState;
  readonly kcal: string;
  readonly carbsG: string;
  readonly proteinG: string;
  readonly fatG: string;
  readonly nutrients: Readonly<Record<string, string>>;
  readonly barcode: string;
  readonly servingAmount: string;
  readonly servingName: string;
}

/** EAN/UPC as the contract takes it: 8 to 14 digits (QRY-LookupFoodByBarcode, CMD-CreateFood). */
export const isBarcode = (text: string) => /^[0-9]{8,14}$/.test(text);

export const emptyForm = (barcode = ''): FoodForm => ({
  name: '',
  category: '',
  basis: 'per100',
  state: 'solid',
  kcal: '',
  carbsG: '',
  proteinG: '',
  fatG: '',
  nutrients: {},
  barcode,
  servingAmount: '',
  servingName: '',
});

/** "4,2" and "4.2" are both 4.2; blank is undefined; anything else is NaN. */
export const parseDecimal = (text: string): number | undefined => {
  const t = text.trim().replace(',', '.');
  if (t === '') return undefined;
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : Number.NaN;
};

/**
 * RN-ALI-ALIMENTO-005 exactly as the service checks it: the values that go in the body (one decimal), converted to
 * per 100 with the serving that goes in the body (two decimals), each rounded to one decimal, add up to at most 100.
 * Same rule on both sides, so the form never accepts what the service refuses (code review of PR 67, B5).
 */
export function macrosPer100Over100(macros: readonly number[], amount: number): boolean {
  const sum = macros.reduce((total, v) => total + round1((round1(v) * 100) / amount), 0);
  return sum > 100 + 1e-9;
}

/** Validates the form (RF-ALI-ALIMENTO-005 C02/C03, -016) and builds the CMD-CreateFood body when valid. */
export function validateFoodForm(form: FoodForm): { errors: FormErrors; input?: FoodInput } {
  const errors: FormErrors = {};
  const name = cleanName(form.name);
  if (name.length === 0 || name.length > 80) errors.name = 'name';
  const macro = (key: 'carbsG' | 'proteinG' | 'fatG') => {
    const v = parseDecimal(form[key]);
    if (v === undefined || Number.isNaN(v)) errors[key] = 'required';
    return v ?? 0;
  };
  const carbsG = macro('carbsG');
  const proteinG = macro('proteinG');
  const fatG = macro('fatG');
  const kcalTyped = parseDecimal(form.kcal);
  if (kcalTyped !== undefined && Number.isNaN(kcalTyped)) errors.kcal = 'required';
  let serving: number | undefined;
  if (form.basis === 'perServing') {
    serving = parseDecimal(form.servingAmount);
    if (serving === undefined || Number.isNaN(serving) || serving <= 0) errors.servingAmount = 'positive';
  }
  const amount = form.basis === 'perServing' ? round2(serving ?? 0) : 100;
  if (!errors.carbsG && !errors.proteinG && !errors.fatG && amount > 0 && macrosPer100Over100([carbsG, proteinG, fatG], amount)) {
    errors.fatG = 'macrosOver100';
  }
  const barcode = form.barcode.trim();
  if (barcode && !isBarcode(barcode)) errors.barcode = 'barcode';
  if (Object.keys(errors).length > 0) return { errors };
  const values: Macros = { kcal: round1(kcalTyped ?? kcalFromMacros({ carbsG, proteinG, fatG })), proteinG: round1(proteinG), carbsG: round1(carbsG), fatG: round1(fatG) };
  const nutrients: Record<string, number> = {};
  for (const [id, text] of Object.entries(form.nutrients)) {
    const v = parseDecimal(text);
    if (v !== undefined && !Number.isNaN(v)) nutrients[id] = round2(v);
  }
  const servingName = form.servingName.trim();
  return {
    errors,
    input: {
      name,
      state: form.state,
      ...(form.category ? { category: form.category } : {}),
      ...(barcode ? { barcode } : {}),
      basis: form.basis === 'perServing' ? { kind: 'perServing', servingAmount: round2(serving!) } : { kind: 'per100' },
      values,
      ...(Object.keys(nutrients).length > 0 ? { nutrients } : {}),
      ...(form.basis === 'perServing' ? { measures: [{ kind: 'serving' as const, ...(servingName ? { name: servingName } : {}), baseAmount: round2(serving!) }] } : {}),
    },
  };
}

/** Form filled from a family food (edit, RF-ALI-ALIMENTO-006): always per 100. */
export const formFromFood = (food: FoodDetail, decimal: ',' | '.'): FoodForm => {
  // The decimal mark of the language: "1,125" would be read as a thousand in English (DEC-2011).
  const text = (n: number) => String(n).replace('.', decimal);
  return {
    ...emptyForm(food.barcode ?? ''),
    name: food.name,
    category: food.category ?? '',
    state: food.state,
    kcal: text(food.per100.kcal),
    carbsG: text(food.per100.carbsG),
    proteinG: text(food.per100.proteinG),
    fatG: text(food.per100.fatG),
    nutrients: Object.fromEntries(Object.entries(food.nutrientsPer100 ?? {}).map(([k, v]) => [k, text(v)])),
  };
};
