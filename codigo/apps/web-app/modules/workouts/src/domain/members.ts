// Whose workouts the viewer may open (RN-SAU-TREINO-002, RF-SAU-TREINO-008, -016): himself, the other adults of the
// family (no delegation, PQ-028) and the dependents he is guardian of; a dependent with an account sees only himself.
// Pure (R2).

import type { Household, Member } from './workouts.ts';

export function visibleMembers(household: Household): Member[] {
  const me = household.members.find((m) => m.memberId === household.viewerMemberId);
  if (!me) return [];
  if (household.viewerKind === 'dependent') return [me];
  return [me, ...household.members.filter((m) => m.memberId !== me.memberId && (m.kind === 'adult' || m.isGuardianOf))];
}

export const canSee = (household: Household, memberId: string): boolean => visibleMembers(household).some((m) => m.memberId === memberId);

/** Members a workout or plan may be copied to (RF-SAU-TREINO-016): the visible ones but the owner. */
export const copyTargets = (household: Household, ownerId: string): Member[] => {
  const visible = visibleMembers(household);
  // A dependent with an account only copies to his own profile (C04).
  if (household.viewerKind === 'dependent') return visible;
  return visible.filter((m) => m.memberId !== ownerId);
};
