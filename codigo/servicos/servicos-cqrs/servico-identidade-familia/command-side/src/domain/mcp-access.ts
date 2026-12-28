import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import type { Draft } from './draft.ts';
import type { ClosedMcpConnection, McpAccessCause, McpAccessChange, McpAccessReason, McpClientConnection, Member, UserAccount } from './model.ts';

// Access of one member to the MCP server of the families (ADR-0084, CAP-BKO-MCPMEM). It is off until an operator grants
// it, and it is kept in the account: whatever takes the person out of the family ends it in the same transaction.

/** A refresh token of the user pool lives 30 days, and the access token of its last minute 1 hour more: after both, a connection that was closed can no longer come back. */
export const CLOSED_CONNECTION_DAYS = 31;
/** As many as the contract of the list shows. */
const MAX_HISTORY = 100;

/** Who changed it, as the record of the member shows it. */
export interface McpAccessAuthor {
  readonly by: string;
  readonly reason: McpAccessReason;
  readonly channel: McpAccessChange['channel'];
}

const memberWithAccount = (d: Draft, memberId: string): { readonly member: Member; readonly user: UserAccount | undefined } => {
  const member = d.family?.members.find((m) => m.memberId === memberId);
  if (!member) throw new NotFoundError('Member not found.', 'member-not-found');
  return { member, user: member.userId ? d.user(member.userId) : undefined };
};

const withChange = (user: UserAccount, change: McpAccessChange): Pick<UserAccount, 'mcpAccessHistory'> => ({
  mcpAccessHistory: [...(user.mcpAccessHistory ?? []), change].slice(-MAX_HISTORY),
});

/** RN-BKO-MCPMEM-003: only an active adult with an account that is not blocked. */
export const grantMcpAccess = (d: Draft, memberId: string, { by, reason, channel }: McpAccessAuthor, at = d.now): void => {
  const { member, user } = memberWithAccount(d, memberId);
  if (member.kind !== 'adult' || member.status !== 'active' || !user) {
    throw new DomainError('mcp-access-not-allowed', 'Only an active adult with an account can use the MCP.');
  }
  if (user.block) throw new ConflictError('The account is blocked.', 'account-blocked');
  if (user.mcpAccess) throw new ConflictError('The member already has access to the MCP.', 'mcp-access-already-granted');
  d.putUser({
    ...user,
    mcpAccess: { grantId: d.ctx.newId(), grantedAt: at, grantedBy: by, clients: [] },
    ...withChange(user, { at, change: 'granted', cause: 'operator', by, reason, channel }),
  });
  d.emitMember('MemberMcpAccessGranted', { familyId: user.familyId as string, memberId, userId: user.userId });
};

/** With the ones closed now. The ones that could no longer come back leave. */
export const closing = (user: UserAccount, clients: ReadonlyArray<McpClientConnection>, now: Date): Pick<UserAccount, 'mcpClosedConnections'> => {
  const since = new Date(now.getTime() - CLOSED_CONNECTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const closed: ClosedMcpConnection[] = [
    ...(user.mcpClosedConnections ?? []).filter(({ closedAt }) => closedAt > since),
    ...clients.map(({ connectionId }) => ({ connectionId, closedAt: now.toISOString() })),
  ];
  return closed.length > 0 ? { mcpClosedConnections: closed } : {};
};

/** The access goes, and every connection made with it; granting again asks for a new sign-in (RF-BKO-MCPMEM-002 C02). */
const end = (d: Draft, user: UserAccount, change: Omit<McpAccessChange, 'at' | 'change'>): void => {
  const { mcpAccess, mcpNotice: _notice, mcpClosedConnections: _closed, ...rest } = user;
  if (!mcpAccess) return;
  const { familyId, memberId } = user;
  d.putUser({
    ...rest,
    ...closing(user, mcpAccess.clients, d.ctx.now),
    ...withChange(user, { at: d.now, change: 'revoked', ...change }),
  });
  const member = { familyId: familyId as string, memberId: memberId as string, userId: user.userId };
  const by = change.cause === 'operator' ? undefined : 'system';
  for (const { connectionId } of mcpAccess.clients) d.emitMember('McpClientDisconnected', { ...member, connectionId, cause: 'access_revoked' }, by);
  d.emitMember('MemberMcpAccessRevoked', { ...member, cause: change.cause }, by);
};

export const revokeMcpAccess = (d: Draft, memberId: string, author: McpAccessAuthor): void => {
  const { user } = memberWithAccount(d, memberId);
  if (!user?.mcpAccess) throw new ConflictError('The member has no access to the MCP.', 'mcp-access-not-granted');
  end(d, user, { cause: 'operator', ...author });
};

/** RN-BKO-MCPMEM-004: the access ends by itself. Call it while the account is still in the family. */
export const endMcpAccess = (d: Draft, userId: string | undefined, cause: Exclude<McpAccessCause, 'operator'>): void => {
  const user = userId ? d.user(userId) : undefined;
  if (user) end(d, user, { cause, by: null, reason: null, channel: null });
};
