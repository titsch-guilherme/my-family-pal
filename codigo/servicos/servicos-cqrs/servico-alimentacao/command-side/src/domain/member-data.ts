// Data of each member: daily macro targets (capability macros-por-membro, RN-ALI-MACRO-*), diet and allergies
// (preferencias-e-restricoes, RN-ALI-RESTRICAO-*) and favorites (RN-ALI-DIARIO-009). Pure rules.

import { DomainError } from '@mfp/service-kit/errors';
import { DIETS, RESTRICTIONS } from './reference-data.ts';

const fail = (code: string, message: string): never => {
  throw new DomainError(code, message);
};

export type TargetOrigin = 'manual' | 'suggested' | 'default_split';

/** The daily target as stored: grams always; calories and % only in the "Calorias e %" mode (RN-ALI-MACRO-011). */
export interface Targets {
  readonly kcal: number | null;
  readonly proteinG: number | null;
  readonly carbsG: number | null;
  readonly fatG: number | null;
  readonly mode: 'grams' | 'percent';
  readonly percent: { readonly carbs: number; readonly protein: number; readonly fat: number } | null;
  readonly origin: TargetOrigin;
}

/**
 * Current target of a member. Removing it keeps the record with `targets: null` and a new version, so the versions
 * only grow and the read model's copy (written only when newer) never keeps a removed target.
 */
export interface MemberTargets {
  readonly familyId: string;
  readonly memberId: string;
  readonly targets: Targets | null;
  readonly changedBy: string;
  readonly changedAt: string;
  readonly version: number;
}

/** One version of the history (RN-ALI-MACRO-010). */
export interface TargetsVersion {
  readonly familyId: string;
  readonly memberId: string;
  readonly targets: Targets | null;
  readonly changedBy: string;
  readonly changedAt: string;
}

export interface TargetsInput {
  readonly kcal?: number | null | undefined;
  readonly proteinG?: number | null | undefined;
  readonly carbsG?: number | null | undefined;
  readonly fatG?: number | null | undefined;
  readonly mode: 'grams' | 'percent';
  readonly percent?: { readonly carbs: number; readonly protein: number; readonly fat: number } | null | undefined;
  readonly origin?: TargetOrigin | undefined;
}

const grams = (value: number | null | undefined, max: number): number | null => {
  if (value === null || value === undefined) return null;
  if (!Number.isInteger(value) || value < 0 || value > max) fail('invalid-macro-target', `A macro target goes from 0 to ${max} whole grams.`);
  return value;
};

/**
 * RN-ALI-MACRO-002 (grams: at least one macro, whole grams) and RN-ALI-MACRO-011 (calories and %: 800 to 6,000 kcal,
 * whole % adding up to exactly 100, grams derived and stored). Limits per macro follow the contract.
 */
export function checkTargets(input: TargetsInput): Targets {
  const origin = input.origin ?? 'manual';
  if (input.mode === 'percent') {
    const kcal = input.kcal;
    if (kcal === null || kcal === undefined || !Number.isInteger(kcal) || kcal < 800 || kcal > 6000) {
      fail('invalid-kcal-target', 'Calories go from 800 to 6,000 whole kcal per day.');
    }
    const p = input.percent;
    if (!p || ![p.carbs, p.protein, p.fat].every((v) => Number.isInteger(v) && v >= 0 && v <= 100)) fail('invalid-percent', 'Each % is a whole number from 0 to 100.');
    if (p!.carbs + p!.protein + p!.fat !== 100) fail('percent-not-100', 'The % must add up to 100.');
    const k = kcal as number;
    return {
      kcal: k,
      carbsG: Math.round((k * p!.carbs) / 100 / 4),
      proteinG: Math.round((k * p!.protein) / 100 / 4),
      fatG: Math.round((k * p!.fat) / 100 / 9),
      mode: 'percent',
      percent: { carbs: p!.carbs, protein: p!.protein, fat: p!.fat },
      origin,
    };
  }
  const targets = { proteinG: grams(input.proteinG, 500), carbsG: grams(input.carbsG, 1000), fatG: grams(input.fatG, 400) };
  if (targets.proteinG === null && targets.carbsG === null && targets.fatG === null) fail('macro-required', 'Inform at least one macro.');
  // In grams the calories are derived, never stored (RN-ALI-MACRO-002); see `effectiveKcal`.
  return { kcal: null, ...targets, mode: 'grams', percent: null, origin };
}

/** Calorie target that counts for the diary (RN-ALI-DIARIO-003): the informed one, or 4/4/9 when all three macros exist. */
export const effectiveKcal = (t: Targets): number | null => {
  if (t.kcal !== null) return t.kcal;
  if (t.proteinG === null || t.carbsG === null || t.fatG === null) return null;
  return 4 * t.proteinG + 4 * t.carbsG + 9 * t.fatG;
};

export interface MemberRestrictions {
  readonly familyId: string;
  readonly memberId: string;
  readonly diet: string | null;
  readonly restrictions: ReadonlyArray<string>;
  /** Allergens the restrictions exclude (RN-ALI-RESTRICAO-002), kept to warn without the catalog. */
  readonly excludedAllergens: ReadonlyArray<string>;
  readonly changedBy: string;
  readonly changedAt: string;
  readonly version: number;
}

/** CMD-SetDietaryRestrictions (RF-ALI-RESTRICAO-001, -002, -003): replaces the set. */
export function checkRestrictions(diet: string | null | undefined, restrictions: ReadonlyArray<string>) {
  if (diet != null && !(DIETS as readonly string[]).includes(diet)) fail('unknown-diet', `Unknown diet: ${diet}.`);
  const unique = [...new Set(restrictions)];
  for (const id of unique) if (!Object.hasOwn(RESTRICTIONS, id)) fail('unknown-restriction', `Unknown restriction: ${id}.`);
  const excludedAllergens = [...new Set(unique.flatMap((id) => RESTRICTIONS[id] ?? []))];
  return { diet: diet ?? null, restrictions: unique, excludedAllergens };
}

/** Favorites belong to the family (RN-ALI-DIARIO-009, DEC-1563): one record per item, whoever marked it. */
export const favoriteKey = (itemKind: 'food' | 'recipe', itemId: string) => `family#${itemKind}#${itemId}`;

/** Until DEC-1563 each member had their own, `<memberId>#<itemKind>#<itemId>`: they count until someone changes the item. */
export const isMemberFavoriteOf = (recordId: string, itemKind: 'food' | 'recipe', itemId: string) =>
  recordId !== favoriteKey(itemKind, itemId) && recordId.endsWith(`#${itemKind}#${itemId}`);
