// Reference data the rules check ids against. Mirrors the artifacts of 01-requisitos-funcionais/_artefatos
// (catalogo-de-nutrientes, catalogo-de-restricoes-alimentares, catalogo-de-categorias-de-alimentos); the test
// `reference-data.test.ts` fails when an artifact gains or loses an active id, so the copy cannot drift.

/** Optional nutrients (RN-ALI-ALIMENTO-014): ids of ART-NUTRIENTES other than energy and the three macros. */
export const OPTIONAL_NUTRIENTS = [
  'fiber',
  'sugars',
  'added-sugars',
  'saturated-fat',
  'unsaturated-fat',
  'trans-fat',
  'cholesterol',
  'sodium',
  'potassium',
] as const;

/** Allergens of ART-RESTRICOES (the nine US major allergens plus gluten cereals and mollusks). */
export const ALLERGENS = [
  'milk',
  'egg',
  'fish',
  'crustacean-shellfish',
  'tree-nuts',
  'peanut',
  'wheat',
  'soy',
  'sesame',
  'gluten-cereals',
  'mollusks',
] as const;

export const DIETS = ['vegetarian', 'vegan', 'pescatarian'] as const;

/** Food categories of ART-CATEGORIAS-ALIMENTOS (RN-ALI-ALIMENTO-015). */
export const CATEGORIES = [
  'fruits',
  'vegetables',
  'grains-and-cereals',
  'bread-and-bakery',
  'pasta',
  'legumes',
  'dairy',
  'eggs',
  'poultry',
  'beef',
  'pork',
  'fish-and-seafood',
  'plant-protein',
  'nuts-and-seeds',
  'fats-and-oils',
  'sauces-and-condiments',
  'snacks',
  'sweets-and-desserts',
  'beverages',
  'prepared-meals',
  'other',
] as const;

/** kcal per gram (energyFactors of ART-NUTRIENTES; RN-ALI-ALIMENTO-005 and -016). */
export const ENERGY_FACTORS = { carbs: 4, protein: 4, fat: 9 } as const;

/** Allergies and intolerances of ART-RESTRICOES and the allergens each one excludes (RN-ALI-RESTRICAO-002). */
export const RESTRICTIONS: Readonly<Record<string, ReadonlyArray<string>>> = {
  'allergy-milk': ['milk'],
  'lactose-intolerance': ['milk'],
  'allergy-egg': ['egg'],
  'allergy-fish': ['fish'],
  'allergy-shellfish': ['crustacean-shellfish', 'mollusks'],
  'allergy-tree-nuts': ['tree-nuts'],
  'allergy-peanut': ['peanut'],
  'allergy-wheat': ['wheat'],
  'gluten-intolerance': ['wheat', 'gluten-cereals'],
  'allergy-soy': ['soy'],
  'allergy-sesame': ['sesame'],
};

/** Universal measures of ART-MEDIDAS-PORCAO: grams or milliliters of one unit (RN-ALI-ALIMENTO-013). */
export const UNIVERSAL_MEASURES: Readonly<Record<string, { readonly unit: 'g' | 'mL'; readonly baseAmount: number }>> = {
  gram: { unit: 'g', baseAmount: 1 },
  ounce: { unit: 'g', baseAmount: 28.3495 },
  pound: { unit: 'g', baseAmount: 453.592 },
  milliliter: { unit: 'mL', baseAmount: 1 },
  teaspoon: { unit: 'mL', baseAmount: 5 },
  tablespoon: { unit: 'mL', baseAmount: 15 },
  'fluid-ounce': { unit: 'mL', baseAmount: 29.5735 },
  cup: { unit: 'mL', baseAmount: 240 },
};
