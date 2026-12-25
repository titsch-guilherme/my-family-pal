import getDietaryRestrictions from '@mfp/contracts/nutrition/queries/GetDietaryRestrictions.v1.json' with { type: 'json' };
import getFoodDiary from '@mfp/contracts/nutrition/queries/GetFoodDiary.v1.json' with { type: 'json' };
import getMemberMacroTargets from '@mfp/contracts/nutrition/queries/GetMemberMacroTargets.v1.json' with { type: 'json' };
import listRecentAndFavoriteItems from '@mfp/contracts/nutrition/queries/ListRecentAndFavoriteItems.v1.json' with { type: 'json' };
import getFood from '@mfp/contracts/nutrition/queries/GetFood.v1.json' with { type: 'json' };
import lookupFoodByBarcode from '@mfp/contracts/nutrition/queries/LookupFoodByBarcode.v1.json' with { type: 'json' };
import getWeeklyMenu from '@mfp/contracts/nutrition/queries/GetWeeklyMenu.v1.json' with { type: 'json' };
import getMenuSetupGuide from '@mfp/contracts/nutrition/queries/GetMenuSetupGuide.v1.json' with { type: 'json' };
import getHomeNutritionSummary from '@mfp/contracts/nutrition/queries/GetHomeNutritionSummary.v1.json' with { type: 'json' };
import getShoppingList from '@mfp/contracts/nutrition/queries/GetShoppingList.v1.json' with { type: 'json' };
import getRecipe from '@mfp/contracts/nutrition/queries/GetRecipe.v1.json' with { type: 'json' };
import getBaseRecipe from '@mfp/contracts/nutrition/queries/GetBaseRecipe.v1.json' with { type: 'json' };
import searchBaseRecipes from '@mfp/contracts/nutrition/queries/SearchBaseRecipes.v1.json' with { type: 'json' };
import searchRecipes from '@mfp/contracts/nutrition/queries/SearchRecipes.v1.json' with { type: 'json' };
import calculateSuggestedMacroTargets from '@mfp/contracts/nutrition/queries/CalculateSuggestedMacroTargets.v1.json' with { type: 'json' };
import searchFoods from '@mfp/contracts/nutrition/queries/SearchFoods.v1.json' with { type: 'json' };
import { timeZoneOf } from '../../../domain/local-date.ts';
import { registerQuery, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { Locale } from '../../../domain/food-view.ts';
import type { Meal } from '../../../domain/recipe-view.ts';
import type { SuggestionQuery } from '../../../application/suggested-queries.ts';
import type { QueryHandlers } from '../../../main/container.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

/** Query string schema of a query contract (`properties.params`). */
const params = (contract: { properties: { params: unknown } }): JsonSchema => contract.properties.params as JsonSchema;

interface SearchParams {
  readonly familyId: string;
  readonly text?: string;
  readonly category?: string;
  readonly cursor?: string;
  readonly locale?: 'pt-BR' | 'en-US';
}

/** HTTP inbound adapter: query string -> use case. No business rule here. */
export const registerQueryRoutes = (app: ServiceApp, handlers: QueryHandlers): void => {
  const base = { slug: SERVICE_SLUG, major: API_MAJOR } as const;
  registerQuery<SearchParams, unknown>(app, {
    ...base,
    name: 'SearchFoods',
    querySchema: params(searchFoods),
    handler: ({ actor, query }) => handlers.searchFoods({ actor, ...query }),
  });
  registerQuery<{ familyId: string; foodId: string; locale?: 'pt-BR' | 'en-US' }, unknown>(app, {
    ...base,
    name: 'GetFood',
    querySchema: params(getFood),
    handler: ({ actor, query }) => handlers.getFood({ actor, ...query }),
  });
  registerQuery<{ familyId: string; barcode: string }, unknown>(app, {
    ...base,
    name: 'LookupFoodByBarcode',
    querySchema: params(lookupFoodByBarcode),
    handler: ({ actor, query }) => handlers.lookupFoodByBarcode({ actor, ...query }),
  });
  registerQuery<{ familyId: string; memberId: string; date: string }, unknown>(app, {
    ...base,
    name: 'GetFoodDiary',
    querySchema: params(getFoodDiary),
    handler: ({ actor, query, request }) => handlers.getFoodDiary({ actor, timeZone: timeZoneOf(request.headers['x-time-zone']), ...query }),
  });
  registerQuery<{ familyId: string; memberId: string; locale?: 'pt-BR' | 'en-US' }, unknown>(app, {
    ...base,
    name: 'ListRecentAndFavoriteItems',
    querySchema: params(listRecentAndFavoriteItems),
    handler: ({ actor, query, request }) => handlers.listRecentAndFavoriteItems({ actor, timeZone: timeZoneOf(request.headers['x-time-zone']), ...query }),
  });
  registerQuery<{ familyId: string; memberId: string; includeHistory?: boolean; locale?: 'pt-BR' | 'en-US' }, unknown>(app, {
    ...base,
    name: 'GetMemberMacroTargets',
    querySchema: params(getMemberMacroTargets),
    handler: ({ actor, query }) => handlers.getMemberMacroTargets({ actor, ...query }),
  });
  registerQuery<Omit<SuggestionQuery, 'actor' | 'timeZone'>, unknown>(app, {
    ...base,
    name: 'CalculateSuggestedMacroTargets',
    querySchema: params(calculateSuggestedMacroTargets),
    handler: ({ actor, query, request }) => handlers.calculateSuggestedMacroTargets({ actor, timeZone: timeZoneOf(request.headers['x-time-zone']), ...query }),
  });
  registerQuery<{ familyId: string; memberId: string }, unknown>(app, {
    ...base,
    name: 'GetDietaryRestrictions',
    querySchema: params(getDietaryRestrictions),
    handler: ({ actor, query }) => handlers.getDietaryRestrictions({ actor, ...query }),
  });
  registerQuery<{ familyId: string; text?: string; meal?: Meal; cursor?: string }, unknown>(app, {
    ...base,
    name: 'SearchRecipes',
    querySchema: params(searchRecipes),
    handler: ({ actor, query }) => handlers.searchRecipes({ actor, ...query }),
  });
  registerQuery<{ familyId: string; recipeId: string }, unknown>(app, {
    ...base,
    name: 'GetRecipe',
    querySchema: params(getRecipe),
    handler: ({ actor, query, request }) => handlers.getRecipe({ actor, timeZone: timeZoneOf(request.headers['x-time-zone']), ...query }),
  });
  registerQuery<{ familyId: string; text?: string; meal?: Meal; cursor?: string; locale?: Locale }, unknown>(app, {
    ...base,
    name: 'SearchBaseRecipes',
    querySchema: params(searchBaseRecipes),
    handler: ({ actor, query }) => handlers.searchBaseRecipes({ actor, ...query }),
  });
  registerQuery<{ familyId: string; baseRecipeId: string; locale?: Locale }, unknown>(app, {
    ...base,
    name: 'GetBaseRecipe',
    querySchema: params(getBaseRecipe),
    handler: ({ actor, query }) => handlers.getBaseRecipe({ actor, ...query }),
  });
  registerQuery<{ familyId: string; weekStart?: string; date?: string }, unknown>(app, {
    ...base,
    name: 'GetWeeklyMenu',
    querySchema: params(getWeeklyMenu),
    handler: ({ actor, query }) => handlers.getWeeklyMenu({ actor, ...query }),
  });
  registerQuery<{ familyId: string }, unknown>(app, {
    ...base,
    name: 'GetMenuSetupGuide',
    querySchema: params(getMenuSetupGuide),
    handler: ({ actor, query }) => handlers.getMenuSetupGuide({ actor, ...query }),
  });
  registerQuery<{ familyId: string; date: string; from: string }, unknown>(app, {
    ...base,
    name: 'GetHomeNutritionSummary',
    querySchema: params(getHomeNutritionSummary),
    handler: ({ actor, query }) => handlers.getHomeNutritionSummary({ actor, ...query }),
  });
  registerQuery<{ familyId: string }, unknown>(app, {
    ...base,
    name: 'GetShoppingList',
    querySchema: params(getShoppingList),
    handler: ({ actor, query, request }) => handlers.getShoppingList({ actor, timeZone: timeZoneOf(request.headers['x-time-zone']), ...query }),
  });
};
