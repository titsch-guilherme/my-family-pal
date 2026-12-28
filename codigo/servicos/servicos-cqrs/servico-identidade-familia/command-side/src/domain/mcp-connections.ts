import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import type { Draft } from './draft.ts';
import { CLOSED_CONNECTION_DAYS, closing } from './mcp-access.ts';
import { approvalOf, approvalState, closeApprovals, requestApproval, waitingRequest, type McpClientIdentity } from './mcp-approvals.ts';
import type { Family, McpAccess, McpClientConnection, UserAccount } from './model.ts';

// What the member does with the access an operator granted (RF-IA-MCP-003 and -007), and who comes in with it (ADR-0084 §3).

/** As many as the contract of the member shows. */
const MAX_CLIENTS = 20;

const withAccess = (d: Draft, userId: string): { readonly user: UserAccount; readonly access: McpAccess; readonly member: { readonly familyId: string; readonly memberId: string; readonly userId: string } } => {
  const user = d.requireUser(userId);
  if (!user.mcpAccess) throw new ConflictError('The member has no access to the MCP.', 'mcp-access-not-granted');
  return { user, access: user.mcpAccess, member: { familyId: user.familyId as string, memberId: user.memberId as string, userId } };
};

const isTimeZone = (name: string): boolean => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: name });
    return true;
  } catch {
    return false;
  }
};

/** CMD-AcceptMcpNotice: only the text in force. The same one again keeps the first date. */
export const acceptMcpNotice = (d: Draft, userId: string, { noticeVersion, timeZone }: { readonly noticeVersion: number; readonly timeZone?: string | undefined }, current: number): void => {
  const { user, member } = withAccess(d, userId);
  if (noticeVersion !== current) throw new ConflictError('This is not the notice in force.', 'mcp-notice-outdated');
  if (timeZone !== undefined && !isTimeZone(timeZone)) throw new DomainError('invalid-time-zone', 'Unknown time zone.');
  if (user.mcpNotice?.version === current) return;
  d.putUser({ ...user, mcpNotice: { version: current, acceptedAt: d.now, ...(timeZone ? { timeZone } : {}) } });
  d.emitMember('McpNoticeAccepted', { ...member, noticeVersion });
};

/** CMD-WithdrawMcpNotice: every client goes, also one that signed in and has not called yet. The access stays. */
export const withdrawMcpNotice = (d: Draft, userId: string): void => {
  const { user, access, member } = withAccess(d, userId);
  const { mcpNotice, ...rest } = user;
  if (!mcpNotice) return;
  d.putUser({ ...rest, mcpAccess: { ...access, clients: [], approvals: closeApprovals(access, () => true), signInsSince: d.now }, ...closing(user, access.clients, d.ctx.now) });
  d.emitMember('McpNoticeWithdrawn', member);
  for (const { connectionId } of access.clients) d.emitMember('McpClientDisconnected', { ...member, connectionId, cause: 'notice_withdrawn' });
};

/** CMD-DisconnectMcpClient: the access and the notice stay, for a new sign-in. With its last login goes what the person allowed. */
export const disconnectMcpClient = (d: Draft, userId: string, connectionId: string): void => {
  const { user, access, member } = withAccess(d, userId);
  const client = access.clients.find((each) => each.connectionId === connectionId);
  if (!client) throw new NotFoundError('AI client not found.', 'mcp-client-not-found');
  const clients = access.clients.filter((each) => each !== client);
  const isLast = !clients.some(({ clientId }) => clientId === client.clientId);
  const approvals = isLast ? closeApprovals(access, ({ clientId }) => clientId === client.clientId) : access.approvals;
  d.putUser({ ...user, mcpAccess: { ...access, clients, ...(approvals ? { approvals } : {}) }, ...closing(user, [client], d.ctx.now) });
  d.emitMember('McpClientDisconnected', { ...member, connectionId, cause: 'member' });
};

/** CMD-AllowMcpClient: its logins go on, and the next ones ask nothing (RN-IA-MCP-013). */
export const allowMcpClient = (d: Draft, userId: string, connectionId: string): void => {
  const { user, access, member } = withAccess(d, userId);
  const request = waitingRequest(access, connectionId, d.ctx.now);
  d.putUser({ ...user, mcpAccess: { ...access, approvals: (access.approvals ?? []).map((each) => (each === request ? { ...each, status: 'allowed' as const } : each)) } });
  d.emitMember('McpClientAllowed', { ...member, connectionId });
};

