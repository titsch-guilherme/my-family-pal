import { ConflictError } from '@mfp/service-kit/errors';
import { NO_FAMILY, type AnyDomainEvent, type EventDataMap, type EventName } from './events.ts';
import type { Family, Member, UserAccount } from './model.ts';

/** Clock and id source of one command (injected; the domain does no I/O). */
export interface Ctx {
  readonly now: Date;
  readonly newId: () => string;
}

/** What a command changed, ready for one atomic commit (state + outbox + idempotency). */
export interface Change {
  /** `undefined`: family untouched; `null`: family deleted. */
  readonly family: Family | null | undefined;
  readonly users: ReadonlyArray<UserAccount>;
  readonly deletedUserIds: ReadonlyArray<string>;
  readonly events: ReadonlyArray<AnyDomainEvent>;
  /**
   * Families the command finished with before moving on to `family` (leave the current family and accept an invite in
   * the same transaction, RF-IDF-CONVITE-013, cr01 IDF-006): `after` is the new state, `null` when it was deleted.
   */
  readonly otherFamilies?: ReadonlyArray<{ readonly before: Family; readonly after: Family | null }>;
}

/**
 * Working copy of the state a command reads (one family and the accounts of its members). Rules mutate
 * the draft; `change()` returns only what differs, with the versions bumped once.
 */
export class Draft {
  readonly ctx: Ctx;
  #originalFamily: Family | undefined;
  #family: Family | null | undefined;
  #familyChanged = false;
  readonly #originalUsers: ReadonlyMap<string, UserAccount>;
  readonly #users: Map<string, UserAccount>;
  readonly #changedUsers = new Set<string>();
  readonly #deletedUsers = new Set<string>();
  readonly #events: AnyDomainEvent[] = [];
  readonly #otherFamilies: Array<{ before: Family; after: Family | null }> = [];

  constructor(ctx: Ctx, family: Family | undefined, users: ReadonlyMap<string, UserAccount>) {
    this.ctx = ctx;
    this.#originalFamily = family;
    this.#family = family;
    this.#originalUsers = users;
    this.#users = new Map(users);
  }

  get now(): string {
    return this.ctx.now.toISOString();
  }

  /** The family, if it exists (and was not deleted by this command). */
  get family(): Family | undefined {
    return this.#family ?? undefined;
  }

  user(userId: string): UserAccount | undefined {
    return this.#deletedUsers.has(userId) ? undefined : this.#users.get(userId);
  }

  /** The acting account; every command but registration needs it. */
  requireUser(userId: string): UserAccount {
    const user = this.user(userId);
    if (!user) throw new ConflictError('The account has not been created yet (accept the terms on first access).', 'account-not-registered');
    return user;
  }

  setFamily(family: Family | null): void {
    this.#family = family;
    this.#familyChanged = true;
  }

  updateFamily(update: (family: Family) => Family): Family {
    const current = this.#family;
    if (!current) throw new Error('updateFamily without a family');
    const next = update(current);
    this.setFamily(next);
    return next;
  }

  updateMember(memberId: string, update: (member: Member) => Member): void {
    this.updateFamily((family) => ({
      ...family,
      members: family.members.map((member) => (member.memberId === memberId ? update(member) : member)),
    }));
  }

  removeMember(memberId: string): void {
    this.updateFamily((family) => ({ ...family, members: family.members.filter((m) => m.memberId !== memberId) }));
  }

  putUser(user: UserAccount): void {
    this.#users.set(user.userId, user);
    this.#changedUsers.add(user.userId);
    this.#deletedUsers.delete(user.userId);
  }

  deleteUser(userId: string): void {
    this.#deletedUsers.add(userId);
    this.#changedUsers.delete(userId);
  }

  /**
   * The account leaves its family (removed, left, unlinked, family deleted). `removedFrom`: the family's name, only
   * when someone else removed the person, who is told about it (RF-IDF-FAMILIA-006 C01).
   */
  detachUser(userId: string | undefined, removedFrom?: string): void {
    if (!userId) return;
    const user = this.user(userId);
    if (!user) return;
    const { familyId: _family, memberId: _member, mcpAccess: _access, mcpNotice: _notice, mcpAccessHistory: _history, ...rest } = user;
    this.putUser(removedFrom === undefined ? rest : { ...rest, removedFromFamilyName: removedFrom });
  }

  attachUser(userId: string, familyId: string, memberId: string): void {
    const { removedFromFamilyName: _removed, ...user } = this.requireUser(userId);
    this.putUser({ ...user, familyId, memberId });
  }

  emitFamily<N extends EventName>(type: N, data: EventDataMap[N]): void {
    const family = this.#family ?? this.#originalFamily;
    if (!family) throw new Error(`${type} without a family`);
    this.#push(type, data, family.familyId, `family/${family.familyId}`, family.familyId);
  }

  /** About a member of a family the command may not have read. `actor`: when it is not who sent the command. */
  emitMember<N extends EventName>(type: N, data: EventDataMap[N] & { readonly familyId: string }, actor?: 'system'): void {
    this.#push(type, data, data.familyId, `family/${data.familyId}`, data.familyId, actor);
  }

  emitUser<N extends EventName>(type: N, data: EventDataMap[N], userId: string): void {
    this.#push(type, data, userId, `user/${userId}`, NO_FAMILY);
  }

  #push<N extends EventName>(type: N, data: EventDataMap[N], aggregateId: string, subject: string, familyId: string, actor?: 'system'): void {
    this.#events.push({
      type,
      major: 1,
      eventId: this.ctx.newId(),
      subject,
      aggregateId,
      familyId,
      occurredAt: this.now,
      data,
      ...(actor ? { actor } : {}),
    } as AnyDomainEvent);
  }

  /**
   * Closes the work on the current family, kept for the same commit, and goes on with another one (RF-IDF-CONVITE-013):
   * the accounts and the events carry over, so one transaction leaves a family and joins the next.
   */
  moveTo(family: Family | undefined): void {
    const done = this.#familyChange();
    if (done !== undefined && this.#originalFamily) this.#otherFamilies.push({ before: this.#originalFamily, after: done });
    this.#originalFamily = family;
    this.#family = family;
    this.#familyChanged = false;
  }

  #familyChange(): Family | null | undefined {
    if (!this.#familyChanged) return undefined;
    return this.#family === null
      ? this.#originalFamily
        ? null
        : undefined
      : this.#family
        ? { ...this.#family, version: (this.#originalFamily?.version ?? 0) + 1 }
        : undefined;
  }

  change(): Change {
    const family = this.#familyChange();
    const users = [...this.#changedUsers].map((userId) => {
      const user = this.#users.get(userId) as UserAccount;
      return { ...user, version: (this.#originalUsers.get(userId)?.version ?? 0) + 1 };
    });
    const deletedUserIds = [...this.#deletedUsers].filter((userId) => this.#originalUsers.has(userId));
    return {
      family,
      users,
      deletedUserIds,
      events: [...this.#events],
      ...(this.#otherFamilies.length > 0 ? { otherFamilies: [...this.#otherFamilies] } : {}),
    };
  }
}
