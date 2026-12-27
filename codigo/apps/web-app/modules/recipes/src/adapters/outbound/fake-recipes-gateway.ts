// Fake of RecipesGateway with the example data of the approved prototype (Receitas): the Guilherme family, the
// "Frango ao curry com arroz" of the detail and the four recipes of the list. Values of new or edited recipes are
// computed from the fake foods as the service does (RN-ALI-RECEITA-004, -010).

import type { AppRecipeDetail, FoodDetail, FoodSummary, Macros, Meal, MemberRestrictions, RecipeDetail, RecipeIngredient, RecipeInput, RecipesContext } from '../../domain/recipe.ts';
import { perServing, round1, round2 } from '../../domain/recipe.ts';
import { RESTRICTIONS, UNIVERSAL_MEASURES } from '../../domain/reference-names.generated.ts';
import { RecipesError, type RecipesGateway } from '../../domain/recipes-gateway.ts';

/** `flexible`: the curry with flexible chicken and rice, as in the prototype's `detalheFlexivel` (RF-ALI-RECEITA-012). */
export type FakePersona = 'adult' | 'dependent' | 'emptyFamily' | 'flexible';

const FAMILY = 'familia-guilherme';

export interface FakeFood extends FoodDetail {
  /** Nutrients per 100 the food informs (absent ones make the recipe's sum partial). */
  readonly nutrientsPer100: Readonly<Record<string, number>>;
  readonly barcode?: string;
}

const food = (foodId: string, name: string, per100: Macros, extra: Partial<FakeFood> = {}): FakeFood => ({
  foodId,
  source: 'base',
  name,
  state: 'solid',
  per100,
  nutrientsPer100: {},
  measures: [],
  defaultMeasureId: null,
  allergens: [],
  verified: true,
  ...extra,
});

export const FAKE_FOODS: FakeFood[] = [
  food('alimento-peito-de-frango', 'Peito de frango', { kcal: 165, proteinG: 31, carbsG: 0, fatG: 3.8 }, { nutrientsPer100: { fiber: 0, 'saturated-fat': 1, sodium: 74 } }),
  food('alimento-arroz-branco-cru', 'Arroz branco cru', { kcal: 362, proteinG: 7, carbsG: 80, fatG: 0.5 }, { nutrientsPer100: { fiber: 1.6, 'saturated-fat': 0.2, sodium: 5 }, measures: [{ measureId: 'medida-xicara-arroz', kind: 'custom', name: 'xícara', baseAmount: 185 }], defaultMeasureId: 'medida-xicara-arroz' }),
  food('alimento-leite-de-coco', 'Leite de coco', { kcal: 190, proteinG: 2, carbsG: 3, fatG: 19 }, { barcode: '7891234500014', state: 'liquid', nutrientsPer100: { fiber: 0.5, 'saturated-fat': 9, sodium: 15 }, measures: [{ measureId: 'medida-garrafa', kind: 'custom', name: 'garrafa', baseAmount: 200 }] }),
  food('alimento-creme-de-leite', 'Creme de leite', { kcal: 200, proteinG: 1, carbsG: 4, fatG: 12 }, { source: 'family', verified: false, allergens: ['milk'], nutrientsPer100: { fiber: 0, 'saturated-fat': 7.5, sodium: 40 }, measures: [{ measureId: 'medida-caixinha', kind: 'custom', name: 'caixinha', baseAmount: 200 }] }),
  food('alimento-cebola', 'Cebola', { kcal: 40, proteinG: 1.1, carbsG: 9, fatG: 0.1 }, { nutrientsPer100: { fiber: 1.7, 'saturated-fat': 0, sodium: 4 }, measures: [{ measureId: 'medida-cebola-grande', kind: 'large', baseAmount: 175 }] }),
  food('alimento-curry-em-po', 'Curry em pó', { kcal: 333, proteinG: 13, carbsG: 50, fatG: 14 }, { measures: [{ measureId: 'medida-colher-curry', kind: 'custom', name: 'colher de sopa', baseAmount: 6 }] }),
  food('alimento-azeite', 'Azeite', { kcal: 884, proteinG: 0, carbsG: 0, fatG: 100 }, { nutrientsPer100: { fiber: 0, 'saturated-fat': 14, sodium: 2 }, measures: [{ measureId: 'medida-colher-azeite', kind: 'custom', name: 'colher de sopa', baseAmount: 13 }] }),
  food('alimento-ovo', 'Ovo', { kcal: 143, proteinG: 13, carbsG: 0.7, fatG: 9.5 }, { allergens: ['egg'], measures: [{ measureId: 'medida-ovo', kind: 'unit', baseAmount: 50 }] }),
  food('alimento-banana', 'Banana', { kcal: 89, proteinG: 1.1, carbsG: 23, fatG: 0.3 }, { measures: [{ measureId: 'medida-banana', kind: 'unit', baseAmount: 120 }] }),
  food('alimento-aveia', 'Aveia em flocos', { kcal: 389, proteinG: 17, carbsG: 66, fatG: 7 }, { allergens: ['gluten-cereals'] }),
  food('alimento-molho-ingles', 'Molho inglês', { kcal: 78, proteinG: 0, carbsG: 19.5, fatG: 0 }, { state: 'liquid', source: 'family', verified: false }),
];

