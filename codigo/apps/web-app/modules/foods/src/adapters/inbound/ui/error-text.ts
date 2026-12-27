// Message the screen shows for a command error code (problem+json `code` of the nutrition contracts, `network`
// or the HTTP status). Codes the person can act on get their own text; anything else is a generic failure,
// never "check your connection" unless the request really did not reach the service.

import { joinNames } from './format.ts';
import { t } from './texts.ts';

export function commandErrorText(code: string | undefined, details: readonly string[] = []): string | undefined {
  switch (code) {
    case undefined:
      return undefined;
    case 'network':
      return t.common.network;
    case 'adult-required':
    case 'user-required':
      return t.foods.errorAdultRequired;
    case 'macros-over-100':
      return t.foods.errorMacrosOver100;
    case 'too-many-measures':
      return t.foods.errorTooManyMeasures;
    case 'measure-exists':
      return t.foods.errorMeasureExists;
    case 'base-food-inactive':
    case 'base-food-not-found':
      return t.foods.errorBaseFoodInactive;
    case 'food-not-found':
      return t.foods.notFound;
    case 'concurrent-update':
      return t.foods.errorConcurrent;
    case 'barcode-in-family':
      return t.foods.errorBarcodeTaken;
    case 'food-in-recipe':
      return t.foods.errorInRecipes(joinNames(details.map((name) => `“${name}”`)));
    case 'food-in-composite':
      return t.foods.errorInComposites(joinNames(details.map((name) => `“${name}”`)));
    case 'composite-cycle':
      return t.foods.errorCompositeCycle;
    case 'composite-food':
      return t.foods.errorCompositeFood;
    case 'serving-too-large':
      return t.foods.errorServingTooLarge;
    case 'too-many-daily-foods':
      return t.targets.errorTooManyDailyFoods;
    case 'targets-required':
      return t.targets.errorTargetsRequired;
    case 'already-in-family':
      return t.foods.alreadyInFamily;
    default:
      return t.foods.errorGeneric;
  }
}
