// Message the screen shows for a command error code (problem+json `code` of the menu commands or `network`).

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
    case 'past-week':
      return t.menu.errorPastWeek;
    case 'meal-full':
      return t.menu.mealFull;
    case 'week-full':
      return t.menu.errorWeekFull;
    case 'menu-too-large':
      return t.menu.errorTooLarge;
    case 'menu-exists':
      return t.menu.errorMenuExists;
    case 'no-recipes':
      return t.menu.noRecipesBody;
    case 'meal-not-found':
    case 'menu-not-found':
      return t.menu.mealNotFound;
    case 'shopping-item-not-found':
      return t.shopping.gone;
    case 'shopping-list-full':
      return t.shopping.full;
    default:
      return t.menu.errorGeneric;
  }
}
