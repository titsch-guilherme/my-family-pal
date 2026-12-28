import { ConflictError, NotFoundError } from '@mfp/service-kit/errors';
import type { Draft } from './draft.ts';
import type { AccountInFamily } from './events.ts';
import { endMcpAccess } from './mcp-access.ts';
import { activeAdults, admins, isAdmin, type Block, type DataExport, type Family, type Member, type MemberRole, type UserAccount } from './model.ts';
import { cancelInvite, eraseAccount, inviteOf, memberOf, setRole, takeOut } from './rules.ts';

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

/** The other services authorize by family and member, so the event says where the account is. */
const whereabouts = ({ userId, familyId, memberId }: UserAccount): AccountInFamily => ({
  userId,
  ...(familyId && memberId ? { familyId, memberId } : {}),
});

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
  endMcpAccess(d, userId, 'user-blocked');
  d.putUser({ ...accountOf(d, userId), block: { since: d.now, ...author }, sessionsEndedAt: d.now });
  d.emitUser('UserBlocked', whereabouts(user), userId);
};

export const unblockUser = (d: Draft, userId: string): void => {
  const { block, ...user } = accountOf(d, userId);
  if (!block) throw notBlocked();
  d.putUser(user);
  d.emitUser('UserUnblocked', whereabouts(user), userId);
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

/** RN-BKO-ACAO-004: someone who can still sign in has to be left to administer the family. */
const assertAnotherActiveAdmin = (d: Draft, family: Family, leaving: Member): void => {
  if (!isAdmin(leaving)) return;
  const left = admins(family).filter(({ memberId, userId }) => memberId !== leaving.memberId && userId && !d.user(userId)?.block);
  if (left.length === 0) throw new ConflictError('The family needs at least one active admin.', 'last-admin');
};

export const changeRole = (d: Draft, memberId: string, role: MemberRole): void => {
  const family = familyOf(d);
  const member = memberOf(family, memberId);
  if (member.role === role) throw new ConflictError('The member already has this role.', 'role-unchanged');
  if (role === 'member') assertAnotherActiveAdmin(d, family, member);
  setRole(d, family, memberId, role);
};

export const removeMember = (d: Draft, memberId: string): void => {
  const family = familyOf(d);
  assertAnotherActiveAdmin(d, family, memberOf(family, memberId));
  takeOut(d, family, memberId);
};

/** RF-BKO-ACAO-008: in the app the only admin may end the family; an operator promotes another adult first, when there is one. */
export const deleteAccount = (d: Draft, userId: string): void => {
  const user = accountOf(d, userId);
  const member = d.family?.members.find(({ memberId }) => memberId === user.memberId);
  if (d.family && member && activeAdults(d.family).length > 1) assertAnotherActiveAdmin(d, d.family, member);
  eraseAccount(d, user);
};

const MAX_DATA_EXPORTS = 20;

/** RF-BKO-ACAO-007: every service hears about it and writes its part; the family goes along, since they find the person by it. */
export const requestDataExport = (d: Draft, userId: string, request: Omit<DataExport, 'exportedAt'>, availableDays: number): void => {
  const user = accountOf(d, userId);
  const gone = new Date(d.ctx.now.getTime() - availableDays * 24 * 60 * 60 * 1000).toISOString();
  const kept = (user.dataExports ?? []).filter(({ exportedAt }) => exportedAt > gone);
  d.putUser({ ...user, dataExports: [...kept, { ...request, exportedAt: d.now }].slice(-MAX_DATA_EXPORTS) });
  const data = { exportId: request.exportId, userId };
  if (d.family) d.emitFamily('UserDataExportRequested', data);
  else d.emitUser('UserDataExportRequested', data, userId);
};
