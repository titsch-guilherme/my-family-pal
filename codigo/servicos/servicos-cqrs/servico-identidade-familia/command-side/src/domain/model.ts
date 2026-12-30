import { DomainError } from '@mfp/service-kit/errors';
import type { MemberPreferences } from './preferences.ts';

// Write model of servico-identidade-familia (03-arquitetura/01-sistema/04-dados, RN-IDF-MEMBRO-001).
// The family is the aggregate root: members and invites only change together with it, under its version.

export type MemberKind = 'adult' | 'dependent';
export type MemberRole = 'admin' | 'member';
/** `removed` exists in the contracts; removed members are deleted from the write model. */
export type MemberStatus = 'pending' | 'active';
/** Dependent's Google account (RN-IDF-MEMBRO-001): none, link invite open, or linked. Adults: `linked` once active. */
export type AccountLink = 'none' | 'pending' | 'linked';
export type InviteType = 'join' | 'link';
export type InviteStatus = 'open' | 'accepted' | 'revoked' | 'expired' | 'replaced';

export interface Member {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: MemberKind;
  /** Empty (`null`) when `kind=dependent`. */
  readonly role: MemberRole | null;
  readonly status: MemberStatus;
  readonly accountLink: AccountLink;
  readonly userId?: string | undefined;
  readonly createdAt: string;
  readonly joinedAt?: string | undefined;
}

export interface Invite {
  readonly inviteId: string;
  readonly type: InviteType;
  readonly targetMemberId: string;
  readonly invitedName: string;
  /** SHA-256 of the token; the token itself is never stored (catalog, domain rules). */
  readonly tokenHash: string;
  /**
   * The token encrypted with the service's KMS key (ADR-0041), bound to `familyId` + `tokenHash`: lets the admin
   * share the same link again (RF-IDF-CONVITE-006). Absent on invites created before it existed.
   */
  readonly tokenCiphertext?: string | undefined;
  readonly createdByMemberId: string;
  readonly createdAt: string;
  readonly expiresAt: string;
  readonly status: InviteStatus;
  readonly acceptedByUserId?: string | undefined;
  readonly replacesInviteId?: string | undefined;
}

/** Set while an operator keeps the account or the family without access (RN-BKO-ACAO-003). */
export interface Block {
  readonly since: string;
  /** Name of the operator. */
  readonly by: string;
  readonly reasonCategory: string;
}

export interface Family {
  readonly familyId: string;
  readonly name: string;
  readonly createdBy: string;
  readonly createdAt: string;
  /** Aggregate version: optimistic concurrency of every command and ordering of the projections. */
  readonly version: number;
  readonly members: ReadonlyArray<Member>;
  readonly invites: ReadonlyArray<Invite>;
  readonly block?: Block | undefined;
}

/** The holder of the account asked for a copy of the data, and an operator made it (RN-BKO-ACAO-005). */
export interface DataExport {
  readonly exportId: string;
  readonly exportedAt: string;
  /** Number of the request, and the dates the record shows. */
  readonly number: string;
  readonly receivedAt: string;
  readonly dueAt?: string | undefined;
}

/** One AI client connected to the MCP server (RN-IA-MCP-009). `connectionId`: the `origin_jti` of its sign-in. */
export interface McpClientConnection {
  readonly connectionId: string;
  readonly name: string;
  readonly connectedAt: string;
  /** Absent: connected before each client had to be allowed (RN-IA-MCP-013). */
  readonly clientId?: string | undefined;
}

/** What the person said of one AI client. `connectionId`: the login that asked, by which the app names the request. */
export interface McpClientApproval {
  readonly clientId: string;
  readonly connectionId: string;
  /** Said by the client itself. */
  readonly name: string;
  /** Where the login goes back to; absent: the device of the person. */
  readonly site?: string | undefined;
  readonly requestedAt: string;
  /** Until when it works without an answer; absent: it already had that time. */
  readonly worksUntil?: string | undefined;
  /** `closed`: refused, disconnected or forgotten. Signing in by it asks again. */
  readonly status: 'waiting' | 'allowed' | 'closed';
}

export interface McpAccess {
  readonly grantId: string;
  readonly grantedAt: string;
  /** Name of the operator. */
  readonly grantedBy: string;
  readonly clients: ReadonlyArray<McpClientConnection>;
  /** Oldest first (ADR-0093). */
  readonly approvals?: ReadonlyArray<McpClientApproval> | undefined;
  /** The person took the notice back: a sign-in from before this does not come in again (RN-IA-MCP-004). */
  readonly signInsSince?: string | undefined;
}

