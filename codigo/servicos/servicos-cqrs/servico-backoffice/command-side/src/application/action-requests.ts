import { reauthRequired, type AdminCommand, type Approval, type Clock, type ConfirmationStore, type Session } from '@mfp/admin-kit/core';
import { NotFoundError } from '@mfp/service-kit/errors';
import type { RegisteredClient } from '../ports/backoffice.ts';

export interface ActionRequestDeps {
  readonly confirmations: ConfirmationStore;
  /** MCP clients registered in the pool, by app client. */
  readonly clients: Readonly<Record<string, RegisteredClient>>;
  readonly clock: Clock;
}

export interface ActionRequestInput {
  readonly requestId: string;
}

export interface ApprovedAction {
  readonly client: string;
  readonly expiresAt: string;
}

const gone = (): NotFoundError => new NotFoundError('Este pedido não vale mais.', 'action_request_not_found');

/** The confirmation of an MCP client that waits for the passkey. Of anyone else, or expired, it does not exist (RN-BKO-MCP-004). */
const waiting = async ({ confirmations, clock }: ActionRequestDeps, requestId: string, { operator }: Session) => {
  const found = await confirmations.find(requestId, operator.operatorId, clock.now());
  if (!found?.approval) throw gone();
  return { approval: found.approval, expiresAt: found.expiresAt };
};

const clientOf = ({ clients }: ActionRequestDeps, { clientId }: Approval): string => clients[clientId]?.name ?? 'Cliente MCP';

export const getActionRequest = (deps: ActionRequestDeps) => async ({ requestId }: ActionRequestInput, session: Session) => {
  const { approval, expiresAt } = await waiting(deps, requestId, session);
  const { operation, target, effect, reason, approved } = approval;
  return {
    requestId,
    client: clientOf(deps, approval),
    operation,
    target: { label: target.label ?? target.id },
    effect,
    reason: reason ?? null,
    approved,
    expiresAt: expiresAt.toISOString(),
  };
};

/** Approves that action only. The client still has to confirm it, and then the management API executes it. */
export const approveActionRequest = (deps: ActionRequestDeps): AdminCommand<ActionRequestInput, ApprovedAction> => ({
  async execute({ requestId }, session) {
    const { approval, expiresAt } = await waiting(deps, requestId, session);
    // Only the passkey approves, and one used before the request was for something else. The token has the time in whole seconds.
    if (!session.passkeyAt || session.passkeyAt.getTime() < Math.floor(approval.requestedAt.getTime() / 1000) * 1000) throw reauthRequired();
    if (!(await deps.confirmations.approve(requestId, session.operator.operatorId, deps.clock.now()))) throw gone();
    return { result: { client: clientOf(deps, approval), expiresAt: expiresAt.toISOString() } };
  },
});