const ing = (foodId: string, measureId: string, quantity: number, baseAmount: number, values: Macros, extra: Partial<RecipeIngredient> = {}): RecipeIngredient => {
  const f = FAKE_FOODS.find((x) => x.foodId === foodId);
  return {
    foodId,
    measureId,
    name: f?.name ?? foodId,
    measureName: measureNameOf(f, measureId),
    quantity,
    values,
    baseAmount,
    baseUnit: f?.state === 'liquid' ? 'mL' : 'g',
    allergens: f?.allergens ?? [],
    ...extra,
  };
};

function measureNameOf(f: FakeFood | undefined, measureId: string): string {
  const own = f?.measures.find((m) => m.measureId === measureId);
  return own ? (own.name ?? own.kind) : measureId;
}

const kcal = (k: number, p: number, c: number, g: number): Macros => ({ kcal: k, proteinG: p, carbsG: c, fatG: g });

/** "Frango ao curry com arroz": 620 kcal per serving, 4 servings, the detail of the prototype. */
const CURRY: RecipeDetail = {
  recipeId: 'receita-frango-ao-curry-com-arroz',
  name: 'Frango ao curry com arroz',
  servings: 4,
  meals: ['lunch', 'dinner'],
  prepMinutes: 40,
  ingredients: [
    ing('alimento-peito-de-frango', 'gram', 500, 500, kcal(825, 155, 0, 18)),
    ing('alimento-arroz-branco-cru', 'medida-xicara-arroz', 1, 185, kcal(670, 13, 230, 1)),
    ing('alimento-leite-de-coco', 'milliliter', 200, 200, kcal(380, 4, 6, 38)),
    ing('alimento-creme-de-leite', 'medida-caixinha', 1, 200, kcal(400, 2, 8, 24)),
    ing('alimento-cebola', 'medida-cebola-grande', 1, 175, kcal(70, 2, 16, 0)),
    ing('alimento-curry-em-po', 'medida-colher-curry', 1, 6, kcal(20, 1, 3, 1)),
    ing('alimento-azeite', 'medida-colher-azeite', 1, 13, kcal(115, 0, 0, 13)),
  ],
  perServing: kcal(620, 43, 65, 19),
  nutrientsPerServing: { fiber: 2.1, 'saturated-fat': 11, sodium: 310 },
  partialNutrients: ['sodium'],
  instructions: '1. Doure a cebola no azeite. 2. Junte o frango em cubos e o curry. 3. Acrescente o leite de coco e cozinhe 15 min. 4. Sirva com o arroz.',
  allergens: ['milk'],
  notForDiets: ['vegetarian', 'vegan'],
  createdBy: 'marina',
};

