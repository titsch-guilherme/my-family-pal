// In-memory FamilyGateway (local dev with `dev.fakeAdapters`, standalone remote and tests). Synthetic names,
// never real data. It mimics the service closely enough for the screens (main rules and error codes of
// servico-identidade-familia); the service itself is the authority and has its own tests.

import { HttpError } from '@mfp/web-networking';
import type { FamilyGateway } from '../../domain/family-gateway.ts';
import {
  firstName,
  normalizeName,
  type InviteLink,
  type InviteType,
  type MemberItem,
  type MemberKind,
  type MemberRole,
  type MemberStatus,
  type MyContext,
  type PendingInvite,
} from '../../domain/family.ts';
import type { TrainingDefaults } from '../../domain/training-defaults.ts';

interface FakeMember {
  memberId: string;
  displayName: string;
  kind: MemberKind;
  role: MemberRole | null;
  status: MemberStatus;
  userId?: string | undefined;
  joinedAt: string;
}

interface FakeInvite {
  inviteId: string;
  type: InviteType;
  targetMemberId: string;
  token: string;
  status: 'open' | 'accepted' | 'revoked' | 'replaced';
  expiresAt: string;
  createdBy: string;
}

interface FakeUser {
  userId: string;
  name: string;
  email: string;
  familyId?: string | undefined;
  removedFromFamilyName?: string | undefined;
}

interface FakeFamily {
  familyId: string;
  name: string;
  members: FakeMember[];
  invites: FakeInvite[];
}

export interface FakeState {
  readonly users: Map<string, FakeUser>;
  readonly families: Map<string, FakeFamily>;
  /** Health service: by member; who has none gets the app's own (RF-SAU-TREINO-019 C03). */
  readonly trainingDefaults: Map<string, TrainingDefaults>;
  /** The signed-in account. */
  /** What the service says is in force to who has no account yet, and the only version it registers; absent as an older service. */
  termsWithoutAccount?: string;
  currentUserId: string;
  now: () => Date;
}

const DAY = 86_400_000;

/** Reference date of the canonical sample data (`dados-de-exemplo.json`, `data_de_referencia`), as on Android and iOS. */
export const PROTOTYPE_NOW = Date.parse('2026-12-08T15:00:00Z');

/**
 * Clock of the dev fake (`dev.fakeAdapters`, memory profile only): starts at the prototype date and runs from page
 * load, so dates on screen ("Expirou em 5 de dezembro", "válido até 13 de dezembro") match the prototypes.
 */
export function prototypeClock(start: number = Date.now()): () => Date {
  return () => new Date(PROTOTYPE_NOW + (Date.now() - start));
}
const fail = (status: number, code: string, title = code, currentTermsVersion?: string): never => {
  throw new HttpError({ kind: 'http', status, correlationId: 'fake', problem: { type: 'about:blank', title, status, code, ...(currentTermsVersion ? { currentTermsVersion } : {}) } });
};

let sequence = 0;
const nextId = (prefix: string) => `${prefix}-new-${(++sequence).toString(36)}`;

/**
 * Seed: "Família de Guilherme" with Guilherme (admin, signed in), Marina (member), Pedro (pending, valid
 * invite), Ana (pending, expired invite) and Lia (dependent without account); plus Casey without family.
 */
export function createFakeState(now: () => Date = () => new Date()): FakeState {
  const at = now().getTime();
  const iso = (offsetDays: number) => new Date(at + offsetDays * DAY).toISOString();
  const users = new Map<string, FakeUser>([
    ['u-guilherme', { userId: 'u-guilherme', name: 'Guilherme Silva', email: 'guilherme@example.test', familyId: 'f-1' }],
    ['u-marina', { userId: 'u-marina', name: 'Marina Souza', email: 'marina@example.test', familyId: 'f-1' }],
    ['u-casey', { userId: 'u-casey', name: 'Casey Lima', email: 'casey@example.test' }],
    ['u-pedro', { userId: 'u-pedro', name: 'Pedro Alves', email: 'pedro@example.test' }],
  ]);
  const family: FakeFamily = {
    familyId: 'f-1',
    name: 'Família de Guilherme',
    members: [
      { memberId: 'm-guilherme', displayName: 'Guilherme', kind: 'adult', role: 'admin', status: 'active', userId: 'u-guilherme', joinedAt: iso(-30) },
      { memberId: 'm-marina1', displayName: 'Marina', kind: 'adult', role: 'member', status: 'active', userId: 'u-marina', joinedAt: iso(-20) },
      { memberId: 'm-pedro2', displayName: 'Pedro', kind: 'adult', role: 'member', status: 'pending', joinedAt: iso(-2) },
      { memberId: 'm-ana3', displayName: 'Ana', kind: 'adult', role: 'member', status: 'pending', joinedAt: iso(-10) },
      { memberId: 'm-lia1', displayName: 'Lia', kind: 'dependent', role: null, status: 'active', joinedAt: iso(-25) },
    ],
    invites: [
      { inviteId: 'i-pedro', type: 'join', targetMemberId: 'm-pedro2', token: 'token-pedro-0000000000000', status: 'open', expiresAt: iso(5), createdBy: 'm-guilherme' },
      { inviteId: 'i-ana', type: 'join', targetMemberId: 'm-ana3', token: 'token-ana-00000000000000000', status: 'open', expiresAt: iso(-3), createdBy: 'm-guilherme' },
    ],
  };
  return { users, families: new Map([[family.familyId, family]]), trainingDefaults: new Map(), currentUserId: 'u-guilherme', now };
}

