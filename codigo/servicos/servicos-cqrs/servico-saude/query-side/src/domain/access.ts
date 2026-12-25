import { ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import type { DirectoryMember, FamilyDirectory } from './model.ts';

// Who sees and changes the health data of a member (RN-SAU-TREINO-002, -008, RN-SAU-OBJETIVO-008,
// RN-SAU-PROGRESSO-002, -006, RN-SAU-EXECUCAO-011; matrix of RN-IDF-MEMBRO-012). The service is the final authority
// (RN-IDF-MEMBRO-013): it decides on its own projection of the family, never on the token claims alone.

/** What the acting member wants to do with the target member's data. */
export type Access =
  /** See, create and change (treinos, plano, sessões, objetivos, progresso): self, any adult for an adult, guardian. */
  | 'manage'
  /** Delete saved sessions, edit or delete progress entries, delete goals and assessments: not by a dependent. */
  | 'manage-not-dependent';

const active = (member: DirectoryMember | undefined): member is DirectoryMember => member?.status === 'active';

/** The member that represents the user in the family; 403 when the account does not belong to it (anymore). */
export const actingMember = (directory: FamilyDirectory | undefined, userId: string): DirectoryMember => {
  const member = directory?.members.find((m) => m.userId === userId && active(m));
  if (!member) throw new ForbiddenError('O usuário não pertence a esta família.', 'not-a-family-member');
  if (member.access?.blocked || directory?.access?.blocked) throw new ForbiddenError('A conta está bloqueada.', 'account-blocked');
  return member;
};

/** For an operator, who belongs to no family: only that there is one. */
export function assertFamilyExists(directory: FamilyDirectory | undefined): asserts directory {
  if (!directory) throw new NotFoundError('Família não encontrada.', 'family-not-found');
}

export const familyMember = (directory: FamilyDirectory, memberId: string): DirectoryMember => {
  const member = directory.members.find((m) => m.memberId === memberId && m.status !== 'removed');
  if (!member) throw new NotFoundError('Membro não encontrado nesta família.', 'member-not-found');
  return member;
};

/** Every active adult of the family, admin or not, is guardian of every dependent (RN-IDF-MEMBRO-004, DIV-015). */
export const isGuardian = (actor: DirectoryMember, target: DirectoryMember): boolean =>
  target.kind === 'dependent' && actor.kind === 'adult' && actor.status === 'active';

/** Checks the access and returns the target member. */
export const assertAccess = (
  directory: FamilyDirectory,
  actor: DirectoryMember,
  targetMemberId: string,
  access: Access = 'manage',
): DirectoryMember => {
  const target = familyMember(directory, targetMemberId);
  if (actor.kind === 'dependent') {
    // Dependent with a linked account: only his own data (PQ-026), with the exceptions of each rule.
    if (target.memberId !== actor.memberId) {
      throw new ForbiddenError('O dependente só acessa os próprios dados.', 'dependent-own-data-only');
    }
    if (access === 'manage-not-dependent') {
      throw new ForbiddenError('O responsável faz esta alteração.', 'dependent-not-allowed');
    }
    return target;
  }
  if (target.kind === 'adult') return target; // Adults see and edit each other's data, no delegation (PQ-028, PQ-144).
  if (!isGuardian(actor, target)) {
    throw new ForbiddenError('Só o responsável pelo dependente acessa os dados dele.', 'guardian-required');
  }
  return target;
};