const simple = (recipeId: string, name: string, servings: number, prepMinutes: number, meals: Meal[], per: Macros, ingredients: RecipeIngredient[], allergens: string[] = []): RecipeDetail => ({
  recipeId,
  name,
  servings,
  meals,
  prepMinutes,
  ingredients,
  perServing: per,
  nutrientsPerServing: {},
  partialNutrients: [],
  allergens,
  notForDiets: [],
  createdBy: 'guilherme',
});

export const FAKE_RECIPES: RecipeDetail[] = [
  CURRY,
  simple('receita-omelete-de-legumes', 'Omelete de legumes', 2, 15, ['breakfast'], kcal(410, 27, 6, 31), [ing('alimento-ovo', 'medida-ovo', 4, 200, kcal(286, 26, 1.4, 19)), ing('alimento-azeite', 'medida-colher-azeite', 1, 13, kcal(115, 0, 0, 13)), ing('alimento-cebola', 'gram', 100, 100, kcal(40, 1.1, 9, 0.1))], ['egg']),
  simple('receita-feijoada', 'Feijoada', 8, 180, ['lunch', 'dinner'], kcal(810, 48, 62, 40), [ing('alimento-cebola', 'medida-cebola-grande', 2, 350, kcal(140, 3.9, 31.5, 0.4))]),
  simple('receita-salada-de-grao-de-bico', 'Salada de grão-de-bico', 3, 20, ['lunch', 'dinner'], kcal(350, 14, 45, 12), [ing('alimento-cebola', 'gram', 150, 150, kcal(60, 1.7, 13.5, 0.2))]),
];

const grams = (foodId: string, name: string, quantity: number, k: number, allergens: string[] = []): RecipeIngredient => ({
  foodId,
  measureId: 'gram',
  name,
  measureName: 'gram',
  quantity,
  values: kcal(k, 0, 0, 0),
  baseAmount: quantity,
  baseUnit: 'g',
  allergens,
});

const appRecipe = (baseRecipeId: string, name: string, servings: number, meals: Meal[], per: Macros, ingredients: RecipeIngredient[]): AppRecipeDetail => ({
  baseRecipeId,
  name,
  servings,
  meals,
  perServing: per,
  ingredients,
  allergens: [...new Set(ingredients.flatMap((i) => i.allergens ?? []))],
  familyRecipeId: null,
});

/** Recipes of the app (prototype Receitas, states "catalogoBase" and "detalheBase"), with the quantities in grams as the service has them. */
export const FAKE_APP_RECIPES: AppRecipeDetail[] = [
  appRecipe('receita-arroz-branco-soltinho', 'Arroz branco soltinho', 4, ['lunch', 'dinner'], kcal(198, 4, 40, 4), [grams('alimento-arroz-branco-cru', 'Arroz branco cru', 185, 670), grams('alimento-azeite', 'Azeite', 13, 115)]),
  appRecipe('receita-feijao-caseiro', 'Feijão caseiro', 7, ['lunch', 'dinner'], kcal(195, 11, 32, 3), [
    grams('alimento-feijao-carioca-cru', 'Feijão-carioca cru', 360, 1180),
    grams('alimento-cebola', 'Cebola', 110, 44),
    grams('alimento-alho', 'Alho', 9, 13),
    grams('alimento-folha-de-louro', 'Folha de louro', 0.4, 1),
    grams('alimento-azeite', 'Azeite', 13, 115),
    grams('alimento-sal', 'Sal', 9, 0),
  ]),
  appRecipe('receita-peito-de-frango-grelhado', 'Peito de frango grelhado', 3, ['lunch', 'dinner'], kcal(240, 38, 1, 9), [grams('alimento-peito-de-frango', 'Peito de frango', 360, 594), grams('alimento-azeite', 'Azeite', 13, 115)]),
  appRecipe('receita-cuscuz-de-milho-com-manteiga', 'Cuscuz de milho com manteiga', 4, ['breakfast'], kcal(230, 4, 38, 7), [grams('alimento-flocao-de-milho', 'Flocão de milho', 200, 720), grams('alimento-manteiga', 'Manteiga', 28, 200, ['milk'])]),
];