/**
 * Persona of the dev fake: `admin` (the seed above), `nova` (Guilherme signed in, no family yet: CriarFamilia),
 * `dependente` (Lia signed in with her linked dependent account, RF-APP-NAV-008) or `semfalha` (the seed with Ana's
 * invite still valid, so nothing needs attention and no destination carries the badge, DEC-573) or `membro` (Marina, an
 * adult member who is not an admin).
 * To look at the other states of the prototypes: `removida` (Guilherme, removed from Casa Silva), `vinculada` (Lia with
 * a linked account, seen by the admin), `vinculopendente` (Lia with an open link invite) and, in Casa Silva and opening
 * an invite to the family of Guilherme, `outrafamilia` (Pedro, a member there), `unicoadulto` (the only adult there) and
 * `unicoadmin` (the only admin there, with another adult).
 */
export const FAKE_PERSONAS = ['admin', 'nova', 'dependente', 'semfalha', 'membro', 'removida', 'vinculada', 'vinculopendente', 'outrafamilia', 'unicoadulto', 'unicoadmin'] as const;
export type FakePersona = (typeof FAKE_PERSONAS)[number];

export function createFakeStateFor(persona: FakePersona, now: () => Date = () => new Date()): FakeState {
  const state = createFakeState(now);
  if (persona === 'nova' || persona === 'removida') {
    state.families.clear();
    for (const [id, user] of state.users) state.users.set(id, { ...user, familyId: undefined });
  }
  if (persona === 'semfalha') {
    for (const family of state.families.values()) {
      for (const invite of family.invites) invite.expiresAt = new Date(now().getTime() + 5 * DAY).toISOString();
    }
  }
  if (persona === 'membro') state.currentUserId = 'u-marina'; // Marina, adult member who is not an admin (PerfilAdulto `membroVeOutro`)
  if (persona === 'removida') state.users.get('u-guilherme')!.removedFromFamilyName = 'Casa Silva';
  if (persona === 'vinculopendente' || persona === 'outrafamilia') {
    // Shared on December 6, valid until December 13: the dates of the prototype.
    state.families.get('f-1')!.invites.push({ inviteId: 'i-lia', type: 'link', targetMemberId: 'm-lia1', token: 'token-lia-00000000000000000', status: 'open', expiresAt: new Date(now().getTime() + 5 * DAY).toISOString(), createdBy: 'm-guilherme' });
  }
  if (persona === 'outrafamilia' || persona === 'unicoadulto' || persona === 'unicoadmin') {
    const joinedAt = new Date(now().getTime() - 30 * DAY).toISOString();
    const pedro: FakeMember = { memberId: 'm-pedro-silva', displayName: 'Pedro', kind: 'adult', role: persona === 'outrafamilia' ? 'member' : 'admin', status: 'active', userId: 'u-pedro', joinedAt };
    const casey: FakeMember = { memberId: 'm-casey-silva', displayName: 'Casey', kind: 'adult', role: persona === 'outrafamilia' ? 'admin' : 'member', status: 'active', userId: 'u-casey', joinedAt };
    const members = persona === 'unicoadulto' ? [pedro] : [pedro, casey];
    state.families.set('f-silva', { familyId: 'f-silva', name: 'Casa Silva', members, invites: [] });
    for (const { userId } of members) state.users.get(userId!)!.familyId = 'f-silva';
    state.currentUserId = 'u-pedro';
  }
  if (persona === 'dependente' || persona === 'vinculada') {
    state.users.set('u-lia', { userId: 'u-lia', name: 'Lia Silva', email: 'lia@example.test', familyId: 'f-1' });
    const lia = state.families.get('f-1')?.members.find((m) => m.memberId === 'm-lia1');
    if (lia) lia.userId = 'u-lia';
    if (persona === 'dependente') state.currentUserId = 'u-lia';
  }
  return state;
}

