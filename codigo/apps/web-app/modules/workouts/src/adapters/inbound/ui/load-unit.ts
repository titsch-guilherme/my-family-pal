// Unit of the training load on the screens of the workouts module (RF-SAU-EXECUCAO-013, RN-SAU-EXECUCAO-016): the
// preference of whoever uses the app, also on another member's workout. The service keeps kg with two decimals; the
// screen converts on the way in and out (DEC-647: up to one decimal in lb).

import { useState, useSyncExternalStore } from 'react';
import { effectiveUnits, getMemberPreferences, shownFromSi, subscribeMemberPreferences, toSi, uiLocale } from '@mfp/web-navigation';
import { t } from './texts.ts';

export type LoadUnit = 'kg' | 'lb';

/** The load unit in use now: the account's choice, else the default of the app language (RN-IDF-MEMBRO-018). */
export const loadUnit = (): LoadUnit => effectiveUnits(getMemberPreferences().preferences.units?.value, uiLocale()).trainingLoad;

/** "kg" or "lb", from the catalog. */
export const loadUnitLabel = (): string => (loadUnit() === 'lb' ? t.health.unitLb : t.health.unitKg);

/** A load kept in kg, as the screen shows it: 61,23 kg → 135 (lb). */
export const shownLoad = (kg: number): number => (loadUnit() === 'lb' ? shownFromSi(kg, 'lb') : Math.round(kg * 100) / 100);

/** A load typed on the screen, as kept in kg with two decimals: 135 (lb) → 61,23. */
export const storedLoad = (typed: number): number => (loadUnit() === 'lb' ? toSi(typed, 'lb') : Math.round(typed * 100) / 100);

const choice = () => getMemberPreferences().preferences.units?.value ?? null;

/** Re-renders the screen when the units change (another tab, or the preference read after the screen opened). */
export function useLoadUnit(): LoadUnit {
  useSyncExternalStore(subscribeMemberPreferences, choice, choice);
  return loadUnit();
}

/** Calls `restart` when the load unit changes with a load being typed (the preference read after the screen opened, or
 * another tab): the number was typed in the other unit, and saving it would convert it by the new one. */
export function useLoadUnitChange(restart: () => void): void {
  const unit = useLoadUnit();
  const [seen, setSeen] = useState(unit);
  if (unit === seen) return;
  setSeen(unit);
  restart();
}