const FLEXIBLE = ['alimento-peito-de-frango', 'alimento-arroz-branco-cru'];
const flexibleCurry = (r: RecipeDetail): RecipeDetail => (r === CURRY ? { ...r, ingredients: r.ingredients.map((i) => (FLEXIBLE.includes(i.foodId) ? { ...i, flexible: true } : i)) } : r);

export interface FakeRecipesState {
  appRecipes: AppRecipeDetail[];
  context: RecipesContext | null;
  recipes: RecipeDetail[];
  foods: FakeFood[];
  favorites: Record<string, string[]>;
  restrictions: Record<string, MemberRestrictions>;
  seq: number;
}

const restrictionsOf = (diet: string | null, ids: string[]): MemberRestrictions => ({
  diet,
  restrictions: ids,
  excludedAllergens: [...new Set(ids.flatMap((id) => RESTRICTIONS.find((r) => r.id === id)?.allergens ?? []))],
});

export function createFakeRecipesState(persona: FakePersona = 'adult'): FakeRecipesState {
  const context: RecipesContext =
    persona === 'dependent'
      ? { familyId: FAMILY, memberId: 'lia', displayName: 'Lia', canEdit: false }
      : { familyId: FAMILY, memberId: 'guilherme', displayName: 'Guilherme', canEdit: true };
  return {
    context,
    recipes: persona === 'emptyFamily' ? [] : structuredClone(persona === 'flexible' ? FAKE_RECIPES.map(flexibleCurry) : FAKE_RECIPES),
    foods: structuredClone(FAKE_FOODS),
    // The family of the prototype has the rice already (badge "Na família"), though its list does not show it: here the
    // button opens one of the four recipes of the list.
    appRecipes: structuredClone(FAKE_APP_RECIPES).map((r) => (persona !== 'emptyFamily' && r.baseRecipeId === 'receita-arroz-branco-soltinho' ? { ...r, familyRecipeId: 'receita-feijoada' } : r)),
    favorites: {},
    restrictions: {
      guilherme: restrictionsOf(null, ['lactose-intolerance']),
      marina: restrictionsOf('vegetarian', []),
      lia: restrictionsOf(null, ['allergy-peanut']),
    },
    seq: 0,
  };
}

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Measures of a food for an ingredient: its own and the universal ones of its unit (RF-ALI-RECEITA-008). */
export function fakeMeasures(f: FoodDetail) {
  const unit = f.state === 'liquid' ? 'mL' : 'g';
  return [...f.measures, ...UNIVERSAL_MEASURES.filter((m) => m.unit === unit).map((m) => ({ measureId: m.id, kind: 'custom', name: m.id, baseAmount: m.baseAmount }))];
}

function computeIngredient(state: FakeRecipesState, input: RecipeInput['ingredients'][number]): RecipeIngredient {
  const f = state.foods.find((x) => x.foodId === input.foodId);
  if (!f) throw new RecipesError('food-not-found');
  const measure = fakeMeasures(f).find((m) => m.measureId === input.measureId);
  if (!measure) throw new RecipesError('invalid-measure');
  const baseAmount = round2(measure.baseAmount * input.quantity);
  const k = baseAmount / 100;
  return {
    foodId: f.foodId,
    measureId: measure.measureId,
    name: f.name,
    measureName: measure.name ?? measure.kind,
    quantity: input.quantity,
    values: kcal(round1(f.per100.kcal * k), round1(f.per100.proteinG * k), round1(f.per100.carbsG * k), round1(f.per100.fatG * k)),
    baseAmount,
    baseUnit: f.state === 'liquid' ? 'mL' : 'g',
    allergens: f.allergens ?? [],
    ...(input.flexible && f.per100.kcal > 0 ? { flexible: true } : {}),
  };
}

