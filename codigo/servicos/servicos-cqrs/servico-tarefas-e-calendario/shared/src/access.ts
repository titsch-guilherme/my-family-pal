import { ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import type { DirectoryMember, FamilyDirectory } from './model.ts';

// Who sees and changes tasks (RN-TAR-QUADRO-012, -013). The service decides on its own projection of the family, never on
// the token claims alone (RN-IDF-MEMBRO-013).

/** The member that represents the user in the family; 403 when the account does not belong to it (anymore) or is blocked. */
export const actingMember = (directory: FamilyDirectory | undefined, userId: string): DirectoryMember => {
  const member = directory?.members.find((m) => m.userId === userId && m.status === 'active');
  if (!member) throw new ForbiddenError('O usuário não pertence a esta família.', 'not-a-family-member');
  if (member.access?.blocked || directory?.access?.blocked) throw new ForbiddenError('A conta está bloqueada.', 'account-blocked');
  return member;
};

/** Creating, editing, skipping and deleting are for adults. */
export const assertAdult = (actor: DirectoryMember): void => {
  if (actor.kind !== 'adult') throw new ForbiddenError('Só um adulto da família faz esta alteração.', 'adult-required');
};

export const activeMember = (directory: FamilyDirectory, memberId: string): DirectoryMember => {
  const member = directory.members.find((m) => m.memberId === memberId && m.status === 'active');
  if (!member) throw new NotFoundError('Membro não encontrado nesta família.', 'member-not-found');
  return member;
};
