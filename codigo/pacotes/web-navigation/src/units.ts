// Units of measure of the account (RF-IDF-MEMBRO-012, RN-IDF-MEMBRO-018 and -019, ADR-0082). Values are always stored in
// SI; the choice only changes how they are shown and typed. Without a choice, the units follow the app language:
// Imperial (US) in en-US, International in pt-BR (C01).

import type { UnitChoice } from './member-preferences.ts';
import type { SiteLocale } from './site-locale.ts';

export const INTERNATIONAL_UNITS: UnitChoice = { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'kg', food: 'metric' };
export const IMPERIAL_UNITS: UnitChoice = { bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' };
export const UNIT_GROUPS = ['bodyWeight', 'bodyMeasures', 'trainingLoad', 'food'] as const;
export type UnitGroup = (typeof UNIT_GROUPS)[number];
export const UNIT_OPTIONS: { readonly [G in UnitGroup]: readonly UnitChoice[G][] } = {
  bodyWeight: ['kg', 'lb'],
  bodyMeasures: ['cm', 'in'],
  trainingLoad: ['kg', 'lb'],
  food: ['metric', 'us'],
};

/** The units in use: the account's choice, else the default of the language (RF-IDF-MEMBRO-012 C01). */
export const effectiveUnits = (choice: UnitChoice | null | undefined, locale: SiteLocale): UnitChoice =>
  choice ?? (locale === 'en-US' ? IMPERIAL_UNITS : INTERNATIONAL_UNITS);

/** The simple mode the choice matches, or `null` when the groups mix systems (granular mode, C03). */
export function unitSystem(units: UnitChoice): 'international' | 'imperial' | null {
  const same = (a: UnitChoice) => UNIT_GROUPS.every((g) => a[g] === units[g]);
  return same(INTERNATIONAL_UNITS) ? 'international' : same(IMPERIAL_UNITS) ? 'imperial' : null;
}

/** Factors of RN-IDF-MEMBRO-019: how many SI units one shown unit is. */
const TO_SI = { kg: 1, lb: 0.45359237, cm: 1, in: 2.54, g: 1, oz: 28.349523125, ml: 1, 'fl oz': 29.5735295625 } as const;
export type ShownUnit = keyof typeof TO_SI;
const round2 = (value: number) => Math.round(value * 100) / 100;

/** A value stored in SI, as shown in `unit` (up to two decimals). The stored value never changes (C04). */
export const fromSi = (value: number, unit: ShownUnit): number => round2(value / TO_SI[unit]);

/** A value typed in `unit`, as stored in SI with two decimals (C05: it shows again as typed). */
export const toSi = (value: number, unit: ShownUnit): number => round2(value * TO_SI[unit]);

/** Units shown with at most one decimal (DEC-647): with SI kept in two decimals, a value typed in them comes back the same. */
const ONE_DECIMAL: ReadonlySet<ShownUnit> = new Set(['lb', 'in', 'oz', 'fl oz']);

/**
 * A value stored in SI as the screen shows it in `unit` (RN-IDF-MEMBRO-019, DEC-647): up to two decimals in kg, cm, g
 * and ml, up to one in lb, in, oz and fl oz. 135 lb typed are stored as 61,23 kg and shown again as 135 lb.
 */
export const shownFromSi = (value: number, unit: ShownUnit): number => {
  const factor = ONE_DECIMAL.has(unit) ? 10 : 100;
  return Math.round((value / TO_SI[unit]) * factor) / factor;
};

/** Base unit of a food amount: grams, or millilitres for a liquid (RN-ALI-ALIMENTO-004). */
export type FoodBase = 'g' | 'mL';

/**
 * Unit a food amount is shown and typed in (RN-ALI-ALIMENTO-011): g and mL in Metric, oz and fl oz in US. Only the
 * amount of food converts; the nutrients of a food (g, mg, kcal) keep their units, as on a US nutrition label.
 */
export const foodUnit = (food: UnitChoice['food'], base: FoodBase): 'g' | 'mL' | 'oz' | 'fl oz' =>
  food === 'us' ? (base === 'mL' ? 'fl oz' : 'oz') : base;

const foodShown = (base: FoodBase): ShownUnit => (base === 'mL' ? 'fl oz' : 'oz');

/** A food amount kept in g or mL, as shown: 200 mL → 6,8 fl oz in US (RF-ALI-ALIMENTO-011 C02); unchanged in Metric. */
export const shownFood = (value: number, food: UnitChoice['food'], base: FoodBase): number =>
  food === 'us' ? shownFromSi(value, foodShown(base)) : value;

/** A food amount typed in the shown unit, as kept in g or mL with two decimals (C05 of RF-IDF-MEMBRO-012). */
export const storedFood = (typed: number, food: UnitChoice['food'], base: FoodBase): number =>
  food === 'us' ? toSi(typed, foodShown(base)) : typed;
