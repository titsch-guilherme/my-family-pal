import { createHash } from 'node:crypto';
import type { Actor } from '@mfp/service-kit';
import { AccountNotRegisteredError, ConflictError, ForbiddenError, NotFoundError, ProjectionBehindError, ValidationError } from '@mfp/service-kit/errors';
import {
  inviteState,
  isAdmin,
  isActiveAdult,
  isGuardianOf,
  myPreferences,
  type FamilyView,
  type MemberRole,
  type MemberView,
  type UserView,
} from '../domain/views.ts';
import type { InviteTokenOpener, ReadModelRepository } from '../ports/read-model.ts';
import { decodePageToken, encodePageToken } from './page-token.ts';

export const DEFAULT_PAGE_SIZE = 50;
export const MAX_PAGE_SIZE = 100;

export interface Clock {
  now(): Date;
}

/** SHA-256 (hex) of an invite token, the same function the command side stores. */
export const hashInviteToken = (token: string): string => createHash('sha256').update(token, 'utf8').digest('hex');

interface Viewing {
  readonly family: FamilyView;
  readonly viewer: MemberView;
}

/**
 * The viewer's active member in the family, from the read model (the authority for reads; the token claims are only
 * hints). Removed members are refused on the next request (RN-IDF-FAMILIA-007).
 */
const viewing = async (views: ReadModelRepository, actor: Actor, familyId: string, minVersion?: number): Promise<Viewing> => {
  const [family, user] = await Promise.all([views.getFamily(familyId), views.getUser(actor.userId)]);
  reached(family, minVersion);
  assertNotBlocked(user, family);
  const viewer = family?.members.find((m) => m.userId === actor.userId && m.status === 'active');
  if (!family || !viewer) throw new ForbiddenError('The user does not belong to this family.', 'not-a-family-member');
  return { family, viewer };
};

/**
 * Read-your-writes (ADR-0078): with `minVersion`, a projection that has not reached it answers 409 `projection-behind`
 * (with `Retry-After`), also when the document does not exist yet. Checked before who may see it: right after joining
 * a family the projection may not list the new member yet.
 */
const reached = (view: { readonly version: number } | undefined, minVersion: number | undefined): void => {
  if (minVersion !== undefined && (!view || view.version < minVersion)) throw new ProjectionBehindError();
};

/** RN-BKO-ACAO-003: a blocked account, or one of a blocked family, sees nothing. */
const assertNotBlocked = (user: UserView | undefined, family: FamilyView | undefined): void => {
  if (user?.block || (user && family?.block && family.familyId === user.familyId)) throw new ForbiddenError('The account is blocked.', 'account-blocked');
};

/** Who sees whom (RN-IDF-FAMILIA-010, RN-IDF-MEMBRO-007/-012): pending only for admins; a dependent sees adults and dependents, not pending. */
const visibleTo = (viewer: MemberView, member: MemberView): boolean => member.status === 'active' || isAdmin(viewer);

const roleOf = (member: MemberView): MemberRole | null => (member.kind === 'adult' ? member.role : null);

export interface MyContext {
  readonly userId: string;
  readonly displayName: string;
  readonly family: {
    readonly familyId: string;
    readonly name: string;
    readonly memberId: string;
    readonly kind: 'adult' | 'dependent';
    readonly role: MemberRole | null;
  } | null;
  /** Only for who was removed from a family by someone else and has none now (RF-IDF-FAMILIA-006 C01). */
  readonly removedFromFamilyName?: string;
  readonly guardianOf: ReadonlyArray<string>;
  readonly termsAcceptedVersion: string | null;
  readonly termsAcceptedAt: string | null;
  /** Version in force (RN-IDF-AUTH-011): a different termsAcceptedVersion asks for a new acceptance, and the app sends it. */
  readonly currentTermsVersion: string;
}

export interface MemberItem {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: 'adult' | 'dependent';
  readonly role: MemberRole | null;
  readonly status: 'pending' | 'active';
  readonly hasLinkedAccount: boolean;
  readonly isGuardianOf: boolean;
}

const item = (viewer: MemberView, member: MemberView): MemberItem => ({
  memberId: member.memberId,
  displayName: member.displayName,
  kind: member.kind,
  role: roleOf(member),
  status: member.status,
  hasLinkedAccount: member.accountLink === 'linked' && !!member.userId,
  isGuardianOf: isGuardianOf(viewer, member),
});