/** CMD-RefuseMcpClient: every login of it ends, also inside the first hours. */
export const refuseMcpClient = (d: Draft, userId: string, connectionId: string): void => {
  const { user, access, member } = withAccess(d, userId);
  const { clientId } = waitingRequest(access, connectionId, d.ctx.now);
  const refused = access.clients.filter((each) => each.clientId === clientId);
  d.putUser({
    ...user,
    mcpAccess: { ...access, clients: access.clients.filter((each) => each.clientId !== clientId), approvals: closeApprovals(access, (each) => each.clientId === clientId) },
    ...closing(user, refused, d.ctx.now),
  });
  for (const each of refused) d.emitMember('McpClientDisconnected', { ...member, connectionId: each.connectionId, cause: 'refused' });
};

/** One login of an AI client, from the token that the MCP server validated. */
export interface McpSignIn extends McpClientIdentity {
  readonly connectionId: string;
  /** `auth_time` of the token, in seconds: when the person signed in. */
  readonly signedInAt: number;
}

export type McpAdmission =
  | { readonly state: 'granted'; readonly familyId: string; readonly timeZone?: string }
  /** `approval_required`: the first hours of this client passed, and the person did not allow it (RN-IA-MCP-013). */
  | { readonly state: 'not_granted' | 'consent_required' | 'approval_required' | 'ended' };

/**
 * Whether this login comes in, on what is stored now (RN-IA-MCP-001, -002 and -004). A login of before the access is refused:
 * one that never called is in no list of closed connections. The seconds of `auth_time` count from their start, so a sign-in
 * in the very second of the grant is asked for again, and never the other way.
 *
 * A login that has not called yet is let in up to here: its first call is what makes the request to the person.
 */
export const admitMcpSignIn = (user: UserAccount | undefined, family: Family | undefined, signIn: McpSignIn, noticeVersion: number, now: Date): McpAdmission => {
  const access = user?.mcpAccess;
  const member = family?.members.find(({ memberId, userId }) => memberId === user?.memberId && userId === user?.userId);
  if (!user || !access || !family || user.block || family.block || member?.kind !== 'adult' || member.status !== 'active') return { state: 'not_granted' };
  const since = Date.parse(access.signInsSince ?? access.grantedAt);
  // Written so that a login with no time is refused too.
  if (!(signIn.signedInAt * 1000 >= since) || user.mcpClosedConnections?.some(({ connectionId }) => connectionId === signIn.connectionId)) return { state: 'ended' };
  if (user.mcpNotice?.version !== noticeVersion) return { state: 'consent_required' };
  const connection = access.clients.find(({ connectionId }) => connectionId === signIn.connectionId);
  if (connection) {
    const state = stateOf(access, connection, now);
    if (state === 'over') return { state: 'ended' };
    if (state === 'waiting') return { state: 'approval_required' };
  }
  return { state: 'granted', familyId: family.familyId, ...(user.mcpNotice.timeZone ? { timeZone: user.mcpNotice.timeZone } : {}) };
};

/** One of before this rule goes on as it was. One whose request is missing does not. */
const stateOf = (access: McpAccess, { clientId }: McpClientConnection, now: Date) => {
  if (clientId === undefined) return 'allowed';
  const approval = approvalOf(access, clientId);
  return approval ? approvalState(approval, now) : 'over';
};

export const isMcpClientKnown = (user: UserAccount | undefined, connectionId: string): boolean =>
  user?.mcpAccess?.clients.some((client) => client.connectionId === connectionId) ?? false;

/** The first call of a login puts the client in the list. The ones whose login is over leave, and so does the oldest of too many. */
export const connectMcpClient = (d: Draft, userId: string, signIn: McpSignIn): void => {
  const { user, access, member } = withAccess(d, userId);
  const { approvals, closed } = requestApproval(access, signIn, signIn.connectionId, d.ctx.now);
  const over = new Date(d.ctx.now.getTime() - CLOSED_CONNECTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const alive = access.clients.filter(({ connectedAt }) => connectedAt > over);
  const isEnded = ({ clientId }: McpClientConnection) => clientId !== undefined && closed.includes(clientId);
  const clients = [
    ...alive.filter((each) => !isEnded(each)),
    { connectionId: signIn.connectionId, clientId: signIn.clientId, name: signIn.clientName, connectedAt: new Date(signIn.signedInAt * 1000).toISOString() },
  ].sort((a, b) => (a.connectedAt < b.connectedAt ? -1 : 1));
  const dropped = [...alive.filter(isEnded), ...clients.slice(0, -MAX_CLIENTS)];
  d.putUser({ ...user, mcpAccess: { ...access, clients: clients.slice(-MAX_CLIENTS), approvals }, ...closing(user, dropped, d.ctx.now) });
  d.emitMember('McpClientConnected', { ...member, connectionId: signIn.connectionId });
};
