import type { CloudEvent } from '@mfp/contracts';
import type { Family, UserAccount } from '../../../domain/model.ts';
import {
  ConcurrentUpdateError,
  type Commit,
  type IdentityRepository,
  type InviteLocation,
} from '../../../ports/identity-repository.ts';
import { toCloudEvent } from '../outbox/cloud-event.ts';

/** In-memory adapter (tests and the `memory` local profile): same checks as DynamoDB, one "transaction" per commit. */
export class MemoryIdentityRepository implements IdentityRepository {
  readonly families = new Map<string, Family>();
  readonly users = new Map<string, UserAccount>();
  readonly tokens = new Map<string, InviteLocation>();
  readonly invites = new Map<string, InviteLocation>();
  readonly outbox: CloudEvent[] = [];
  /** Test hook: runs before the version checks of the next commit (simulates a concurrent writer). */
  beforeNextCommit: (() => void) | undefined;

  getUser(userId: string): Promise<UserAccount | undefined> {
    return Promise.resolve(this.users.get(userId));
  }

  getFamily(familyId: string): Promise<Family | undefined> {
    return Promise.resolve(familyId ? this.families.get(familyId) : undefined);
  }

  findInviteByTokenHash(tokenHash: string): Promise<InviteLocation | undefined> {
    return Promise.resolve(this.tokens.get(tokenHash));
  }

  findInviteById(inviteId: string): Promise<InviteLocation | undefined> {
    return Promise.resolve(this.invites.get(inviteId));
  }

  listOverdueInvites(now: Date): Promise<InviteLocation[]> {
    return Promise.resolve(
      [...this.families.values()].flatMap((family) =>
        family.invites
          .filter((invite) => invite.status === 'open' && new Date(invite.expiresAt).getTime() <= now.getTime())
          .map((invite) => ({ familyId: family.familyId, inviteId: invite.inviteId })),
      ),
    );
  }

  commit({ before, change, meta }: Commit): Promise<void> {
    const hook = this.beforeNextCommit;
    this.beforeNextCommit = undefined;
    hook?.();

    // A family left in the same command is checked and written with the main one (RF-IDF-CONVITE-013, cr01 IDF-006).
    const families = [...(change.otherFamilies ?? []), { before: before.family, after: change.family }];
    for (const { before: previous, after } of families) {
      if (after === undefined) continue;
      const familyId = after?.familyId ?? previous?.familyId ?? '';
      if (this.families.get(familyId)?.version !== previous?.version) return Promise.reject(new ConcurrentUpdateError());
    }
    for (const userId of [...change.users.map((u) => u.userId), ...change.deletedUserIds]) {
      if (this.users.get(userId)?.version !== before.users.get(userId)?.version) {
        return Promise.reject(new ConcurrentUpdateError());
      }
    }

    for (const { before: previous, after } of families) {
      if (after === null && previous) {
        const familyId = previous.familyId;
        this.families.delete(familyId);
        for (const [hash, location] of this.tokens) if (location.familyId === familyId) this.tokens.delete(hash);
        for (const [id, location] of this.invites) if (location.familyId === familyId) this.invites.delete(id);
      } else if (after) {
        const familyId = after.familyId;
        this.families.set(familyId, after);
        for (const invite of after.invites) {
          this.tokens.set(invite.tokenHash, { familyId, inviteId: invite.inviteId });
          this.invites.set(invite.inviteId, { familyId, inviteId: invite.inviteId });
        }
      }
    }
    for (const user of change.users) this.users.set(user.userId, user);
    for (const userId of change.deletedUserIds) this.users.delete(userId);
    for (const event of change.events) this.outbox.push(toCloudEvent(event, meta));
    return Promise.resolve();
  }
}
