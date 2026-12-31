// Unit of the food amounts on the food screens (RN-ALI-ALIMENTO-011): the preference of whoever uses the app, else the
// default of the app language (RN-IDF-MEMBRO-018). The service keeps grams and millilitres; the screen converts on the
// way out and on the way in. Nutrients (g, mg, kcal) keep their units.

import { useState, useSyncExternalStore } from 'react';
import { effectiveUnits, getMemberPreferences, shownFood, storedFood, subscribeMemberPreferences, uiLocale, withoutThousands, type FoodBase } from '@mfp/web-navigation';

import { t } from './texts.ts';

export type { FoodBase };

const choice = () => getMemberPreferences().preferences.units?.value ?? null;

/** "metric" or "us": the account's choice, else the default of the language (pt-BR metric, en-US us). */
export const foodSystem = () => effectiveUnits(choice(), uiLocale()).food;

/** "g", "mL", "oz" or "fl oz". */
export const foodUnitLabel = (base: FoodBase) => (foodSystem() === 'us' ? (base === 'mL' ? t.nutrition.unitFlOz : t.nutrition.unitOz) : base);

/** Name of the plain measure in a list of measures, in the unit of the preferences: "gramas" or "onças". */
export const plainMeasureName = (base: FoodBase, metricName: string) =>
  foodSystem() === 'us' ? (base === 'mL' ? t.nutrition.fluidOunces : t.nutrition.ounces) : metricName;

/** The quantity of a measure as typed on the screen: in oz or fl oz for the plain measures in US, else as kept. */
export const typedQuantity = (stored: number, measureId: string | undefined) => {
  const base = plainMeasureBase(measureId);
  return base ? shownAmount(stored, base) : stored;
};

/** The most the service takes, as kept (`maximum` of `quantity` in the commands of `codigo/contratos/nutrition`). */
const MAX_QUANTITY = 10_000;

/** What is wrong with a typed quantity that was refused: too much of it, or none (RF-ALI-DIARIO-003 C05). */
export const quantityError = (text: string) => (Number(withoutThousands(text).replace(',', '.')) > 0 ? t.addFood.quantityTooLarge : t.addFood.quantityInvalid);

/** The quantity typed for a measure, as kept: back to g or mL for the plain measures. Null above the limit, which in oz comes sooner. */
export const storedQuantity = (typed: number, measureId: string | undefined): number | null => {
  const base = plainMeasureBase(measureId);
  const kept = base ? storedAmount(typed, base) : typed;
  return kept <= MAX_QUANTITY ? kept : null;
};

/** A food amount kept in g or mL, as the screen shows it (one decimal in oz and fl oz, DEC-647). */
export const shownAmount = (value: number, base: FoodBase) => shownFood(value, foodSystem(), base);

/** A food amount typed on the screen, as kept in g or mL. */
export const storedAmount = (typed: number, base: FoodBase) => storedFood(typed, foodSystem(), base);

/** The base of the measures that are a plain amount: "gram" → g, "milliliter" → mL. */
export const plainMeasureBase = (measureId: string | undefined): FoodBase | null =>
  measureId === 'gram' ? 'g' : measureId === 'milliliter' ? 'mL' : null;

/** Re-renders the screen when the units change (another tab, or the preference read after the screen opened). */
export function useFoodUnits(): 'metric' | 'us' {
  useSyncExternalStore(subscribeMemberPreferences, choice, choice);
  return foodSystem();
}

/** Calls `restart` when the units change with a form open (the preference read after it, or another tab): a number typed in
 * grams would become ounces, so the form goes back to the amount it opened with, in the new unit. */
export function useUnitsChange(restart: () => void): void {
  const units = useFoodUnits();
  const [seen, setSeen] = useState(units);
  if (units === seen) return;
  setSeen(units);
  restart();
}
