import type { Actor, FamilyRole } from './context.ts';
import { ForbiddenError } from './errors.ts';

/**
 * Pertença à família segundo as claims. As claims são dicas assinadas: serviços que precisam
 * de decisão fresca (remoção recente, papel alterado) devem confrontar com a projeção de membros
 * própria (docs de segurança, seção "Claims de família e papel").
 */
export const roleInFamily = (actor: Actor, familyId: string): FamilyRole | undefined =>
  Object.hasOwn(actor.memberships, familyId) ? actor.memberships[familyId] : undefined;

export const assertFamilyMember = (actor: Actor, familyId: string): FamilyRole => {
  const role = roleInFamily(actor, familyId);
  if (!role) throw new ForbiddenError('O usuário não pertence a esta família.', 'not-a-family-member');
  return role;
};

export const assertFamilyAdmin = (actor: Actor, familyId: string): void => {
  if (assertFamilyMember(actor, familyId) !== 'admin') {
    throw new ForbiddenError('Operação restrita a administradores da família.', 'admin-required');
  }
};