/** The notice of the data that leaves the app, as the person accepted it (RN-IA-MCP-004). */
export interface McpNotice {
  readonly version: number;
  readonly acceptedAt: string;
  /** IANA time zone of the device where it was accepted: an AI client does not say the one of the person (DEC-2452). */
  readonly timeZone?: string | undefined;
}

export interface ClosedMcpConnection {
  readonly connectionId: string;
  readonly closedAt: string;
}

export type McpAccessCause = 'operator' | 'member-left' | 'member-removed' | 'account-deleted' | 'user-blocked';

export interface McpAccessReason {
  readonly category: string;
  readonly text: string;
}

/** `by`, `reason` and `channel` are empty when the access ended by itself (RN-BKO-MCPMEM-004). */
export interface McpAccessChange {
  readonly at: string;
  readonly change: 'granted' | 'revoked';
  readonly cause: McpAccessCause;
  readonly by: string | null;
  readonly reason: McpAccessReason | null;
  readonly channel: 'web' | 'api' | 'mcp' | null;
}

export interface UserAccount {
  readonly userId: string;
  readonly email: string;
  readonly displayName: string;
  readonly pictureUrl?: string | undefined;
  readonly termsAcceptedVersion: string;
  readonly termsAcceptedAt: string;
  readonly createdAt: string;
  /** Current family (RN-IDF-FAMILIA-003: at most one at a time) and the member that represents the account. */
  readonly familyId?: string | undefined;
  readonly memberId?: string | undefined;
  /**
   * Name of the family someone else removed this person from, as it was then (RF-IDF-FAMILIA-006 C01): the app tells
   * them on the next open. Gone when they create or join a family.
   */
  readonly removedFromFamilyName?: string | undefined;
  /** The account owner's own preferences (ADR-0070); absent until the first change. */
  readonly preferences?: MemberPreferences | undefined;
  readonly block?: Block | undefined;
  /** An operator ended every session open until then (RF-BKO-ACAO-003). */
  readonly sessionsEndedAt?: string | undefined;
  /** Newest last; the ones whose file is gone leave with the next one. */
  readonly dataExports?: ReadonlyArray<DataExport> | undefined;
  /** Access to the MCP server of the families (ADR-0084); absent: not granted. */
  readonly mcpAccess?: McpAccess | undefined;
  /** Absent: not accepted, or taken back. It ends with the access. */
  readonly mcpNotice?: McpNotice | undefined;
  /** What the operators and the system did to the access in the current family, newest last (RF-BKO-MCPMEM-003). */
  readonly mcpAccessHistory?: ReadonlyArray<McpAccessChange> | undefined;
  /** Connections closed in the last 31 days: the MCP server refuses their tokens, renewed or not. */
  readonly mcpClosedConnections?: ReadonlyArray<ClosedMcpConnection> | undefined;
  readonly version: number;
}

/** Validity of an invite (RN-IDF-CONVITE-007, PQ-020). */
export const INVITE_VALIDITY_DAYS = 7;
export const NAME_MAX_LENGTH = 60;

/** Names of families and members: 1 to 60 characters after trimming (RN-IDF-FAMILIA-004, RN-IDF-MEMBRO-010). */
export const normalizeName = (raw: string, code = 'invalid-name'): string => {
  const name = raw.trim().replace(/\s+/g, ' ');
  if (name.length === 0 || name.length > NAME_MAX_LENGTH) {
    throw new DomainError(code, `The name must have 1 to ${NAME_MAX_LENGTH} characters.`);
  }
  return name;
};

/** First name shown to the invited person (RN-IDF-CONVITE-015). */
export const firstName = (displayName: string): string => displayName.trim().split(/\s+/)[0] ?? displayName;

export const isActiveAdult = (member: Member): boolean => member.kind === 'adult' && member.status === 'active';
export const isAdmin = (member: Member): boolean => isActiveAdult(member) && member.role === 'admin';
export const activeAdults = (family: Family): Member[] => family.members.filter(isActiveAdult);
export const admins = (family: Family): Member[] => family.members.filter(isAdmin);

/** An invite can still be accepted: open and not past its validity. */
export const isInviteValid = (invite: Invite, now: Date): boolean =>
  invite.status === 'open' && new Date(invite.expiresAt).getTime() > now.getTime();

/** Latest invite of a member (pending adult or dependent with a link invite). */
export const latestInviteOf = (family: Family, memberId: string): Invite | undefined =>
  family.invites.filter((invite) => invite.targetMemberId === memberId).at(-1);
