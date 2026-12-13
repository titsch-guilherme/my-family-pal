import type { MemoryReadModel } from '../src/adapters/outbound/memory/memory-read-model.ts';
import type { RecipeRecord } from '../src/domain/recipe-view.ts';
import { FAMILY, MEMBERS } from './helpers.ts';

let seq = 0;

/** A recipe as the command side stores it (values already derived from the ingredients). */
export const recipe = (over: Partial<RecipeRecord> = {}): RecipeRecord => ({
  recipeId: `R${String(++seq).padStart(5, '0')}`,
  familyId: FAMILY,
  name: 'Frango grelhado, arroz e feijão',
  servings: 4,
  meals: ['lunch', 'dinner'],
  ingredients: [
    { foodId: 'alimento-peito-de-frango-grelhado', measureId: 'gram', quantity: 400, name: 'Peito de frango grelhado', measureName: 'gram', baseAmount: 400, baseUnit: 'g', values: { kcal: 660, proteinG: 124, carbsG: 0, fatG: 16 }, nutrients: {} },
    { foodId: 'alimento-arroz-branco-cozido', measureId: 'medida-escumadeira', quantity: 4, name: 'Arroz branco cozido', measureName: 'escumadeira', baseAmount: 360, baseUnit: 'g', values: { kcal: 460.8, proteinG: 9, carbsG: 100.8, fatG: 0.7 }, nutrients: { fiber: 5.76, sodium: 3.6 } },
    { foodId: 'alimento-feijao-carioca-cozido', measureId: 'medida-concha', quantity: 2, name: 'Feijão carioca cozido', measureName: 'concha', baseAmount: 172, baseUnit: 'g', values: { kcal: 130, proteinG: 8.1, carbsG: 24.1, fatG: 0 }, nutrients: { fiber: 14 } },
  ],
  perServing: { kcal: 312.7, proteinG: 35.3, carbsG: 31.2, fatG: 4.2 },
  nutrientsPerServing: { fiber: 4.94, sodium: 0.9 },
  partialNutrients: ['fiber', 'sodium'],
  instructions: '1. Grelhe o frango. 2. Sirva com o arroz e o feijão.',
  prepMinutes: 40,
  allergens: [],
  notForDiets: ['vegetarian'],
  createdBy: MEMBERS.marina,
  ...over,
});

export const seedRecipes = async (views: MemoryReadModel, ...recipes: RecipeRecord[]) => {
  for (const r of recipes) await views.putRecordIfNewer({ familyId: r.familyId, kind: 'recipe', id: r.recipeId, version: 1, data: r });
};
