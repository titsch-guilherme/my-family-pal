// QRY-CalculateSuggestedMacroTargets (RF-ALI-MACRO-010) and the stale-suggestion notice of QRY-GetMemberMacroTargets
// (RF-ALI-MACRO-012): the account of RN-ALI-MACRO-013 over the copy of the member's health data the projector keeps
// from the health events (DEC-744). Reads only: using the suggestion is SetMemberMacroTargets with origin `suggested`.

import type { Actor } from '@mfp/service-kit';
import { DomainError, ForbiddenError } from '@mfp/service-kit/errors';
import { actingMember, assertMemberAccess } from '../domain/access.ts';
import type { Targets } from '../domain/diary-view.ts';
import { localDateOf } from '../domain/local-date.ts';
import { activeWeightGoal, currentWeight, type MemberHealth } from '../domain/member-health.ts';
import { STALE_WEIGHT_DELTA_KG, suggestTargets, type ActivityLevel, type Sex, type WeightGoal } from '../domain/suggested-targets.ts';
import type { DirectoryStore, HealthStore } from '../ports/read-model.ts';
import type { Clock } from './member-queries.ts';

export interface SuggestionQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly memberId: string;
  readonly timeZone?: string | undefined;
  readonly goal?: WeightGoal | undefined;
  readonly activityLevel?: ActivityLevel | undefined;
  readonly pacePercentPerWeek?: number | undefined;
  readonly restingKcal?: number | undefined;
  readonly weightKg?: number | undefined;
  readonly targetWeightKg?: number | undefined;
  readonly heightCm?: number | undefined;
  readonly sex?: Sex | undefined;
  readonly birthDate?: string | undefined;
}

const ACTIVITY: ReadonlySet<string> = new Set(['sedentary', 'light', 'moderate', 'active', 'very_active']);
/** The health profile keeps the catalog id (`very-active`); the contract spells it `very_active`. */
const activityOf = (id: string | null | undefined): ActivityLevel | null => {
  const level = id?.replace('-', '_');
  return level && ACTIVITY.has(level) ? (level as ActivityLevel) : null;
};

/** The body weight in force when a target was saved: the latest entry recorded up to that instant. */
export const weightAt = (health: MemberHealth | undefined, instant: string): number | null =>
  currentWeight(health && { ...health, weights: health.weights.filter((w) => w.createdAt <= instant) })?.kg ?? null;

/** RN-ALI-MACRO-016: a calculated target goes stale when the weight moved by the catalog's delta or more. */
export function staleness(targets: Targets | null, changedAt: string | undefined, health: MemberHealth | undefined) {
  if (!targets || targets.origin !== 'suggested' || !changedAt) return { staleSuggestion: false, suggestionWeightKg: null, currentWeightKg: null, weightGoalTargetKg: null };
  const used = weightAt(health, changedAt);
  const now = currentWeight(health)?.kg ?? null;
  const stale = used !== null && now !== null && Math.abs(now - used) >= STALE_WEIGHT_DELTA_KG - 1e-9;
  return { staleSuggestion: stale, suggestionWeightKg: used, currentWeightKg: now, weightGoalTargetKg: activeWeightGoal(health)?.targetKg ?? null };
}

export function createSuggestionQueries(views: DirectoryStore & HealthStore, clock: Clock) {
  return {
    /** QRY-CalculateSuggestedMacroTargets: self or another adult of the family; never a dependent (RN-ALI-MACRO-004). */
    calculateSuggestedMacroTargets: async (q: SuggestionQuery) => {
      if (q.actor.type !== 'user' && q.actor.type !== 'assistant') throw new ForbiddenError('Only a family member can do this.', 'user-required');
      const stored = await views.getDirectory(q.familyId);
      const actor = actingMember(stored?.directory, q.actor.userId);
      const target = assertMemberAccess(stored!.directory, actor, q.memberId);
      if (target.kind === 'dependent' || actor.kind === 'dependent') {
        throw new DomainError('no-suggestion-for-dependents', 'The app never suggests a target for a dependent (RN-ALI-MACRO-004).', 422);
      }
      const health = (await views.getHealth(q.familyId, target.memberId))?.health;
      const profile = health?.profile ?? null;
      const goal = activeWeightGoal(health);
      const weightKg = q.weightKg ?? currentWeight(health)?.kg ?? null;
      const targetWeightKg = goal?.targetKg ?? q.targetWeightKg ?? null;
      const prefill = {
        goal: goal && weightKg !== null ? (goal.targetKg < weightKg ? 'lose' : goal.targetKg > weightKg ? 'gain' : 'maintain') : null,
        currentWeightKg: currentWeight(health)?.kg ?? null,
        targetWeightKg: goal?.targetKg ?? null,
        hasWeightGoal: goal !== undefined,
        weightGoalTitle: goal?.title ?? null,
        activityLevel: activityOf(profile?.activityLevel),
        restingKcal: profile?.restingEnergyKcal ?? null,
      };
      if (!q.goal || !q.activityLevel) return { missingProfile: [], prefill, problem: null };
      if ((q.goal === 'lose' || q.goal === 'gain') && q.pacePercentPerWeek === undefined) {
        throw new DomainError('pace-required', 'Losing or gaining weight needs a pace.', 422, [{ pointer: '/pacePercentPerWeek', detail: 'Required to lose or gain weight.' }]);
      }
      if (weightKg !== null && targetWeightKg !== null && q.goal !== 'maintain') {
        if (q.goal === 'lose' && !(targetWeightKg < weightKg)) return { missingProfile: [], prefill, problem: 'target-not-below-current' };
        if (q.goal === 'gain' && !(targetWeightKg > weightKg)) return { missingProfile: [], prefill, problem: 'target-not-above-current' };
      }
      const result = suggestTargets({
        goal: q.goal,
        activityLevel: q.activityLevel,
        pacePercentPerWeek: q.pacePercentPerWeek,
        restingKcal: q.restingKcal,
        weightKg,
        heightCm: q.heightCm ?? profile?.heightCm ?? null,
        sex: q.sex ?? profile?.sex ?? null,
        birthDate: q.birthDate ?? profile?.birthDate ?? null,
        today: localDateOf(clock.now(), q.timeZone),
      });
      if (!('suggestion' in result)) return { missingProfile: [...result.missing], prefill, problem: null };
      const s = result.suggestion;
      return {
        suggested: { kcal: s.kcal, proteinG: s.proteinG, carbsG: s.carbsG, fatG: s.fatG, mode: 'percent', percent: s.percent, origin: 'suggested' },
        explanation: { bmrKcal: s.bmrKcal, factor: s.factor, adjustmentKcal: s.adjustmentKcal, floorApplied: s.floorApplied, maintenanceKcal: Math.round((s.bmrKcal * s.factor) / 10) * 10 },
        missingProfile: [],
        prefill,
        problem: null,
      };
    },
  };
}

export type SuggestionQueries = ReturnType<typeof createSuggestionQueries>;