function derive(state: FakeRecipesState, ingredients: RecipeIngredient[], servings: number) {
  const per = perServing(ingredients, servings);
  const nutrients: Record<string, number> = {};
  const ids = new Set<string>();
  for (const i of ingredients) for (const id of Object.keys(state.foods.find((f) => f.foodId === i.foodId)?.nutrientsPer100 ?? {})) ids.add(id);
  const partial: string[] = [];
  for (const id of ids) {
    let sum = 0;
    for (const i of ingredients) {
      const v = state.foods.find((f) => f.foodId === i.foodId)?.nutrientsPer100[id];
      if (v === undefined) partial.push(id);
      else sum += (v * (i.baseAmount ?? 0)) / 100;
    }
    nutrients[id] = round2(sum / servings);
  }
  return {
    perServing: kcal(round1(per.kcal), round1(per.proteinG), round1(per.carbsG), round1(per.fatG)),
    nutrientsPerServing: nutrients,
    partialNutrients: [...new Set(partial)],
    allergens: [...new Set(ingredients.flatMap((i) => i.allergens ?? []))].sort(),
  };
}

function checkInput(input: Partial<RecipeInput>) {
  if (input.ingredients && input.ingredients.length === 0) throw new RecipesError('ingredient-required');
  if (input.meals && input.meals.length === 0) throw new RecipesError('meal-required');
  if (input.ingredients && new Set(input.ingredients.map((i) => i.foodId)).size !== input.ingredients.length) throw new RecipesError('duplicate-ingredient');
}

