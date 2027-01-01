import { ConflictError, DomainError, ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import type { Draft } from './draft.ts';
import {
  INVITE_VALIDITY_DAYS,
  activeAdults,
  admins,
  isActiveAdult,
  isAdmin,
  isInviteValid,
  latestInviteOf,
  normalizeName,
  type Family,
  type Invite,
  type InviteType,
  type Member,
  type MemberKind,
  type MemberRole,
  type UserAccount,
} from './model.ts';
import { endMcpAccess } from './mcp-access.ts';
import { fromAppWithout, mergePreferences, preferencesView, type PreferencesUpdate, type Timed } from './preferences.ts';

// Business rules of 01-identidade-e-familia. Each function applies one command to a Draft and returns the
// command result; the permission matrix (RN-IDF-MEMBRO-012) is checked here, against the current state,
// never against the token claims (RN-IDF-MEMBRO-013: the service is the final authority).

/** Reauthentication window of destructive account actions (05-seguranca-e-autenticacao: "reautenticação"). */
export const REAUTHENTICATION_WINDOW_SECONDS = 5 * 60;

// ---------------------------------------------------------------- authorization

export interface Acting {
  readonly user: UserAccount;
  readonly family: Family;
  readonly member: Member;
}

/** The actor and its active member in `familyId`; a stale or forged family id is refused (403). */
export const actingIn = (d: Draft, userId: string, familyId: string): Acting => {
  const user = d.requireUser(userId);
  const family = d.family;
  const member = family?.members.find((m) => m.memberId === user.memberId && m.status === 'active');
  if (!family || user.familyId !== familyId || family.familyId !== familyId || !member) {
    throw new ForbiddenError('The user does not belong to this family.', 'not-a-family-member');
  }
  return { user, family, member };
};

const requireAdmin = (acting: Acting): void => {
  if (!isAdmin(acting.member)) throw new ForbiddenError('Operation restricted to family admins.', 'admin-required');
};

/** Every active adult (admin or member) is guardian of every dependent (RN-IDF-MEMBRO-004, revised by DIV-015). */
export const isGuardianOf = (actor: Member, target: Member): boolean => isActiveAdult(actor) && target.kind === 'dependent';

const requireActiveAdult = (acting: Acting): void => {
  if (!isActiveAdult(acting.member)) throw new ForbiddenError('Operation restricted to the adults of the family.', 'adult-required');
};

const requireGuardian = (acting: Acting, target: Member): void => {
  if (target.kind !== 'dependent') throw new DomainError('not-a-dependent', 'The member is not a dependent.');
  if (!isGuardianOf(acting.member, target)) {
    throw new ForbiddenError("Only the dependent's guardian can do this.", 'guardian-required');
  }
};

export const memberOf = (family: Family, memberId: string): Member => {
  const member = family.members.find((m) => m.memberId === memberId);
  if (!member) throw new NotFoundError('Member not found.', 'member-not-found');
  return member;
};

export const inviteOf = (family: Family, inviteId: string): Invite => {
  const invite = family.invites.find((i) => i.inviteId === inviteId);
  if (!invite) throw new NotFoundError('Invite not found.', 'invite-not-found');
  return invite;
};

const expiresAt = (d: Draft): string =>
  new Date(d.ctx.now.getTime() + INVITE_VALIDITY_DAYS * 24 * 60 * 60 * 1000).toISOString();

// ---------------------------------------------------------------- account

export interface AccountProfile {
  readonly userId: string;
  readonly email: string;
  readonly name: string;
  readonly pictureUrl?: string | undefined;
}

export interface RegisterResult {
  readonly userId: string;
  readonly created: boolean;
  readonly termsAcceptedVersion: string;
}

/**
 * CMD-RegisterUserAccount (RF-IDF-AUTH-003/-004/-011): the account is created on the first login with the
 * Google name, e-mail and picture, after the terms are accepted; no family is created (RN-IDF-AUTH-004).
 * A second call is a no-op that returns the same account, unless the account accepted an older version: then the
 * version in force is recorded (C03).
 */
export const registerUserAccount = (
  d: Draft,
  profile: AccountProfile,
  termsVersion: string,
  currentTermsVersion: string,
): RegisterResult => {
  const existing = d.user(profile.userId);
  // A newer version of the terms asks for a new acceptance (RN-IDF-AUTH-011, RF-IDF-AUTH-011 C03): the existing
  // account records the version in force and its date; an outdated version is refused and nothing changes.
  if (existing) {
    if (existing.termsAcceptedVersion === currentTermsVersion) {
      return { userId: existing.userId, created: false, termsAcceptedVersion: existing.termsAcceptedVersion };
    }
    if (termsVersion !== currentTermsVersion) {
      throw new DomainError('terms-version-outdated', 'Accept the current version of the Terms of Use and the Privacy Policy.');
    }
    d.putUser({ ...existing, termsAcceptedVersion: termsVersion, termsAcceptedAt: d.now });
    // EVT-UserTermsAccepted: the service projection re-reads the account, so GetMyContext answers the new version.
    d.emitUser('UserTermsAccepted', { userId: existing.userId, termsVersion }, existing.userId);
    return { userId: existing.userId, created: false, termsAcceptedVersion: termsVersion };
  }
  if (termsVersion !== currentTermsVersion) {
    throw new DomainError('terms-version-outdated', 'Accept the current version of the Terms of Use and the Privacy Policy.');
  }
  const fallback = profile.email.split('@')[0] ?? 'Usuário';
  const name = (profile.name.trim() || fallback).slice(0, 60).trim();
  d.putUser({
    userId: profile.userId,
    email: profile.email,
    displayName: normalizeName(name || fallback),
    ...(profile.pictureUrl ? { pictureUrl: profile.pictureUrl } : {}),
    termsAcceptedVersion: termsVersion,
    termsAcceptedAt: d.now,
    createdAt: d.now,
    version: 0,
  });
  d.emitUser('UserAccountRegistered', { userId: profile.userId }, profile.userId);
  return { userId: profile.userId, created: true, termsAcceptedVersion: termsVersion };
};

/** Deletes the family the draft holds: every linked account loses it (RN-IDF-FAMILIA-009). */
const deleteFamily = (d: Draft, family: Family): void => {
  for (const member of family.members) {
    endMcpAccess(d, member.userId, 'member-removed');
    d.detachUser(member.userId);
  }
  d.setFamily(null);
  d.emitFamily('FamilyDeleted', { familyId: family.familyId });
};

/** The actor leaves; deletes the family when the rule says so. Shared by LeaveFamily and DeleteUserAccount. */
const leave = (d: Draft, acting: Acting, deleteFamilyWhenSoleAdmin: boolean, cause: 'member-left' | 'account-deleted'): { familyDeleted: boolean } => {
  const { family, member } = acting;
  endMcpAccess(d, acting.user.userId, cause);
  const otherAdults = activeAdults(family).filter((m) => m.memberId !== member.memberId);
  const soleAdmin = isAdmin(member) && admins(family).length === 1;
  d.emitFamily('MemberLeft', { memberId: member.memberId, kind: member.kind });
  if (otherAdults.length === 0 || (soleAdmin && deleteFamilyWhenSoleAdmin)) {
    deleteFamily(d, family);
    return { familyDeleted: true };
  }
  d.removeMember(member.memberId);
  d.detachUser(acting.user.userId);
  return { familyDeleted: false };
};

/**
 * CMD-DeleteUserAccount (RF-IDF-AUTH-010, PQ-030): needs a recent reauthentication; a dependent with a linked
 * account cannot delete it; the sole admin or the sole active adult deletes the family (PQ-204).
 */
export const deleteUserAccount = (d: Draft, userId: string, authTime: number | undefined): { familyDeleted: boolean } => {
  const user = d.requireUser(userId);
  const nowSeconds = Math.floor(d.ctx.now.getTime() / 1000);
  if (authTime === undefined || nowSeconds - authTime > REAUTHENTICATION_WINDOW_SECONDS) {
    throw new ForbiddenError('Sign in again to delete the account.', 'reauthentication-required');
  }
  return eraseAccount(d, user);
};

/** The rule itself, whoever asks for it: the person in the app or an operator on their behalf (RF-BKO-ACAO-008). */
export const eraseAccount = (d: Draft, user: UserAccount): { familyDeleted: boolean } => {
  const { userId } = user;
  let familyDeleted = false;
  if (user.familyId) {
    const acting = actingIn(d, userId, user.familyId);
    if (acting.member.kind === 'dependent') {
      throw new ForbiddenError('A dependent profile cannot delete its own account.', 'dependent-cannot-delete-account');
    }
    familyDeleted = leave(d, acting, true, 'account-deleted').familyDeleted;
  }
  d.deleteUser(userId);
  d.emitUser('UserAccountDeleted', { userId }, userId);
  return { familyDeleted };
};

// ---------------------------------------------------------------- family

export interface FamilyResult {
  readonly familyId: string;
  readonly memberId: string;
}

/** CMD-CreateFamily (RF-IDF-FAMILIA-001): only for an account without a family (PQ-022, RN-IDF-FAMILIA-003). */
export const createFamily = (d: Draft, userId: string, rawName: string): FamilyResult => {
  const user = d.requireUser(userId);
  if (user.familyId) throw new ConflictError('The account already belongs to a family.', 'already-in-family');
  const name = normalizeName(rawName);
  const familyId = d.ctx.newId();
  const memberId = d.ctx.newId();
  d.setFamily({
    familyId,
    name,
    createdBy: userId,
    createdAt: d.now,
    version: 0,
    members: [
      {
        memberId,
        displayName: user.displayName,
        kind: 'adult',
        role: 'admin',
        status: 'active',
        accountLink: 'linked',
        userId,
        createdAt: d.now,
        joinedAt: d.now,
      },
    ],
    invites: [],
  });
  d.attachUser(userId, familyId, memberId);
  d.emitFamily('FamilyCreated', { familyId, name, createdBy: userId });
  d.emitFamily('MemberJoined', { memberId, kind: 'adult', role: 'admin', userId });
  return { familyId, memberId };
};

/** CMD-RenameFamily (RF-IDF-FAMILIA-003, PQ-032): admins only. */
export const renameFamily = (d: Draft, userId: string, familyId: string, rawName: string): { name: string } => {
  const acting = actingIn(d, userId, familyId);
  requireAdmin(acting);
  const name = normalizeName(rawName);
  if (name !== acting.family.name) {
    d.updateFamily((family) => ({ ...family, name }));
    d.emitFamily('FamilyRenamed', { familyId, name });
  }
  return { name };
};

/** CMD-ChangeMemberRole (RF-IDF-FAMILIA-004/-005): active adults only; never leaves the family without an admin. */
export const changeMemberRole = (
  d: Draft,
  userId: string,
  familyId: string,
  memberId: string,
  role: MemberRole,
): { role: MemberRole } => {
  const acting = actingIn(d, userId, familyId);
  requireAdmin(acting);
  return setRole(d, acting.family, memberId, role);
};

/** The rule itself, whoever the author is: an admin of the family or an operator (RN-BKO-ACAO-004). */
export const setRole = (d: Draft, family: Family, memberId: string, role: MemberRole): { role: MemberRole } => {
  const target = memberOf(family, memberId);
  if (!isActiveAdult(target)) {
    throw new DomainError('invalid-role-target', 'Only an active adult with a Google account can have the role changed.');
  }
  if (target.role === role) return { role };
  if (role === 'member' && admins(family).length === 1) {
    throw new ConflictError('The family needs at least one admin.', 'last-admin');
  }
  d.updateMember(memberId, (member) => ({ ...member, role }));
  d.emitFamily('MemberRoleChanged', { memberId, role });
  return { role };
};

const revokeInviteIn = (d: Draft, invite: Invite): void => {
  if (invite.type === 'join') {
    d.removeMember(invite.targetMemberId);
  } else {
    d.updateMember(invite.targetMemberId, (member) =>
      member.accountLink === 'pending' ? { ...member, accountLink: 'none' } : member,
    );
  }
  d.updateFamily((family) => ({
    ...family,
    invites: family.invites.map((i) => (i.inviteId === invite.inviteId ? { ...i, status: 'revoked' } : i)),
  }));
  d.emitFamily('InviteRevoked', { inviteId: invite.inviteId, type: invite.type, targetMemberId: invite.targetMemberId });
};

/**
 * CMD-RemoveMember (RF-IDF-FAMILIA-006/-007): admins remove adults, any guardian (active adult) removes a dependent; nobody removes himself;
 * removing a pending member is cancelling the invite (RN-IDF-FAMILIA-006).
 */
export const removeMember = (d: Draft, userId: string, familyId: string, memberId: string): { kind: MemberKind } => {
  const acting = actingIn(d, userId, familyId);
  const target = memberOf(acting.family, memberId);
  if (target.memberId === acting.member.memberId) {
    throw new DomainError('cannot-remove-self', 'To leave, use "Leave family".');
  }
  if (target.kind === 'dependent') requireGuardian(acting, target);
  else requireAdmin(acting);
  return takeOut(d, acting.family, memberId);
};

/** The rule itself, whoever the author is: someone of the family or an operator (RN-BKO-ACAO-004). */
export const takeOut = (d: Draft, before: Family, memberId: string): { kind: MemberKind } => {
  const target = memberOf(before, memberId);
  if (target.status === 'pending') {
    const invite = latestInviteOf(before, memberId);
    if (invite && (invite.status === 'open' || invite.status === 'expired')) {
      revokeInviteIn(d, invite);
    } else {
      d.removeMember(memberId);
      d.emitFamily('MemberRemoved', { memberId, kind: target.kind });
    }
    return { kind: target.kind };
  }
  if (isAdmin(target) && admins(before).length === 1) {
    throw new ConflictError('The family needs at least one admin.', 'last-admin');
  }
  d.updateFamily((family) => ({
    ...family,
    members: family.members.filter((m) => m.memberId !== memberId),
    invites: family.invites.map((i) =>
      i.targetMemberId === memberId && i.status === 'open' ? { ...i, status: 'revoked' } : i,
    ),
  }));
  endMcpAccess(d, target.userId, 'member-removed');
  d.detachUser(target.userId, before.name);
  d.emitFamily('MemberRemoved', { memberId, kind: target.kind });
  return { kind: target.kind };
};

/**
 * CMD-LeaveFamily (RF-IDF-FAMILIA-008, RN-IDF-FAMILIA-009): a dependent does not leave; the last admin with other
 * active adults must promote someone first; the only active adult deletes the family.
 */
export const leaveFamily = (d: Draft, userId: string, familyId: string): { familyDeleted: boolean } => {
  const acting = actingIn(d, userId, familyId);
  if (acting.member.kind === 'dependent') {
    throw new ForbiddenError('A dependent does not leave the family on their own.', 'dependent-cannot-leave');
  }
  const otherAdults = activeAdults(acting.family).filter((m) => m.memberId !== acting.member.memberId);
  if (otherAdults.length > 0 && isAdmin(acting.member) && admins(acting.family).length === 1) {
    throw new ConflictError('Make another adult an admin before leaving.', 'last-admin-must-promote');
  }
  return leave(d, acting, false, 'member-left');
};

// ---------------------------------------------------------------- members

/** CMD-AddDependent (RF-IDF-MEMBRO-001): any active adult (RN-IDF-MEMBRO-003); created active, without invite and without account. */
export const addDependent = (d: Draft, userId: string, familyId: string, rawName: string): { memberId: string } => {
  const acting = actingIn(d, userId, familyId);
  requireActiveAdult(acting);
  const displayName = normalizeName(rawName);
  const memberId = d.ctx.newId();
  d.updateFamily((family) => ({
    ...family,
    members: [
      ...family.members,
      { memberId, displayName, kind: 'dependent', role: null, status: 'active', accountLink: 'none', createdAt: d.now, joinedAt: d.now },
    ],
  }));
  d.emitFamily('DependentAdded', { memberId, guardianMemberIds: activeAdults(acting.family).map((m) => m.memberId) });
  d.emitFamily('MemberJoined', { memberId, kind: 'dependent' });
  return { memberId };
};

/**
 * CMD-UpdateMemberProfile (RF-IDF-MEMBRO-009, RN-IDF-MEMBRO-010): an active adult edits only their own name; the
 * guardian edits the dependent's; an admin corrects a pending member's name before acceptance (which is also the
 * name the invite shows).
 */
export const updateMemberProfile = (
  d: Draft,
  userId: string,
  familyId: string,
  memberId: string,
  rawName: string,
): { displayName: string } => {
  const acting = actingIn(d, userId, familyId);
  const target = memberOf(acting.family, memberId);
  const self = target.memberId === acting.member.memberId && isActiveAdult(acting.member);
  const guardian = isGuardianOf(acting.member, target);
  const pendingByAdmin = target.status === 'pending' && isAdmin(acting.member);
  if (!self && !guardian && !pendingByAdmin) {
    throw new ForbiddenError("Not allowed to change this member's name.", 'profile-edit-not-allowed');
  }
  const displayName = normalizeName(rawName);
  if (displayName === target.displayName) return { displayName };
  d.updateFamily((family) => ({
    ...family,
    members: family.members.map((m) => (m.memberId === memberId ? { ...m, displayName } : m)),
    invites:
      target.status === 'pending'
        ? family.invites.map((i) => (i.targetMemberId === memberId && i.status === 'open' ? { ...i, invitedName: displayName } : i))
        : family.invites,
  }));
  d.emitFamily('MemberProfileUpdated', { memberId, changedFields: ['displayName'] });
  return { displayName };
};

/** CMD-UnlinkAccountFromMember (RF-IDF-MEMBRO-006, PQ-027): the profile stays; the account loses the family. */
export const unlinkAccount = (d: Draft, userId: string, familyId: string, memberId: string): void => {
  const acting = actingIn(d, userId, familyId);
  const target = memberOf(acting.family, memberId);
  requireGuardian(acting, target);
  if (target.accountLink !== 'linked' || !target.userId) {
    throw new DomainError('account-not-linked', 'The profile has no linked Google account.');
  }
  d.detachUser(target.userId);
  d.updateMember(memberId, ({ userId: _userId, ...member }) => ({ ...member, accountLink: 'none' }));
  d.emitFamily('AccountUnlinkedFromMember', { memberId });
};

/** CMD-ConvertDependentToAdult (RF-IDF-MEMBRO-007, RN-IDF-MEMBRO-009): guardian, linked account, irreversible. */
export const convertDependentToAdult = (d: Draft, userId: string, familyId: string, memberId: string): void => {
  const acting = actingIn(d, userId, familyId);
  const target = memberOf(acting.family, memberId);
  requireGuardian(acting, target);
  if (target.accountLink !== 'linked' || !target.userId) {
    throw new DomainError('account-link-required', 'Link a Google account to the profile before converting.');
  }
  const linkedUserId = target.userId;
  d.updateMember(memberId, (member) => ({ ...member, kind: 'adult', role: 'member', status: 'active' }));
  d.emitFamily('DependentConvertedToAdult', { memberId, userId: linkedUserId });
};

// ---------------------------------------------------------------- invites

export interface InviteResult {
  readonly inviteId: string;
  readonly memberId: string;
  readonly type: InviteType;
  readonly expiresAt: string;
}

const addInvite = (d: Draft, invite: Invite): void => {
  d.updateFamily((family) => ({ ...family, invites: [...family.invites, invite] }));
  d.emitFamily('InviteCreated', {
    inviteId: invite.inviteId,
    type: invite.type,
    targetMemberId: invite.targetMemberId,
    invitedName: invite.invitedName,
    expiresAt: invite.expiresAt,
    ...(invite.replacesInviteId ? { replacesInviteId: invite.replacesInviteId } : {}),
  });
};

/** What the command side keeps of a new token: its hash (lookups) and its ciphertext (sharing again, ADR-0041). */
export interface InviteSecret {
  readonly tokenHash: string;
  readonly tokenCiphertext: string;
}

const newInvite = (
  d: Draft,
  acting: Acting,
  type: InviteType,
  target: Member,
  secret: InviteSecret,
  replacesInviteId?: string,
): Invite => ({
  inviteId: d.ctx.newId(),
  type,
  targetMemberId: target.memberId,
  invitedName: target.displayName,
  tokenHash: secret.tokenHash,
  tokenCiphertext: secret.tokenCiphertext,
  createdByMemberId: acting.member.memberId,
  createdAt: d.now,
  expiresAt: expiresAt(d),
  status: 'open',
  ...(replacesInviteId ? { replacesInviteId } : {}),
});

/**
 * CMD-CreateInvite (RF-IDF-CONVITE-002/-003): admins only; the invite and the pending member (role Member, the
 * typed name) are created before the share sheet opens (RN-IDF-CONVITE-004). Valid for 7 days, single use.
 */
export const createInvite = (d: Draft, userId: string, familyId: string, rawName: string, secret: InviteSecret): InviteResult => {
  const acting = actingIn(d, userId, familyId);
  requireAdmin(acting);
  const target: Member = {
    memberId: d.ctx.newId(),
    displayName: normalizeName(rawName),
    kind: 'adult',
    role: 'member',
    status: 'pending',
    accountLink: 'none',
    createdAt: d.now,
  };
  d.updateFamily((family) => ({ ...family, members: [...family.members, target] }));
  const invite = newInvite(d, acting, 'join', target, secret);
  addInvite(d, invite);
  return { inviteId: invite.inviteId, memberId: target.memberId, type: 'join', expiresAt: invite.expiresAt };
};

/**
 * CMD-RenewInvite (RF-IDF-CONVITE-008): a new link for a pending member whose invite expired; the old one stays
 * unavailable and `expired`, which is a final state (RN-IDF-CONVITE-012). The new one records which invite it replaces.
 */
export const renewInvite = (d: Draft, userId: string, familyId: string, memberId: string, secret: InviteSecret): InviteResult => {
  const acting = actingIn(d, userId, familyId);
  requireAdmin(acting);
  const target = memberOf(acting.family, memberId);
  if (target.status !== 'pending') throw new DomainError('not-a-pending-member', 'The member is not pending.');
  const previous = latestInviteOf(acting.family, memberId);
  if (previous && isInviteValid(previous, d.ctx.now)) {
    throw new ConflictError('The current invite is still valid; share the same link.', 'invite-still-valid');
  }
  // Past its validity but not swept yet: it expires here, as the sweep would do.
  if (previous) expireInvite(d, previous.inviteId);
  const invite = newInvite(d, acting, 'join', target, secret, previous?.inviteId);
  addInvite(d, invite);
  return { inviteId: invite.inviteId, memberId, type: 'join', expiresAt: invite.expiresAt };
};

/**
 * CMD-CreateAccountLinkInvite (RF-IDF-CONVITE-014, RF-IDF-MEMBRO-004): the guardian invites a Google account to a
 * dependent without one; a new link invite replaces a valid one (RN-IDF-CONVITE-009). One past its validity expires
 * instead, swept or not: `expired` is final.
 */
export const createAccountLinkInvite = (
  d: Draft,
  userId: string,
  familyId: string,
  memberId: string,
  secret: InviteSecret,
): InviteResult => {
  const acting = actingIn(d, userId, familyId);
  const target = memberOf(acting.family, memberId);
  requireGuardian(acting, target);
  if (target.accountLink === 'linked') throw new ConflictError('The profile already has a linked account.', 'account-already-linked');
  const previous = acting.family.invites.find((i) => i.targetMemberId === memberId && i.status === 'open');
  if (previous) expireInvite(d, previous.inviteId);
  d.updateFamily((family) => ({
    ...family,
    members: family.members.map((m) => (m.memberId === memberId ? { ...m, accountLink: 'pending' } : m)),
    invites: family.invites.map((i) => (i.inviteId === previous?.inviteId && i.status === 'open' ? { ...i, status: 'replaced' } : i)),
  }));
  const invite = newInvite(d, acting, 'link', target, secret, previous?.inviteId);
  addInvite(d, invite);
  return { inviteId: invite.inviteId, memberId, type: 'link', expiresAt: invite.expiresAt };
};

const unavailable = () => new DomainError('invite-unavailable', 'Invite unavailable.');

export interface AcceptResult {
  readonly familyId: string;
  readonly memberId: string;
  readonly kind: MemberKind;
}

/**
 * CMD-AcceptInvite (RF-IDF-CONVITE-010/-012/-013/-014): atomic and idempotent per (invite, account). The account
 * joins as active Member with the invited name, or is linked to the dependent's profile. An account that already
 * belongs to this family does not consume the invite; one in another family gets `already-in-family`.
 */
export const acceptInvite = (d: Draft, userId: string, inviteId: string | undefined): AcceptResult => {
  const user = d.requireUser(userId);
  const family = d.family;
  const invite = family?.invites.find((i) => i.inviteId === inviteId);
  if (!family || !invite || family.block) throw unavailable();
  const target = family.members.find((m) => m.memberId === invite.targetMemberId);

  if (invite.status === 'accepted') {
    if (invite.acceptedByUserId === userId && target) {
      return { familyId: family.familyId, memberId: target.memberId, kind: target.kind };
    }
    throw new ConflictError('This invite has already been used.', 'invite-already-used');
  }
  if (user.familyId === family.familyId) {
    throw new ConflictError('You are already part of this family.', 'already-member-of-this-family');
  }
  if (!isInviteValid(invite, d.ctx.now) || !target) throw unavailable();
  if (user.familyId) throw new ConflictError('The account already belongs to another family.', 'already-in-family');

  const accepted = (i: Invite): Invite =>
    i.inviteId === invite.inviteId ? { ...i, status: 'accepted', acceptedByUserId: userId } : i;

  if (invite.type === 'join') {
    if (target.status !== 'pending') throw unavailable();
    d.updateFamily((f) => ({
      ...f,
      members: f.members.map((m) =>
        m.memberId === target.memberId
          ? { ...m, status: 'active', role: 'member', accountLink: 'linked', userId, joinedAt: d.now }
          : m,
      ),
      invites: f.invites.map(accepted),
    }));
    d.attachUser(userId, family.familyId, target.memberId);
    d.emitFamily('InviteAccepted', { inviteId: invite.inviteId, acceptedByUserId: userId });
    d.emitFamily('MemberJoined', { memberId: target.memberId, kind: 'adult', role: 'member', userId });
    return { familyId: family.familyId, memberId: target.memberId, kind: 'adult' };
  }

  if (target.kind !== 'dependent' || target.accountLink !== 'pending') throw unavailable();
  d.updateFamily((f) => ({
    ...f,
    members: f.members.map((m) => (m.memberId === target.memberId ? { ...m, accountLink: 'linked', userId } : m)),
    invites: f.invites.map(accepted),
  }));
  d.attachUser(userId, family.familyId, target.memberId);
  d.emitFamily('InviteAccepted', { inviteId: invite.inviteId, acceptedByUserId: userId });
  d.emitFamily('AccountLinkedToMember', { memberId: target.memberId, userId });
  return { familyId: family.familyId, memberId: target.memberId, kind: 'dependent' };
};

/**
 * CMD-AcceptInvite with `leaveCurrentFamily` (RF-IDF-CONVITE-013, RN-IDF-FAMILIA-009, cr01 IDF-006): the draft starts on
 * the family the account leaves, under the rules of LeaveFamily, and moves on to the invite's family. One transaction:
 * if the invite was cancelled, used or expired, the account stays where it was and no family is deleted.
 */
export const switchFamilyAndAcceptInvite = (
  d: Draft,
  userId: string,
  leavingFamilyId: string,
  inviteFamily: Family | undefined,
  inviteId: string | undefined,
): AcceptResult => {
  const invite = inviteFamily?.invites.find((i) => i.inviteId === inviteId);
  // Fail before touching the current family: same answers as AcceptInvite (RN-IDF-CONVITE-014).
  if (!inviteFamily || !invite) throw unavailable();
  if (invite.status === 'accepted' && invite.acceptedByUserId !== userId) {
    throw new ConflictError('This invite has already been used.', 'invite-already-used');
  }
  if (invite.status !== 'accepted' && !isInviteValid(invite, d.ctx.now)) throw unavailable();
  leaveFamily(d, userId, leavingFamilyId);
  d.moveTo(inviteFamily);
  return acceptInvite(d, userId, inviteId);
};

/**
 * CMD-RevokeInvite (RF-IDF-CONVITE-007, RN-IDF-CONVITE-011): admin (join) or guardian (link). Only the latest invite of
 * the member: cancelling an expired one that already has a successor would remove who holds the valid link.
 */
export const revokeInvite = (d: Draft, userId: string, familyId: string, inviteId: string): void => {
  const acting = actingIn(d, userId, familyId);
  const invite = inviteOf(acting.family, inviteId);
  if (invite.type === 'join') requireAdmin(acting);
  else requireGuardian(acting, memberOf(acting.family, invite.targetMemberId));
  cancelInvite(d, acting.family, invite);
};

/** The rule itself, whoever the author is: someone of the family or an operator (RN-BKO-ACAO-004). */
export const cancelInvite = (d: Draft, family: Family, invite: Invite): void => {
  const superseded = latestInviteOf(family, invite.targetMemberId)?.inviteId !== invite.inviteId;
  if (superseded || (invite.status !== 'open' && invite.status !== 'expired')) {
    throw new ConflictError('This invite can no longer be cancelled.', 'invite-not-revocable');
  }
  revokeInviteIn(d, invite);
};

/**
 * CMD-ExpireInvite (RF-IDF-CONVITE-005): run by the scheduler (`system`). Idempotent: an invite that is not open
 * or not yet past its validity is left as is. The member stays pending with "Convite expirado" (RN-IDF-CONVITE-012).
 */
export const expireInvite = (d: Draft, inviteId: string): { expired: boolean } => {
  const invite = d.family?.invites.find((i) => i.inviteId === inviteId);
  if (!invite) throw new NotFoundError('Invite not found.', 'invite-not-found');
  if (invite.status !== 'open' || isInviteValid(invite, d.ctx.now)) return { expired: false };
  d.updateFamily((family) => ({
    ...family,
    invites: family.invites.map((i) => (i.inviteId === inviteId ? { ...i, status: 'expired' } : i)),
  }));
  if (invite.type === 'link') {
    d.updateMember(invite.targetMemberId, (member) =>
      member.accountLink === 'pending' ? { ...member, accountLink: 'none' } : member,
    );
  }
  d.emitFamily('InviteExpired', { inviteId, type: invite.type, targetMemberId: invite.targetMemberId });
  return { expired: true };
};

// ---------------------------------------------------------------- preferences (ADR-0070)

/** A device clock ahead of the server by more than this is treated as "now", so a wrong clock cannot lock a field. */
export const PREFERENCE_CLOCK_SKEW_MS = 5 * 60 * 1000;

const clampTime = (iso: string, now: Date): string =>
  Date.parse(iso) > now.getTime() + PREFERENCE_CLOCK_SKEW_MS ? now.toISOString() : iso;

const clamped = (update: PreferencesUpdate, now: Date): PreferencesUpdate => {
  const timed = <T>(t: Timed<T> | undefined) => (t ? { value: t.value, updatedAt: clampTime(t.updatedAt, now) } : undefined);
  return {
    navigationOrder: timed(update.navigationOrder),
    homeShortcuts: timed(update.homeShortcuts),
    firstStepsDismissed: timed(update.firstStepsDismissed),
    language: timed(update.language),
    units: timed(update.units),
    restSound: timed(update.restSound),
    homeBestStreak: timed(update.homeBestStreak),
    notices: update.notices?.map((n) => ({ ...n, updatedAt: clampTime(n.updatedAt, now) })),
  };
};

/**
 * CMD-UpdateMyPreferences (RF-INI-PASSOS-003, RF-INI-RESUMO-002, RF-INI-ATALHO-002, RF-APP-NAV-010, RF-IDF-MEMBRO-011,
 * RF-IDF-MEMBRO-012, RF-INI-PAINEL-008): only the account owner, on their own account. The latest change wins per field (of
 * two best streaks, the largest); one that loses changes nothing and emits nothing, and the answer carries what is stored
 * so the device can apply it. An app never removes the destinations it does not
 * have, the `missing` ones (DEC-1268).
 */
export const updateMyPreferences = (d: Draft, userId: string, update: PreferencesUpdate, missing: ReadonlyArray<string>) => {
  const user = d.requireUser(userId);
  const { preferences, changed } = mergePreferences(user.preferences, fromAppWithout(missing, user.preferences, clamped(update, d.ctx.now)));
  if (changed.length > 0) {
    d.putUser({ ...user, preferences });
    d.emitUser('UserPreferencesUpdated', { userId, changedFields: changed }, userId);
  }
  return { preferences: preferencesView(preferences), changedFields: changed };
};
