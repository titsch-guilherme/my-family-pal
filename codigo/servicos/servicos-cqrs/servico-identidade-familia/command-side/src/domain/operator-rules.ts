import { ConflictError, NotFoundError } from '@mfp/service-kit/errors';
import type { Draft } from './draft.ts';
import type { Block, Family, MemberRole, UserAccount } from './model.ts';
import { cancelInvite, inviteOf, memberOf, setRole, takeOut } from './rules.ts';

// What an operator of the backoffice does to an account or a family (CAP-BKO-ACAO). Their role was already checked; here
// are the rules, the same of the families where there is one (RN-BKO-ACAO-004).

/** Who blocks and why, for the record. */
export type BlockAuthor = Omit<Block, 'since'>;

const accountOf = (d: Draft, userId: string): UserAccount => {
  const user = d.user(userId);
  if (!user) throw new NotFoundError('Account not found.', 'user-not-found');
  return user;
};

const familyOf = (d: Draft): Family => {
  if (!d.family) throw new NotFoundError('Family not found.', 'family-not-found');
  return d.family;
};

const alreadyBlocked = () => new ConflictError('It is already blocked.', 'already-blocked');
const notBlocked = () => new ConflictError('It is not blocked.', 'not-blocked');

/** Ends the sessions of an account: every sign-in before now is over. */
export const endSessions = (d: Draft, userId: string): void => {
  d.putUser({ ...accountOf(d, userId), sessionsEndedAt: d.now });
  d.emitUser('UserSessionsEnded', { userId }, userId);
};

/** RN-BKO-ACAO-003: besides the block itself and the end of the sessions, no data changes. */
export const blockUser = (d: Draft, userId: string, author: BlockAuthor): void => {
  const user = accountOf(d, userId);
  if (user.block) throw alreadyBlocked();
  d.putUser({ ...user, block: { since: d.now, ...author }, sessionsEndedAt: d.now });
  d.emitUser('UserBlocked', { userId }, userId);
};

export const unblockUser = (d: Draft, userId: string): void => {
  const { block, ...user } = accountOf(d, userId);
  if (!block) throw notBlocked();
  d.putUser(user);
  d.emitUser('UserUnblocked', { userId }, userId);
};

/** The accounts keep their own state: who is blocked individually stays so when the family is unblocked. */
export const blockFamily = (d: Draft, author: BlockAuthor): void => {
  const { familyId, block, members } = familyOf(d);
  if (block) throw alreadyBlocked();
  d.updateFamily((family) => ({ ...family, block: { since: d.now, ...author } }));
  for (const { userId } of members) {
    const user = userId ? d.user(userId) : undefined;
    if (user) d.putUser({ ...user, sessionsEndedAt: d.now });
  }
  d.emitFamily('FamilyBlocked', { familyId });
};

export const unblockFamily = (d: Draft): void => {
  const { block, ...family } = familyOf(d);
  if (!block) throw notBlocked();
  d.setFamily(family);
  d.emitFamily('FamilyUnblocked', { familyId: family.familyId });
};

/** The screen tells an invite accepted in the meantime from any other that can no longer be cancelled. */
export const revokeInvite = (d: Draft, inviteId: string): void => {
  const family = familyOf(d);
  const invite = inviteOf(family, inviteId);
  if (invite.status === 'accepted') throw new ConflictError('This invite has already been accepted.', 'invite-already-used');
  cancelInvite(d, family, invite);
};

export const changeRole = (d: Draft, memberId: string, role: MemberRole): void => {
  const family = familyOf(d);
  if (memberOf(family, memberId).role === role) throw new ConflictError('The member already has this role.', 'role-unchanged');
  setRole(d, family, memberId, role);
};

export const removeMember = (d: Draft, memberId: string): void => {
  takeOut(d, familyOf(d), memberId);
};
