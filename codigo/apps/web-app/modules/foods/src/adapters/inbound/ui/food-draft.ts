// What was filled in the food forms stays while the person visits another destination (RF-APP-NAV-003, RN-APP-NAV-004,
// DIV-160). The screens "back" goes to forget it when they show, and so does the save. In memory only, and only for the
// person who typed it and for the same address (the food edited, the bar code, the screen that asked for it).

import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { useEffect } from 'react';
import type { FoodForm, FoodIngredient, MenuMealGroup } from '../../../domain/food.ts';
import { foodUnitLabel } from './food-units.ts';

/** The food made of ingredients (`CompositeFoodForm`). */
export interface CompositeDraft {
  readonly name: string;
  readonly category: string;
  readonly servingName: string;
  readonly makes: string;
  readonly ingredients: readonly FoodIngredient[];
  readonly groups: readonly MenuMealGroup[];
}
interface Kept {
  readonly key: string;
  readonly form?: FoodForm;
  /** The unit the serving of `form` was typed in. */
  readonly unit?: string;
  readonly byIngredients?: boolean;
  readonly composite?: CompositeDraft;
}
let kept: Kept | null = null;

const servingUnit = (form: FoodForm) => foodUnitLabel(form.state === 'liquid' ? 'mL' : 'g');

export function loadFoodDraft(key: string): Omit<Kept, 'key' | 'unit'> | null {
  if (kept?.key !== key) return null;
  const { form, unit, byIngredients, composite } = kept;
  return {
    ...(form ? { form: unit === servingUnit(form) ? form : { ...form, servingAmount: '' } } : {}),
    ...(byIngredients === undefined ? {} : { byIngredients }),
    ...(composite ? { composite } : {}),
  };
}

export function keepFoodDraft(key: string, part: { readonly form?: FoodForm; readonly byIngredients?: boolean; readonly composite?: CompositeDraft }): void {
  kept = { ...(kept?.key === key ? kept : { key }), ...part, ...(part.form ? { unit: servingUnit(part.form) } : {}) };
}

export const forgetFoodDraft = (): void => {
  kept = null;
};
onFamilyForgotten(forgetFoodDraft);

/** For the screens that end a form left open: the ones its "back" goes to. */
export const useFoodFormsOver = (): void => useEffect(forgetFoodDraft, []);
