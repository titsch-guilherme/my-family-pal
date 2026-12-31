// Unit of the food amounts on the food screens (RN-ALI-ALIMENTO-011): the preference of whoever uses the app, else the
// default of the app language (RN-IDF-MEMBRO-018). The service keeps grams and millilitres; the screen converts on the
// way out and on the way in. Nutrients (g, mg, kcal) keep their units.

import { useState, useSyncExternalStore } from 'react';
import { effectiveUnits, getMemberPreferences, shownFood, shownFromSi, storedFood, subscribeMemberPreferences, toSi, uiLocale, withoutThousands, type FoodBase } from '@mfp/web-navigation';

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

/** The most the service takes in the diary, as kept (RN-ALI-DIARIO-006); `maximum` in the contracts, 10,000, is above it. */
export const MAX_QUANTITY = 9_999;
/** The most of an ingredient of a dish, in g or mL. */
export const MAX_INGREDIENT = 10_000;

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

/** Body weight in the Meta nutricional (RN-IDF-MEMBRO-018/019): "kg" or "lb"; the service keeps kg. */
export const weightUnit = () => effectiveUnits(choice(), uiLocale()).bodyWeight;

/** "kg" or "lb", from the catalog. */
export const weightUnitLabel = () => (weightUnit() === 'lb' ? t.health.unitLb : t.health.unitKg);

/** A body weight kept in kg, as the screen shows it (one decimal in lb, DEC-647). */
export const shownWeight = (kg: number) => (weightUnit() === 'lb' ? shownFromSi(kg, 'lb') : kg);

/** A body weight typed on the screen, as kept in kg with two decimals: 180 lb → 81,65 kg. */
export const storedWeight = (typed: number) => (weightUnit() === 'lb' ? toSi(typed, 'lb') : typed);

/** Re-renders the screen when the units change (another tab, or the preference read after the screen opened). */
export function useFoodUnits(): 'metric' | 'us' {
  useSyncExternalStore(subscribeMemberPreferences, choice, choice);
  return foodSystem();
}

/** Calls `restart` when the units change with a form open (the preference read after it, or another tab): a number typed in
 * grams would become ounces, and a weight in kg, pounds. The form goes back to the amount it opened with, in the new
 * unit; a field that opened empty is empty again. `unitOfForm` is the unit the form is typed in: the food one, or
 * `weightUnit`, since each has its own preference. */
export function useUnitsChange(restart: () => void, unitOfForm: () => string = foodSystem): void {
  useFoodUnits();
  const units = unitOfForm();
  const [seen, setSeen] = useState(units);
  if (units === seen) return;
  setSeen(units);
  restart();
}
