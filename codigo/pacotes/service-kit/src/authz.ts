import type { Actor, FamilyRole } from './context.ts';
import { ForbiddenError } from './errors.ts';

/**
 * Family membership according to the claims. Claims are signed hints: services that need a
 * fresh decision (recent removal, changed role) must check against their own members projection
 * (security docs, section "Claims de família e papel").
 */
export const roleInFamily = (actor: Actor, familyId: string): FamilyRole | undefined =>
  Object.hasOwn(actor.memberships, familyId) ? actor.memberships[familyId] : undefined;

export const assertFamilyMember = (actor: Actor, familyId: string): FamilyRole => {
  const role = roleInFamily(actor, familyId);
  if (!role) throw new ForbiddenError('The user does not belong to this family.', 'not-a-family-member');
  return role;
};

export const assertFamilyAdmin = (actor: Actor, familyId: string): void => {
  if (assertFamilyMember(actor, familyId) !== 'admin') {
    throw new ForbiddenError('Operation restricted to family admins.', 'admin-required');
  }
};
