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