export function createFakeRecipesGateway(state: FakeRecipesState, delayMs = 0): RecipesGateway {
  const wait = <T>(value: () => T): Promise<T> =>
    new Promise((resolve, reject) =>
      setTimeout(() => {
        try {
          resolve(structuredClone(value()));
        } catch (e) {
          reject(e);
        }
      }, delayMs),
    );
  const adult = () => {
    if (!state.context?.canEdit) throw new RecipesError('adult-required');
  };
  const find = (recipeId: string) => {
    const r = state.recipes.find((x) => x.recipeId === recipeId);
    if (!r) throw new RecipesError('recipe-not-found');
    return r;
  };

  const findApp = (baseRecipeId: string) => {
    const r = state.appRecipes.find((x) => x.baseRecipeId === baseRecipeId);
    if (!r) throw new RecipesError('base-recipe-not-found');
    return r;
  };

  return {
    getContext: () => wait(() => state.context),
    searchRecipes: (_familyId, params) =>
      wait(() => {
        const needle = params.text ? normalize(params.text) : '';
        const items = state.recipes
          .filter((r) => (!needle || normalize(r.name).includes(needle)) && (!params.meal || (r.meals ?? []).includes(params.meal)))
          .sort((a, b) => normalize(a.name).localeCompare(normalize(b.name), 'pt-BR'))
          .map((r) => ({ recipeId: r.recipeId, name: r.name, perServing: r.perServing, servings: r.servings, meals: r.meals ?? [], ...(r.prepMinutes ? { prepMinutes: r.prepMinutes } : {}), allergens: r.allergens ?? [] }));
        return { items };
      }),
    // The curry is on the approved menu of 7 to 13 December (prototype Cardapio).
    getRecipe: (_familyId, recipeId) => wait(() => ({ ...find(recipeId), menuWeeks: recipeId === 'receita-frango-ao-curry-com-arroz' ? ['2026-12-07'] : [] })),
    searchAppRecipes: (_familyId, params) =>
      wait(() => {
        const needle = params.text ? normalize(params.text) : '';
        const items = state.appRecipes
          .filter((r) => normalize(r.name).includes(needle))
          .sort((a, b) => normalize(a.name).localeCompare(normalize(b.name), 'pt-BR'))
          .map(({ ingredients: _, ...r }) => r);
        return { items };
      }),
    getAppRecipe: (_familyId, baseRecipeId) => wait(() => findApp(baseRecipeId)),
    addAppRecipeToFamily: (_familyId, baseRecipeId) =>
      wait(() => {
        adult();
        const app = findApp(baseRecipeId);
        if (app.familyRecipeId) throw new RecipesError('already-in-family');
        const { baseRecipeId: _, familyRecipeId: __, ...copy } = app;
        const recipeId = `receita-nova-${++state.seq}`;
        state.recipes.push({ ...copy, recipeId, createdBy: state.context?.memberId ?? '' });
        state.appRecipes = state.appRecipes.map((r) => (r === app ? { ...r, familyRecipeId: recipeId } : r));
        return { recipeId };
      }),
    createRecipe: (familyId, input) =>
      wait(() => {
        adult();
        checkInput(input);
        const ingredients = input.ingredients.map((i) => computeIngredient(state, i));
        const recipe: RecipeDetail = {
          recipeId: `receita-nova-${++state.seq}`,
          name: input.name,
          servings: input.servings,
          meals: [...input.meals],
          ingredients,
          ...derive(state, ingredients, input.servings),
          ...(input.instructions ? { instructions: input.instructions } : {}),
          ...(input.prepMinutes ? { prepMinutes: input.prepMinutes } : {}),
          notForDiets: [],
          createdBy: state.context?.memberId ?? '',
        };
        void familyId;
        state.recipes.push(recipe);
        return { recipeId: recipe.recipeId };
      }),
    updateRecipe: (_familyId, recipeId, changes) =>
      wait(() => {
        adult();
        checkInput(changes);
        const current = find(recipeId);
        const servings = changes.servings ?? current.servings;
        const ingredients = changes.ingredients ? changes.ingredients.map((i) => computeIngredient(state, i)) : current.ingredients.map((i) => ({ ...i }));
        const next: RecipeDetail = {
          ...current,
          ...(changes.name !== undefined ? { name: changes.name } : {}),
          servings,
          ...(changes.meals ? { meals: [...changes.meals] } : {}),
          ingredients,
          ...(changes.ingredients || changes.servings !== undefined ? derive(state, ingredients, servings) : {}),
          ...(changes.instructions !== undefined ? { instructions: changes.instructions } : {}),
          ...(changes.prepMinutes !== undefined ? { prepMinutes: changes.prepMinutes } : {}),
        };
        state.recipes = state.recipes.map((r) => (r.recipeId === recipeId ? next : r));
      }),
    deleteRecipe: (_familyId, recipeId) =>
      wait(() => {
        adult();
        find(recipeId);
        state.recipes = state.recipes.filter((r) => r.recipeId !== recipeId);
        state.appRecipes = state.appRecipes.map((r) => (r.familyRecipeId === recipeId ? { ...r, familyRecipeId: null } : r));
      }),
    searchFoods: (_familyId, text) =>
      wait(() => {
        const needle = normalize(text);
        const items: FoodSummary[] = state.foods
          .filter((f) => normalize(f.name).includes(needle))
          .sort((a, b) => (a.source === b.source ? a.name.localeCompare(b.name, 'pt-BR') : a.source === 'family' ? -1 : 1))
          .map((f) => ({ foodId: f.foodId, source: f.source, name: f.name, verified: f.verified, perDefault: f.per100, baseAmount: 100, baseUnit: f.state === 'liquid' ? 'mL' : 'g' }));
        return { items };
      }),
    lookupFoodByBarcode: (_familyId, barcode) =>
      wait(() => {
        const found = state.foods.find((f) => f.barcode === barcode);
        return { foodId: found?.foodId ?? null, canCreate: !found };
      }),
    getFood: (_familyId, foodId) =>
      wait(() => {
        const f = state.foods.find((x) => x.foodId === foodId);
        if (!f) throw new RecipesError('food-not-found');
        return f;
      }),
    listFavoriteRecipes: () => wait(() => [...new Set(Object.values(state.favorites).flat())]),
    setFavoriteRecipe: (_familyId, memberId, recipeId, favorite) =>
      wait(() => {
        // The family's (DEC-1563): unmarking takes it out for everyone.
        for (const [who, ids] of Object.entries(state.favorites)) state.favorites[who] = ids.filter((id) => id !== recipeId);
        if (favorite) state.favorites[memberId] = [...(state.favorites[memberId] ?? []), recipeId];
      }),
    getDietaryRestrictions: (_familyId, memberId) => wait(() => state.restrictions[memberId] ?? { diet: null, restrictions: [], excludedAllergens: [] }),
  };
}
