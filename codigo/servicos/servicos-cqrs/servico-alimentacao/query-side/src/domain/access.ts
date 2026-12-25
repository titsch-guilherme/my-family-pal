// Who acts on what (permission table of module 02): the shared catalogs (foods, recipes, menu) are changed by any
// active adult; a member's own data (diary, targets, restrictions, favorites) by the member, by any adult for an
// adult (RN-ALI-DIARIO-008, RN-ALI-MACRO-003, no delegation) and by any adult for a dependent (guardians are all the
// adults, DIV-015). A dependent with a linked account reaches only his own data.

import { ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import type { DirectoryMember, FamilyDirectory } from './members.ts';

const active = (member: DirectoryMember | undefined): member is DirectoryMember => member?.status === 'active';

/** The member that represents the user in the family; 403 when the account does not belong to it (anymore). */
export const actingMember = (directory: FamilyDirectory | undefined, userId: string): DirectoryMember => {
  const member = directory?.members.find((m) => m.userId === userId && active(m));
  if (!member) throw new ForbiddenError('The user does not belong to this family.', 'not-a-family-member');
  if (member.access?.blocked || directory?.access?.blocked) throw new ForbiddenError('The account is blocked.', 'account-blocked');
  return member;
};

/** For an operator, who belongs to no family: only that there is one. */
export function assertFamilyExists(directory: FamilyDirectory | undefined): asserts directory {
  if (!directory) throw new NotFoundError('Family not found.', 'family-not-found');
}

/** An active member of the family; 404 for an unknown or removed member. */
export const familyMember = (directory: FamilyDirectory, memberId: string): DirectoryMember => {
  const member = directory.members.find((m) => m.memberId === memberId);
  if (!active(member)) throw new NotFoundError('Member not found in this family.', 'member-not-found');
  return member;
};

/** Shared catalogs: only an adult changes them (RN-ALI-ALIMENTO-002 and the module's permission table). */
export const assertAdult = (actor: DirectoryMember): void => {
  if (actor.kind !== 'adult') throw new ForbiddenError('Only an adult of the family can do this.', 'adult-required');
};

/** A member's own data: self, any adult, and for a dependent only himself. Returns the target member. */
export const assertMemberAccess = (directory: FamilyDirectory, actor: DirectoryMember, targetMemberId: string): DirectoryMember => {
  const target = familyMember(directory, targetMemberId);
  if (actor.kind === 'dependent' && target.memberId !== actor.memberId) {
    throw new ForbiddenError('A dependent reaches only his own data.', 'dependent-own-data-only');
  }
  return target;
};

interface Directories {
  getDirectory(familyId: string): Promise<{ directory: FamilyDirectory } | undefined>;
}

/** Whether who asks may read what a family shares; throws when not. */
export type ReadPolicy = (directories: Directories, actor: { readonly type: string; readonly userId: string }, familyId: string) => Promise<unknown>;

/** The operators' mirrors: the management API already checked the role and the reason (ADR-0061 item 2). */
export const teamMayRead: ReadPolicy = async (directories, _actor, familyId) => assertFamilyExists((await directories.getDirectory(familyId))?.directory);

/** Whose data a member's query reads; throws when who asks may not read it. */
export type MemberReadPolicy = (directories: Directories, actor: { readonly type: string; readonly userId: string }, familyId: string, memberId: string) => Promise<DirectoryMember>;

/** The same for the operators, who may ask about any active member. Sensitive data also needs a reveal (`domain/reveal.ts`). */
export const teamMayReadMember: MemberReadPolicy = async (directories, _actor, familyId, memberId) => {
  const directory = (await directories.getDirectory(familyId))?.directory;
  assertFamilyExists(directory);
  return familyMember(directory, memberId);
};

/**
 * The member acting on the family, decided on the directory the projector keeps (DEC-070 item 5), not on the token: a
 * removed member or one who became a dependent changes at once (cr01 ALI-011, DEC-338).
 */
export async function memberOf(
  directories: Directories,
  actor: { readonly type: string; readonly userId: string },
  familyId: string,
): Promise<DirectoryMember> {
  if (actor.type !== 'user' && actor.type !== 'assistant') throw new ForbiddenError('Only a family member can do this.', 'user-required');
  return actingMember((await directories.getDirectory(familyId))?.directory, actor.userId);
}

/** Self, any adult, and for a dependent only himself, on the same directory. */
export const memberReads: MemberReadPolicy = async (directories, actor, familyId, memberId) => {
  if (actor.type !== 'user' && actor.type !== 'assistant') throw new ForbiddenError('Only a family member can do this.', 'user-required');
  const stored = await directories.getDirectory(familyId);
  return assertMemberAccess(stored?.directory as FamilyDirectory, actingMember(stored?.directory, actor.userId), memberId);
};
