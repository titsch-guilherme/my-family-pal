import type { ActionRequests, ApprovalOutcome, PendingApprovalStore } from '../domain/action-request.ts';

export interface ApproveAction {
  /** `sign-in-needed`: the approval waits for the passkey, and `resume` finishes it. */
  approve(id: string): Promise<ApprovalOutcome>;
  /** Only finishes what the operator approved in this tab: a link alone never approves. `null` when nothing waited. */
  resume(id: string): Promise<ApprovalOutcome> | null;
}

export function createApproveAction({ requests, pending }: { readonly requests: ActionRequests; readonly pending: PendingApprovalStore }): ApproveAction {
  return {
    async approve(id) {
      const outcome = await requests.approve(id);
      if (outcome === 'sign-in-needed') pending.save(id);
      return outcome;
    },
    // Taken even when it is for another request: what the operator gave up on must not be approved later.
    resume: (id) => (pending.take() === id ? requests.approve(id) : null),
  };
}
