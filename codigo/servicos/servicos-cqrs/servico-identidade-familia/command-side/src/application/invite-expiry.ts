import type { Clock, IdentityRepository } from '../ports/identity-repository.ts';

export interface SweepResult {
  readonly found: number;
  readonly expired: number;
  readonly failed: number;
}

/**
 * The scheduler of CMD-ExpireInvite (RF-IDF-CONVITE-005, RN-IDF-CONVITE-012): finds the open invites past their
 * validity and expires each one, so EVT-InviteExpired goes out and a dependent's pending link goes back to none
 * (cr01 IDF-007). One failure does not stop the others; the next run takes what is left (the command is idempotent).
 */
export const createInviteExpirySweep =
  (deps: { repo: IdentityRepository; clock: Clock; expire: (inviteId: string) => Promise<unknown> }) =>
  async (): Promise<SweepResult> => {
    const overdue = await deps.repo.listOverdueInvites(deps.clock.now());
    let expired = 0;
    let failed = 0;
    for (const { inviteId } of overdue) {
      try {
        const output = (await deps.expire(inviteId)) as { result?: { expired?: boolean } } | undefined;
        if (output?.result?.expired) expired += 1;
      } catch {
        failed += 1;
      }
    }
    return { found: overdue.length, expired, failed };
  };
