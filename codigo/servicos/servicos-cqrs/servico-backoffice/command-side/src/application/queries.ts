import type { Clock, Operator, OperatorStatus, Session } from '@mfp/admin-kit/core';
import { inviteExpiresAt } from '../domain/operator.ts';
import type { ActivityStore, OperatorActivity, OperatorReader, PasskeyCounter } from '../ports/backoffice.ts';
import { teamOf } from './team.ts';

export interface QueryDeps {
  readonly operators: OperatorReader;
  readonly passkeys: PasskeyCounter;
  readonly activity: ActivityStore;
  readonly clock: Clock;
}

const PAGE_SIZE = 50;

/** Shape of an operator in the contracts. */
const view = (operator: Operator, activity: OperatorActivity | undefined) => ({
  operatorId: operator.operatorId,
  name: operator.name,
  email: operator.email,
  roles: operator.roles,
  status: operator.status,
  // Whoever has an invitation pending registers the factors from zero: what was noted is from the account it replaced.
  factors: { passkeys: operator.status === 'invited' ? 0 : (activity?.passkeys ?? 0), totp: operator.totp },
  lastAccessAt: activity?.lastAccessAt.toISOString() ?? null,
  invitedAt: operator.invitedAt?.toISOString() ?? null,
  inviteExpiresAt: operator.invitedAt ? inviteExpiresAt(operator.invitedAt).toISOString() : null,
});

/** The operator of the token. Every client calls it when a session opens, so it also notes the access and the passkeys. */
export const getMyOperator =
  ({ passkeys, activity, clock }: QueryDeps) =>
  async (session: Session, accessToken: string) => {
    const now = clock.now();
    const { operatorId } = session.operator;
    // Only the token of the web may ask Cognito for the passkeys: the one of an AI client has no access to the account.
    // It writes only the access: the zero it read could erase what the dashboard counts meanwhile, and lock the client out.
    const isWeb = session.channel === 'web';
    const counted = isWeb ? await passkeys.count(accessToken) : ((await activity.get(operatorId))?.passkeys ?? 0);
    await activity.note(operatorId, { lastAccessAt: now, ...(isWeb ? { passkeys: counted } : {}) });
    const current = { lastAccessAt: now, passkeys: counted };
    return {
      operator: view(session.operator, current),
      channel: session.channel,
      recentPasskeyUntil: session.recentUntil > now ? session.recentUntil.toISOString() : null,
      sessionExpiresAt: session.expiresAt.toISOString(),
    };
  };

export interface ListOperators {
  readonly status?: OperatorStatus;
  readonly cursor?: string;
}

/** The team is small: the pool is read whole and paged here, by `operatorId`, so the cursor is the last one shown. */
export const listOperators =
  ({ operators, activity }: QueryDeps) =>
  async ({ status, cursor }: ListOperators, session: Session) => {
    const after = cursor ? Buffer.from(cursor, 'base64url').toString('utf8') : '';
    const matching = (await teamOf(operators, session).list())
      .filter((o) => (!status || o.status === status) && o.operatorId > after)
      .sort((a, b) => (a.operatorId < b.operatorId ? -1 : 1));
    const page = matching.slice(0, PAGE_SIZE);
    const last = page.at(-1);
    return {
      items: await Promise.all(page.map(async (o) => view(o, await activity.get(o.operatorId)))),
      nextCursor: last && matching.length > PAGE_SIZE ? Buffer.from(last.operatorId, 'utf8').toString('base64url') : null,
    };
  };
