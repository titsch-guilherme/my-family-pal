// Message the screen shows for a command error code (problem+json `code` of the nutrition contracts or `network`).

import { t } from './texts.ts';

export function commandErrorText(code: string | undefined): string | undefined {
  switch (code) {
    case undefined:
      return undefined;
    case 'network':
      return t.common.network;
    case 'adult-required':
    case 'user-required':
      return t.foods.errorAdultRequired;
    case 'ingredient-required':
      return t.recipes.addOneIngredient;
    case 'meal-required':
      return t.recipes.pickOneMeal;
    case 'duplicate-ingredient':
      return t.recipes.duplicateIngredient;
    case 'recipe-not-found':
    case 'base-recipe-not-found':
      return t.recipes.notFound;
    default:
      return t.foods.errorGeneric;
  }
}