export function createFakeFamilyGateway(state: FakeState = createFakeState(), delayMs = 0): FamilyGateway {
  const wait = () => (delayMs > 0 ? new Promise((resolve) => setTimeout(resolve, delayMs)) : Promise.resolve());
  const me = () => state.users.get(state.currentUserId) ?? fail(404, 'account-not-registered', undefined, state.termsWithoutAccount);
  const familyOf = (familyId: string) => state.families.get(familyId) ?? fail(403, 'not-a-family-member');
  const viewerIn = (family: FakeFamily) =>
    family.members.find((m) => m.userId === state.currentUserId && m.status === 'active') ?? fail(403, 'not-a-family-member');
  const isAdmin = (m: FakeMember) => m.kind === 'adult' && m.role === 'admin' && m.status === 'active';
  const requireAdmin = (family: FakeFamily) => {
    const viewer = viewerIn(family);
    if (!isAdmin(viewer)) fail(403, 'admin-required');
    return viewer;
  };
  // Every active adult is guardian of every dependent (RN-IDF-MEMBRO-004, DIV-015).
  const isGuardian = (m: FakeMember) => m.kind === 'adult' && m.status === 'active';
  const requireGuardian = (family: FakeFamily) => {
    const viewer = viewerIn(family);
    if (!isGuardian(viewer)) fail(403, 'adult-required');
    return viewer;
  };
  const memberOf = (family: FakeFamily, memberId: string) =>
    family.members.find((m) => m.memberId === memberId) ?? fail(404, 'member-not-found');
  const linkOf = (token: string) => `https://dev.my-family-pal.com/invite/${token}`;
  const isOpen = (invite: FakeInvite) => invite.status === 'open' && new Date(invite.expiresAt).getTime() > state.now().getTime();
  const item = (viewer: FakeMember, m: FakeMember): MemberItem => ({
    memberId: m.memberId,
    displayName: m.displayName,
    kind: m.kind,
    role: m.kind === 'adult' ? m.role : null,
    status: m.status,
    hasLinkedAccount: !!m.userId,
    isGuardianOf: isGuardian(viewer) && m.kind === 'dependent',
  });
  const name = (value: string) => {
    const normalized = normalizeName(value);
    if (!normalized || normalized.length > 60) fail(400, 'invalid-name');
    return normalized;
  };
  const issue = (family: FakeFamily, type: InviteType, targetMemberId: string, createdBy: string): InviteLink => {
    for (const old of family.invites) if (old.targetMemberId === targetMemberId && old.status === 'open') old.status = 'replaced';
    const token = `${nextId('tok')}-${'x'.repeat(24)}`;
    const invite: FakeInvite = {
      inviteId: nextId('i'),
      type,
      targetMemberId,
      token,
      status: 'open',
      expiresAt: new Date(state.now().getTime() + 7 * DAY).toISOString(),
      createdBy,
    };
    family.invites.push(invite);
    const url = linkOf(token);
    return { inviteId: invite.inviteId, memberId: targetMemberId, type, url, expiresAt: invite.expiresAt, validityDays: 7 };
  };
  const leave = (family: FakeFamily, member: FakeMember) => {
    family.members = family.members.filter((m) => m !== member);
    const user = member.userId ? state.users.get(member.userId) : undefined;
    if (user) user.familyId = undefined;
    if (!family.members.some((m) => m.kind === 'adult' && m.status === 'active')) {
      for (const m of family.members) if (m.userId) state.users.get(m.userId)!.familyId = undefined;
      state.families.delete(family.familyId);
    }
  };
  /** RN-IDF-FAMILIA-009: who may leave; returns the leaving member. */
  const mayLeave = (family: FakeFamily): FakeMember => {
    const viewer = viewerIn(family);
    if (viewer.kind === 'dependent') fail(409, 'dependent-cannot-leave');
    const otherAdults = family.members.filter((m) => m !== viewer && m.kind === 'adult' && m.status === 'active');
    if (isAdmin(viewer) && family.members.filter(isAdmin).length === 1 && otherAdults.length > 0) fail(409, 'last-admin-must-promote');
    return viewer;
  };
  const findByToken = (token: string) => {
    for (const family of state.families.values()) {
      const invite = family.invites.find((i) => i.token === token);
      if (invite) return { family, invite };
    }
    return undefined;
  };

  const gateway: FamilyGateway = {
    async getMyContext() {
      await wait();
      const user = me();
      const family = user.familyId ? state.families.get(user.familyId) : undefined;
      const member = family?.members.find((m) => m.userId === user.userId && m.status === 'active');
      const context: MyContext = {
        userId: user.userId,
        displayName: member?.displayName ?? user.name,
        family:
          family && member
            ? { familyId: family.familyId, name: family.name, memberId: member.memberId, kind: member.kind, role: member.kind === 'adult' ? member.role : null }
            : null,
        ...(!member && user.removedFromFamilyName ? { removedFromFamilyName: user.removedFromFamilyName } : {}),
        guardianOf: family && member && isGuardian(member) ? family.members.filter((m) => m.kind === 'dependent').map((m) => m.memberId) : [],
        termsAcceptedVersion: 'terms-0.1+privacy-0.1',
        // Sample family: accepted on December 8, 2026 (the prototype's "today", SobreApp `inicio`).
        termsAcceptedAt: '2026-12-08T14:00:00.000Z',
      };
      return context;
    },
    async getFamily(familyId) {
      await wait();
      const family = familyOf(familyId);
      viewerIn(family);
      return {
        familyId,
        name: family.name,
        adminMemberIds: family.members.filter(isAdmin).map((m) => m.memberId),
        activeMemberCount: family.members.filter((m) => m.status === 'active').length,
      };
    },
    async listMembers(familyId) {
      await wait();
      const family = familyOf(familyId);
      const viewer = viewerIn(family);
      const others = family.members.filter((m) => m !== viewer && (m.status === 'active' || isAdmin(viewer)));
      return [viewer, ...others].map((m) => item(viewer, m));
    },
    async getMemberProfile(familyId, memberId) {
      await wait();
      const family = familyOf(familyId);
      const viewer = viewerIn(family);
      const target = memberOf(family, memberId);
      if ((target.status === 'pending' && !isAdmin(viewer)) || (viewer.kind === 'dependent' && target !== viewer)) fail(404, 'member-not-found');
      const guardian = isGuardian(viewer) && target.kind === 'dependent';
      const email = target.userId && (target === viewer || guardian) ? state.users.get(target.userId)?.email : undefined;
      return {
        ...item(viewer, target),
        joinedAt: target.joinedAt,
        ...(email ? { email } : {}),
        ...(target.kind === 'dependent' ? { guardians: family.members.filter(isGuardian).map((m) => m.memberId) } : {}),
      };
    },
    async listPendingInvites(familyId) {
      await wait();
      const family = familyOf(familyId);
      const viewer = requireGuardian(family);
      return family.invites
        .filter((i) => i.status === 'open' && (isAdmin(viewer) || i.type === 'link'))
        .map(
          (i): PendingInvite => ({
            inviteId: i.inviteId,
            type: i.type,
            targetMemberId: i.targetMemberId,
            invitedName: memberOf(family, i.targetMemberId).displayName,
            state: isOpen(i) ? 'open' : 'expired',
            expiresAt: i.expiresAt,
          }),
        );
    },
    async getInvitePreview(token) {
      await wait();
      const found = findByToken(token);
      if (!found || !isOpen(found.invite)) return { state: 'unavailable' };
      const inviter = found.family.members.find((m) => m.memberId === found.invite.createdBy);
      return {
        state: 'valid',
        type: found.invite.type,
        familyName: found.family.name,
        inviterFirstName: firstName(inviter?.displayName ?? ''),
        invitedName: memberOf(found.family, found.invite.targetMemberId).displayName,
      };
    },
    async getInviteShareLink(familyId, inviteId) {
      await wait();
      const family = familyOf(familyId);
      const invite = family.invites.find((i) => i.inviteId === inviteId) ?? fail(404, 'invite-not-found');
      if (invite.type === 'join') requireAdmin(family);
      else requireGuardian(family);
      if (!isOpen(invite)) fail(409, 'invite-not-open');
      return { inviteId, url: linkOf(invite.token), expiresAt: invite.expiresAt };
    },
    async getTrainingDefaults(familyId, memberId) {
      await wait();
      const family = familyOf(familyId);
      const viewer = viewerIn(family);
      const target = memberOf(family, memberId);
      if (viewer.kind === 'dependent' && target !== viewer) fail(403, 'dependent-not-allowed');
      return state.trainingDefaults.get(memberId) ?? { sets: 3, reps: 12, durationSeconds: 60, restSeconds: 90 };
    },
    async setTrainingDefaults(familyId, memberId, defaults) {
      await wait();
      const family = familyOf(familyId);
      const viewer = viewerIn(family);
      const target = memberOf(family, memberId);
      // RN-SAU-TREINO-019: the adult's own, or a dependent's by a guardian; the dependent only reads.
      if (viewer.kind === 'dependent') fail(403, 'dependent-not-allowed');
      if (target !== viewer && target.kind !== 'dependent') fail(403, 'own-training-defaults-only');
      state.trainingDefaults.set(memberId, defaults);
    },

    async createFamily(rawName) {
      await wait();
      const user = me();
      if (user.familyId) fail(409, 'already-in-family');
      const family: FakeFamily = {
        familyId: nextId('f'),
        name: name(rawName),
        members: [{ memberId: nextId('m'), displayName: firstName(user.name), kind: 'adult', role: 'admin', status: 'active', userId: user.userId, joinedAt: state.now().toISOString() }],
        invites: [],
      };
      state.families.set(family.familyId, family);
      user.familyId = family.familyId;
      user.removedFromFamilyName = undefined;
      return { familyId: family.familyId, memberId: family.members[0]!.memberId };
    },
    async renameFamily(familyId, rawName) {
      await wait();
      const family = familyOf(familyId);
      requireAdmin(family);
      family.name = name(rawName);
    },
    async changeMemberRole(familyId, memberId, role) {
      await wait();
      const family = familyOf(familyId);
      const viewer = requireAdmin(family);
      const target = memberOf(family, memberId);
      if (target.kind !== 'adult' || target.status !== 'active') fail(422, 'invalid-role-target');
      if (role === 'member' && family.members.filter(isAdmin).length === 1 && isAdmin(target)) fail(409, 'last-admin');
      target.role = role;
      void viewer;
    },
    async removeMember(familyId, memberId) {
      await wait();
      const family = familyOf(familyId);
      const target = memberOf(family, memberId);
      const viewer = target.kind === 'dependent' ? requireGuardian(family) : requireAdmin(family);
      if (target === viewer) fail(409, 'cannot-remove-self');
      for (const invite of family.invites) if (invite.targetMemberId === memberId && invite.status === 'open') invite.status = 'revoked';
      leave(family, target);
      const removed = target.userId ? state.users.get(target.userId) : undefined;
      if (removed) removed.removedFromFamilyName = family.name;
    },
    async leaveFamily(familyId) {
      await wait();
      const family = familyOf(familyId);
      leave(family, mayLeave(family));
    },
    async addDependent(familyId, displayName) {
      await wait();
      const family = familyOf(familyId);
      requireGuardian(family);
      const member: FakeMember = { memberId: nextId('m'), displayName: name(displayName), kind: 'dependent', role: null, status: 'active', joinedAt: state.now().toISOString() };
      family.members.push(member);
      return { memberId: member.memberId };
    },
    async updateMemberProfile(familyId, memberId, displayName) {
      await wait();
      const family = familyOf(familyId);
      const viewer = viewerIn(family);
      const target = memberOf(family, memberId);
      // RN-IDF-MEMBRO-010: own name; any guardian (active adult) the dependent's; an admin a pending member's.
      const guardian = target.kind === 'dependent' && isGuardian(viewer);
      if (target !== viewer && !guardian && !(target.status === 'pending' && isAdmin(viewer))) fail(403, 'profile-edit-not-allowed');
      target.displayName = name(displayName);
    },
    async unlinkAccount(familyId, memberId) {
      await wait();
      const family = familyOf(familyId);
      requireGuardian(family);
      const target = memberOf(family, memberId);
      if (target.kind !== 'dependent') fail(422, 'not-a-dependent');
      const linked = target.userId;
      if (!linked) return fail(409, 'account-not-linked');
      state.users.get(linked)!.familyId = undefined;
      target.userId = undefined;
    },
    async convertDependentToAdult(familyId, memberId) {
      await wait();
      const family = familyOf(familyId);
      requireGuardian(family);
      const target = memberOf(family, memberId);
      if (target.kind !== 'dependent') fail(422, 'not-a-dependent');
      if (!target.userId) fail(409, 'account-link-required');
      target.kind = 'adult';
      target.role = 'member';
    },
    async createInvite(familyId, invitedName) {
      await wait();
      const family = familyOf(familyId);
      const viewer = requireAdmin(family);
      const member: FakeMember = { memberId: nextId('m'), displayName: name(invitedName), kind: 'adult', role: 'member', status: 'pending', joinedAt: state.now().toISOString() };
      family.members.push(member);
      return issue(family, 'join', member.memberId, viewer.memberId);
    },
    async renewInvite(familyId, memberId) {
      await wait();
      const family = familyOf(familyId);
      const target = memberOf(family, memberId);
      const viewer = requireAdmin(family);
      // Like the service: only a pending member's invite is renewed. A dependent's link invite is created again.
      if (target.status !== 'pending') fail(422, 'not-a-pending-member');
      const current = family.invites.find((i) => i.targetMemberId === memberId && i.status === 'open');
      if (current && isOpen(current)) fail(409, 'invite-still-valid');
      return issue(family, 'join', memberId, viewer.memberId);
    },
    async createAccountLinkInvite(familyId, memberId) {
      await wait();
      const family = familyOf(familyId);
      const viewer = requireGuardian(family);
      const target = memberOf(family, memberId);
      if (target.kind !== 'dependent') fail(422, 'not-a-dependent');
      if (target.userId) fail(409, 'account-already-linked');
      return issue(family, 'link', memberId, viewer.memberId);
    },
    async revokeInvite(familyId, inviteId) {
      await wait();
      const family = familyOf(familyId);
      const invite = family.invites.find((i) => i.inviteId === inviteId) ?? fail(404, 'invite-not-found');
      if (invite.type === 'join') requireAdmin(family);
      else requireGuardian(family);
      if (invite.status !== 'open') fail(409, 'invite-not-revocable');
      invite.status = 'revoked';
      if (invite.type === 'join') family.members = family.members.filter((m) => m.memberId !== invite.targetMemberId);
    },
    async acceptInvite(token, options) {
      await wait();
      const user = me();
      const found = findByToken(token);
      if (!found) return fail(422, 'invite-unavailable');
      const { family, invite } = found;
      if (user.familyId === family.familyId) fail(409, 'already-member-of-this-family');
      if (invite.status === 'accepted') fail(409, 'invite-already-used');
      if (!isOpen(invite)) fail(422, 'invite-unavailable');
      // Like the service: every check passes before the current family changes (cr01 IDF-006).
      if (user.familyId && options?.leaveCurrentFamily) {
        const current = familyOf(user.familyId);
        leave(current, mayLeave(current));
      }
      if (user.familyId) fail(409, 'already-in-family');
      const target = memberOf(family, invite.targetMemberId);
      target.userId = user.userId;
      target.status = 'active';
      target.joinedAt = state.now().toISOString();
      invite.status = 'accepted';
      user.familyId = family.familyId;
      user.removedFromFamilyName = undefined;
      return { familyId: family.familyId, memberId: target.memberId };
    },
    async registerUserAccount(termsVersion) {
      await wait();
      if (termsVersion !== (state.termsWithoutAccount ?? 'terms-0.1+privacy-0.1')) fail(422, 'terms-version-outdated');
      if (!state.users.has(state.currentUserId)) {
        state.users.set(state.currentUserId, { userId: state.currentUserId, name: 'Pessoa de Teste', email: 'pessoa@example.test' });
      }
    },
    async deleteUserAccount() {
      await wait();
      const user = me();
      const family = user.familyId ? state.families.get(user.familyId) : undefined;
      const member = family?.members.find((m) => m.userId === user.userId);
      if (member?.kind === 'dependent') fail(409, 'dependent-cannot-delete-account');
      if (family && member) {
        const onlyAdmin = isAdmin(member) && family.members.filter(isAdmin).length === 1;
        if (onlyAdmin) {
          for (const m of family.members) if (m.userId) state.users.get(m.userId)!.familyId = undefined;
          state.families.delete(family.familyId);
        } else leave(family, member);
      }
      state.users.delete(user.userId);
    },
  };
  return gateway;
}
