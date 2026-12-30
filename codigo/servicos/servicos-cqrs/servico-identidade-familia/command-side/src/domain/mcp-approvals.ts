import { NotFoundError } from '@mfp/service-kit/errors';
import type { McpAccess, McpClientApproval } from './model.ts';

// Which AI clients the person allowed (RN-IA-MCP-013, ADR-0093). It is of the client, not of the login: signing in again by
// a client that was allowed asks nothing.

const HOUR = 60 * 60 * 1000;
/** A new client works without an answer for this long after the sign-in, once. */
export const GRACE_HOURS = 24;
/** After that it waits this long for the answer, stopped. */
export const WAITING_DAYS = 7;
const MAX_WAITING = 5;
/** Kept so that a client that was refused or disconnected does not get the first hours again. */
const MAX_CLOSED = 50;

export type McpApprovalState = 'allowed' | 'grace' | 'waiting' | 'over';

/** The client of a login, as the MCP server tells it. */
export interface McpClientIdentity {
  readonly clientId: string;
  readonly clientName: string;
  readonly site?: string | undefined;
}

export const approvalOf = (access: McpAccess, clientId: string): McpClientApproval | undefined => access.approvals?.find((each) => each.clientId === clientId);

export const approvalState = ({ status, requestedAt, worksUntil }: McpClientApproval, now: Date): McpApprovalState => {
  if (status !== 'waiting') return status === 'allowed' ? 'allowed' : 'over';
  const since = Date.parse(worksUntil ?? requestedAt);
  if (worksUntil !== undefined && now.getTime() < since) return 'grace';
  return now.getTime() < since + WAITING_DAYS * 24 * HOUR ? 'waiting' : 'over';
};

/** What changes in the access: the connections of `closed` have to end with it. */
export interface McpApprovalChange {
  readonly approvals: ReadonlyArray<McpClientApproval>;
  readonly closed: ReadonlyArray<string>;
}

const kept = (approvals: ReadonlyArray<McpClientApproval>): ReadonlyArray<McpClientApproval> => {
  const closed = approvals.filter(({ status }) => status === 'closed').slice(0, -MAX_CLOSED);
  return approvals.filter((each) => !closed.includes(each));
};

export const closeApprovals = (access: McpAccess, isClosed: (approval: McpClientApproval) => boolean): ReadonlyArray<McpClientApproval> =>
  kept((access.approvals ?? []).map((each) => (isClosed(each) ? { ...each, status: 'closed' as const } : each)));

/**
 * The first call of a login: nothing for a client that already waits or was allowed, or a new request to the person.
 *
 * The first hours count from the sign-in and not from this call: one click can sign in many clients, and whoever registered
 * them would use one a day.
 */
export const requestApproval = (access: McpAccess, { clientId, clientName, site }: McpClientIdentity, { connectionId, signedInAt }: { readonly connectionId: string; readonly signedInAt: number }, now: Date): McpApprovalChange => {
  const before = approvalOf(access, clientId);
  if (before && approvalState(before, now) !== 'over') return { approvals: access.approvals ?? [], closed: [] };
  const worksUntil = Math.min(signedInAt * 1000, now.getTime()) + GRACE_HOURS * HOUR;
  const request: McpClientApproval = {
    clientId,
    connectionId,
    name: clientName,
    ...(site ? { site } : {}),
    requestedAt: now.toISOString(),
    ...(before || worksUntil <= now.getTime() ? {} : { worksUntil: new Date(worksUntil).toISOString() }),
    status: 'waiting',
  };
  const others = (access.approvals ?? []).filter((each) => each !== before);
  const dropped = others.filter(({ status }) => status === 'waiting').slice(0, -(MAX_WAITING - 1));
  return {
    approvals: kept([...others.map((each) => (dropped.includes(each) ? { ...each, status: 'closed' as const } : each)), request]),
    closed: [...dropped.map((each) => each.clientId), ...(before ? [clientId] : [])],
  };
};

/** The request that the person answers. One that is over is no longer on the screen. */
export const waitingRequest = (access: McpAccess, connectionId: string, now: Date): McpClientApproval => {
  const found = access.approvals?.find((each) => each.connectionId === connectionId && each.status === 'waiting');
  if (!found || approvalState(found, now) === 'over') throw new NotFoundError('Request of an AI client not found.', 'mcp-request-not-found');
  return found;
};
