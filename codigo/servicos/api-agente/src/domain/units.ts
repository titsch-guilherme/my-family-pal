import type { Locale } from './message-request.ts';

/** Units of the account (RN-IDF-MEMBRO-018). Tools and services only have SI (RN-IDF-MEMBRO-019): this is what the person says and sees. */
export interface UnitChoice {
  readonly bodyWeight: 'kg' | 'lb';
  readonly bodyMeasures: 'cm' | 'in';
  readonly trainingLoad: 'kg' | 'lb';
  readonly food: 'metric' | 'us';
}

export const INTERNATIONAL: UnitChoice = { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'kg', food: 'metric' };
export const IMPERIAL: UnitChoice = { bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' };

/** Without a choice, by the language of the app. */
export const unitsOf = (choice: UnitChoice | undefined, locale: Locale): UnitChoice => choice ?? (locale === 'en-US' ? IMPERIAL : INTERNATIONAL);

const TO_SI = { lb: 0.45359237, in: 2.54, oz: 28.349523125, 'fl oz': 29.5735295625 } as const;

/** Not rounded for the person yet: with two decimals, as the screens have it before they round. */
export const inOunces = (value: number, unit: 'oz' | 'fl oz'): number => Math.round((value / TO_SI[unit]) * 100) / 100;

/** Up to two decimals in SI and one in the others, so that what was said comes back the same: 135 lb is kept as 61.23 kg. */
export const shownFromSi = (value: number, unit: 'kg' | 'cm' | 'g' | 'mL' | keyof typeof TO_SI): number =>
  unit in TO_SI ? Math.round((value / TO_SI[unit as keyof typeof TO_SI]) * 10) / 10 : Math.round(value * 100) / 100;
