// QRY-AdminSearchFoods and QRY-AdminGetFood (RF-BKO-API-005): the family's food queries, for the operators.

import { NUTRITION_READ_SCOPES } from '@mfp/contracts/nutrition/read-scopes.ts';
import { teamMayRead } from '../domain/access.ts';
import type { BaseCatalogSource, ReadModel } from '../ports/read-model.ts';
import { createQueryHandlers, type FoodQuery, type SearchFoodsQuery } from './queries.ts';
import { assertCaughtUp } from './read-your-writes.ts';

export const createAdminFoodQueries = (views: ReadModel, base: BaseCatalogSource) => {
  const foods = createQueryHandlers(views, base, teamMayRead);
  return {
    searchFoods: async (q: SearchFoodsQuery) => {
      await assertCaughtUp(views, NUTRITION_READ_SCOPES.SearchFoods, q, teamMayRead);
      return foods.searchFoods(q);
    },
    getFood: async (q: FoodQuery) => {
      await assertCaughtUp(views, NUTRITION_READ_SCOPES.GetFood, q, teamMayRead);
      return foods.getFood(q);
    },
  };
};

export type AdminFoodQueries = ReturnType<typeof createAdminFoodQueries>;