/** Where `GetInviteShareLink` rebuilds the link: the environment's own origin (RN-IDF-CONVITE-006) and the opener. */
export interface ShareLinks {
  readonly inviteBaseUrl: string;
  readonly opener: InviteTokenOpener;
}

/** Address of the MCP server of the members, where the environment has one, and the notice in force (ADR-0084). */
export interface McpOffer {
  readonly serverUrl: string | undefined;
  readonly noticeVersion: number;
}

/** A login renews for 30 days: after them the client is not connected anymore, also when nobody ended it. */
const MCP_SIGN_IN_MS = 30 * 24 * 60 * 60_000;
/** How long a request waits for the person after its first hours, as the command side counts it (RN-IA-MCP-013). */
const MCP_REQUEST_MS = 7 * 24 * 60 * 60_000;

export const createQueryHandlers = (views: ReadModelRepository, clock: Clock, links: ShareLinks, currentTermsVersion: string, mcp: McpOffer) => ({
  /**
   * QRY-GetMyContext (RF-IDF-AUTH-005): account, family, role and the dependents under the user's care. The client
   * routes from it: family -> Início; none -> "Criar sua família"; 404 -> first access (terms, RF-IDF-AUTH-011), with the
   * version in force, which an app built before it was published does not know.
   */
  getMyContext: async (actor: Actor, params: { minVersion?: number | undefined } = {}): Promise<MyContext> => {
    const user = await views.getUser(actor.userId);
    reached(user, params.minVersion);
    if (!user) throw new AccountNotRegisteredError(currentTermsVersion);
    const family = user.familyId ? await views.getFamily(user.familyId) : undefined;
    assertNotBlocked(user, family);
    const member = family?.members.find((m) => m.memberId === user.memberId && m.status === 'active');
    // The account and the family are two documents: the projector re-reads the account on any of its events (the
    // registration, just before accepting an invite), so it may point to a family that does not list the member yet.
    // "No family" for the version the client waits for would send who has just joined to "Criar sua família".
    if (params.minVersion !== undefined && user.familyId && !member) throw new ProjectionBehindError();
    return {
      userId: user.userId,
      displayName: member?.displayName ?? user.displayName,
      family:
        family && member
          ? { familyId: family.familyId, name: family.name, memberId: member.memberId, kind: member.kind, role: roleOf(member) }
          : null,
      ...(!member && user.removedFromFamilyName ? { removedFromFamilyName: user.removedFromFamilyName } : {}),
      guardianOf:
        family && member && isActiveAdult(member)
          ? family.members.filter((m) => m.kind === 'dependent' && m.status === 'active').map((m) => m.memberId)
          : [],
      termsAcceptedVersion: user.termsAcceptedVersion,
      termsAcceptedAt: user.termsAcceptedAt ?? null,
      currentTermsVersion,
    };
  },

  /**
   * QRY-GetMyPreferences (ADR-0070; RF-INI-PASSOS-003, RF-INI-RESUMO-002, RF-INI-ATALHO-002, RF-APP-NAV-010): the
   * account owner's own preferences, with the time of each, so the device applies the latest per field.
   */
  getMyPreferences: async (actor: Actor, params: { minVersion?: number | undefined } = {}) => {
    const user = await views.getUser(actor.userId);
    reached(user, params.minVersion);
    if (!user) throw new NotFoundError('The account has not been created yet.', 'account-not-registered');
    assertNotBlocked(user, user.familyId ? await views.getFamily(user.familyId) : undefined);
    return myPreferences(user.preferences);
  },

  /** QRY-GetMyMcpAccess (ADR-0084): who was not granted hears only that, without why (RF-IA-MCP-002 C03). */
  getMyMcpAccess: async (actor: Actor, params: { minVersion?: number | undefined } = {}) => {
    const user = await views.getUser(actor.userId);
    reached(user, params.minVersion);
    if (!user) throw new NotFoundError('The account has not been created yet.', 'account-not-registered');
    assertNotBlocked(user, user.familyId ? await views.getFamily(user.familyId) : undefined);
    const { mcpAccess, mcpNotice } = user;
    if (!mcpAccess || !mcp.serverUrl) return { access: 'not_granted' as const };
    const uses = new Map((await views.listMcpUses(user.userId)).map(({ connectionId, lastUsedAt }) => [connectionId, lastUsedAt]));
    const over = new Date(clock.now().getTime() - MCP_SIGN_IN_MS).toISOString();
    const waiting = (mcpAccess.approvals ?? []).filter(({ status }) => status === 'waiting');
    const requests = waiting
      .filter(({ requestedAt, worksUntil }) => clock.now().getTime() < Date.parse(worksUntil ?? requestedAt) + MCP_REQUEST_MS)
      .toSorted((a, b) => (a.requestedAt < b.requestedAt ? 1 : -1))
      .map(({ connectionId, name, site, requestedAt, worksUntil }) => ({ connectionId, name, ...(site ? { site } : {}), requestedAt, ...(worksUntil ? { worksUntil } : {}) }));
    return {
      access: 'granted' as const,
      serverUrl: mcp.serverUrl,
      notice: { currentVersion: mcp.noticeVersion, ...(mcpNotice ? { acceptedVersion: mcpNotice.version, acceptedAt: mcpNotice.acceptedAt } : {}) },
      ...(requests.length > 0 ? { requests } : {}),
      clients: mcpAccess.clients
        .filter(({ connectedAt, clientId }) => connectedAt > over && !waiting.some((each) => each.clientId === clientId))
        .toSorted((a, b) => (a.connectedAt < b.connectedAt ? 1 : -1))
        .map(({ connectionId, name, connectedAt }) => {
          const lastUsedAt = uses.get(connectionId);
          return { connectionId, name, connectedAt, ...(lastUsedAt ? { lastUsedAt } : {}) };
        }),
    };
  },

  /** QRY-GetFamily (RF-IDF-FAMILIA-002). */
  getFamily: async (actor: Actor, params: { familyId: string; minVersion?: number | undefined }) => {
    const { family } = await viewing(views, actor, params.familyId, params.minVersion);
    return {
      familyId: family.familyId,
      name: family.name,
      adminMemberIds: family.members.filter(isAdmin).map((m) => m.memberId),
      activeMemberCount: family.members.filter((m) => m.status === 'active').length,
    };
  },

  /**
   * QRY-ListFamilyMembers (RF-IDF-FAMILIA-002, RF-IDF-CONVITE-003): the viewer first ("(você)"), then in order of
   * arrival; pending members only for admins. Opaque cursor bound to the family.
   */
  listFamilyMembers: async (
    actor: Actor,
    params: { familyId: string; limit?: number | undefined; nextToken?: string | undefined; minVersion?: number | undefined },
  ) => {
    const { family, viewer } = await viewing(views, actor, params.familyId, params.minVersion);
    const ordered = [viewer, ...family.members.filter((m) => m.memberId !== viewer.memberId && visibleTo(viewer, m))];
    let offset = 0;
    if (params.nextToken) {
      const token = decodePageToken(params.nextToken);
      if (!token || token.f !== family.familyId || typeof token.o !== 'number' || token.o < 0) {
        throw new ValidationError('Invalid nextToken.');
      }
      offset = token.o;
    }
    const limit = Math.min(params.limit ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
    const page = ordered.slice(offset, offset + limit).map((m) => item(viewer, m));
    const next = offset + limit < ordered.length ? encodePageToken({ f: family.familyId, o: offset + limit }) : null;
    return { items: page, nextToken: next };
  },

  /**
   * QRY-GetMemberProfile (RF-IDF-MEMBRO-002/-004/-008, RN-IDF-MEMBRO-012): no health data. The e-mail is shown to the
   * account owner and to the guardian of a linked dependent; a dependent sees only their own profile.
   */
  getMemberProfile: async (actor: Actor, params: { familyId: string; memberId: string; minVersion?: number | undefined }) => {
    const { family, viewer } = await viewing(views, actor, params.familyId, params.minVersion);
    const target = family.members.find((m) => m.memberId === params.memberId);
    const allowed =
      !!target && visibleTo(viewer, target) && (viewer.kind === 'adult' || target.memberId === viewer.memberId);
    if (!target || !allowed) throw new NotFoundError('Member not found.', 'member-not-found');
    const self = target.memberId === viewer.memberId;
    const guardian = isGuardianOf(viewer, target);
    const account = target.userId && (self || guardian) ? await views.getUser(target.userId) : undefined;
    return {
      ...item(viewer, target),
      ...(account ? { email: account.email } : {}),
      ...(target.joinedAt ? { joinedAt: target.joinedAt } : {}),
      ...(target.kind === 'dependent' ? { guardians: family.members.filter(isActiveAdult).map((m) => m.memberId) } : {}),
    };
  },

  /**
   * QRY-ListPendingInvites (RF-IDF-CONVITE-003/-005/-014): open and expired invites, never the token. Admins see all;
   * a member without the admin role sees only the account-link invites of the dependents he is guardian of (DIV-015).
   * One invite per pending member, the latest (RN-IDF-CONVITE-009): after the expiry sweep, an expired link invite stays
   * `expired` when a new one is created, and listing both would show the old one over a valid link (DEC-483).
   */
  listPendingInvites: async (actor: Actor, params: { familyId: string; minVersion?: number | undefined }) => {
    const { family, viewer } = await viewing(views, actor, params.familyId, params.minVersion);
    if (!isActiveAdult(viewer)) throw new ForbiddenError('Operation restricted to the adults of the family.', 'adult-required');
    const onlyLinks = !isAdmin(viewer);
    const now = clock.now();
    // Invites come in creation order, so the last one of each member wins.
    const latest = new Map(family.invites.map((invite) => [invite.targetMemberId, invite]));
    const items = family.invites.flatMap((invite) => {
      if (onlyLinks && invite.type !== 'link') return [];
      if (latest.get(invite.targetMemberId) !== invite) return [];
      const state = inviteState(invite, now);
      const target = family.members.find((m) => m.memberId === invite.targetMemberId);
      const pending = invite.type === 'join' ? target?.status === 'pending' : target?.accountLink === 'pending';
      if (state === 'closed' || !pending) return [];
      return [
        {
          inviteId: invite.inviteId,
          type: invite.type,
          targetMemberId: invite.targetMemberId,
          invitedName: invite.invitedName,
          state,
          expiresAt: invite.expiresAt,
        },
      ];
    });
    return { items };
  },

  /**
   * QRY-GetInviteShareLink (RF-IDF-CONVITE-006): the SAME link of a valid invite, so the admin (join) or the guardian
   * (link) can share it again without changing its validity (RN-IDF-CONVITE-010). The token is decrypted only here
   * (ADR-0041), checked against its hash and never logged.
   */
  getInviteShareLink: async (actor: Actor, params: { familyId: string; inviteId: string; minVersion?: number | undefined }) => {
    const { family, viewer } = await viewing(views, actor, params.familyId, params.minVersion);
    const invite = family.invites.find((i) => i.inviteId === params.inviteId);
    if (!invite) throw new NotFoundError('Invite not found.', 'invite-not-found');
    const target = family.members.find((m) => m.memberId === invite.targetMemberId);
    const allowed = invite.type === 'join' ? isAdmin(viewer) : !!target && isGuardianOf(viewer, target);
    if (!allowed) throw new ForbiddenError('Operation restricted to family admins.', 'admin-required');
    if (inviteState(invite, clock.now()) !== 'open') throw new ConflictError('The invite is no longer valid.', 'invite-not-open');
    if (!invite.tokenCiphertext) throw new ConflictError('This invite cannot be shared again; create a new one.', 'invite-link-unavailable');
    const token = await links.opener.open(invite.tokenCiphertext, { familyId: family.familyId, tokenHash: invite.tokenHash });
    if (hashInviteToken(token) !== invite.tokenHash) throw new ConflictError('This invite cannot be shared again; create a new one.', 'invite-link-unavailable');
    return { inviteId: invite.inviteId, url: `${links.inviteBaseUrl.replace(/\/$/, '')}/invite/${token}`, expiresAt: invite.expiresAt };
  },

  /**
   * QRY-GetInvitePreview (RF-IDF-CONVITE-004/-009/-011): the only query without login. Expired, used, cancelled and
   * unknown tokens get the SAME answer, with no name (RN-IDF-CONVITE-015).
   */
  getInvitePreview: async (params: { inviteToken: string }) => {
    const preview = await views.getPreview(hashInviteToken(params.inviteToken));
    if (!preview || new Date(preview.expiresAt).getTime() <= clock.now().getTime()) return { state: 'unavailable' as const };
    return {
      state: 'valid' as const,
      type: preview.type,
      familyName: preview.familyName,
      inviterFirstName: preview.inviterFirstName,
      invitedName: preview.invitedName,
    };
  },
});

export type QueryHandlers = ReturnType<typeof createQueryHandlers>;
