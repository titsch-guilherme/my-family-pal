import { BatchWriteCommand, GetCommand, QueryCommand, ScanCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import type { EventRelay } from '@mfp/service-kit/event-relay';
import type { CloudEvent } from '@mfp/contracts';
import type { Family, Invite, Member, UserAccount } from '../../../domain/model.ts';
import {
  ConcurrentUpdateError,
  type Commit,
  type IdentityRepository,
  type InviteLocation,
} from '../../../ports/identity-repository.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import type { DocumentClientLike } from './document-client.ts';
import { idempotencyItem } from './dynamo-idempotency-store.ts';

// Table `mfp-<env>-identidade-familia-write` (ADR-0020, 04-dados §3 "Chaves e isolamento por família"):
//   FAMILY#<familyId>     META                 family (version = optimistic concurrency of the aggregate)
//   FAMILY#<familyId>     MEMBER#<memberId>    member (GSI1: USER#<userId> / FAMILY#<familyId>)
//   FAMILY#<familyId>     INVITE#<inviteId>    invite (token only as hash)
//   FAMILY#<familyId>     EVENT#<ulid>         outbox (TTL 90 days)
//   FAMILY#<familyId>     REVEAL#<memberId>#<operatorId>  sensitive data open to an operator (TTL 30 min, dynamo-reveal-store.ts)
//   USER#<userId>         META                 account (familyId/memberId: one family per account)
//   USER#<userId>         EVENT#<ulid>         outbox of account events
//   INVITETOKEN#<hash>    REF                  where the invite of a token lives (strongly consistent lookup)
//   INVITEREF#<inviteId>  REF                  where an invite lives (scheduler: CMD-ExpireInvite)
//   IDEMP#<userId>#<key>  IDEMP                idempotency (TTL 24 h)

const familyKey = (familyId: string) => `FAMILY#${familyId}`;
const userKey = (userId: string) => ({ PK: `USER#${userId}`, SK: 'META' });
const tokenKey = (tokenHash: string) => ({ PK: `INVITETOKEN#${tokenHash}`, SK: 'REF' });
const inviteRefKey = (inviteId: string) => ({ PK: `INVITEREF#${inviteId}`, SK: 'REF' });

type Stored<T> = T & { PK: string; SK: string; entity: string; GSI1PK?: string; GSI1SK?: string; familyId?: string };

const strip = <T extends object>(item: Stored<T>, keep: ReadonlyArray<string> = []): T => {
  const copy: Record<string, unknown> = { ...item };
  for (const key of ['PK', 'SK', 'entity', 'GSI1PK', 'GSI1SK', 'familyId']) if (!keep.includes(key)) delete copy[key];
  return copy as T;
};

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

interface CancellationReason {
  readonly Code?: string;
}

/** DynamoDB limits: 100 actions in a TransactWriteItems, 25 in a BatchWriteItem. */
const BATCH_SIZE = 25;
const CLEANUP_ATTEMPTS = 5;

const isTransactionCanceled = (error: unknown): error is { CancellationReasons?: CancellationReason[] } =>
  error instanceof Error && error.name === 'TransactionCanceledException';

export class DynamoIdentityRepository implements IdentityRepository {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #now: () => Date;
  readonly #relay: EventRelay | undefined;

  constructor(client: DocumentClientLike, tableName: string, now: () => Date = () => new Date(), relay?: EventRelay) {
    this.#client = client;
    this.#table = tableName;
    this.#now = now;
    this.#relay = relay;
  }

  async #get<T>(Key: Record<string, string>): Promise<T | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key, ConsistentRead: true }))) as
      | { Item?: T }
      | undefined;
    return out?.Item;
  }

  async #query<T>(pk: string, skPrefix: string): Promise<T[]> {
    const items: T[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const out = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
          ExpressionAttributeValues: { ':pk': pk, ':sk': skPrefix },
          ConsistentRead: true,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: T[]; LastEvaluatedKey?: Record<string, unknown> } | undefined;
      items.push(...(out?.Items ?? []));
      start = out?.LastEvaluatedKey;
    } while (start);
    return items;
  }

  async getUser(userId: string): Promise<UserAccount | undefined> {
    const item = await this.#get<Stored<UserAccount>>(userKey(userId));
    return item ? strip(item, ['familyId']) : undefined;
  }

  async getFamily(familyId: string): Promise<Family | undefined> {
    if (!familyId) return undefined;
    const meta = await this.#get<Stored<Omit<Family, 'members' | 'invites'>>>({ PK: familyKey(familyId), SK: 'META' });
    if (!meta) return undefined;
    const members = await this.#query<Stored<Member>>(familyKey(familyId), 'MEMBER#');
    const invites = await this.#query<Stored<Invite>>(familyKey(familyId), 'INVITE#');
    const byCreation = (a: { createdAt: string }, b: { createdAt: string }) => a.createdAt.localeCompare(b.createdAt);
    return {
      ...strip(meta, ['familyId']),
      members: members.map((m) => strip<Member>(m)).sort(byCreation),
      invites: invites.map((i) => strip<Invite>(i)).sort(byCreation),
    };
  }

  async findInviteByTokenHash(tokenHash: string): Promise<InviteLocation | undefined> {
    const item = await this.#get<InviteLocation>(tokenKey(tokenHash));
    return item ? { familyId: item.familyId, inviteId: item.inviteId } : undefined;
  }

  async findInviteById(inviteId: string): Promise<InviteLocation | undefined> {
    const item = await this.#get<InviteLocation>(inviteRefKey(inviteId));
    return item ? { familyId: item.familyId, inviteId: item.inviteId } : undefined;
  }

  /**
   * Scan filtered to open invites past their validity (ISO dates compare as text). A sweep a few times a day over a
   * table of family-sized aggregates; if the table grows, a sparse index of open invites by `expiresAt` replaces it.
   */
  async listOverdueInvites(now: Date): Promise<InviteLocation[]> {
    const found: InviteLocation[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const out = (await this.#client.send(
        new ScanCommand({
          TableName: this.#table,
          FilterExpression: '#entity = :invite AND #status = :open AND #expiresAt <= :now',
          ExpressionAttributeNames: { '#entity': 'entity', '#status': 'status', '#expiresAt': 'expiresAt' },
          ExpressionAttributeValues: { ':invite': 'Invite', ':open': 'open', ':now': now.toISOString() },
          ProjectionExpression: 'familyId, inviteId',
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: InviteLocation[]; LastEvaluatedKey?: Record<string, unknown> } | undefined;
      for (const item of out?.Items ?? []) found.push({ familyId: item.familyId, inviteId: item.inviteId });
      start = out?.LastEvaluatedKey;
    } while (start);
    return found;
  }

  async commit({ before, change, meta, idempotency }: Commit): Promise<void> {
    const TableName = this.#table;
    const now = this.#now();
    const items: Array<Record<string, unknown>> = [];
    const put = (Item: Record<string, unknown>, condition?: { expr: string; values?: Record<string, unknown> }) =>
      items.push({
        Put: {
          TableName,
          Item,
          ...(condition ? { ConditionExpression: condition.expr } : {}),
          ...(condition?.values ? { ExpressionAttributeValues: condition.values } : {}),
        },
      });
    const del = (Key: Record<string, string>, condition?: { expr: string; values: Record<string, unknown> }) =>
      items.push({
        Delete: {
          TableName,
          Key,
          ...(condition ? { ConditionExpression: condition.expr, ExpressionAttributeValues: condition.values } : {}),
        },
      });
    const versionIs = (version: number | undefined) =>
      version === undefined ? { expr: 'attribute_not_exists(PK)' } : { expr: 'version = :v', values: { ':v': version } };

    // Invites are never removed from the aggregate, so a family with a long history has hundreds of invite items: the
    // transaction deletes the family (META under its version, members, accounts, outbox) and the invite items go after
    // it in batches (cr01 IDF-009). Without META nothing reaches them: GetFamily and AcceptInvite see no family.
    const afterwards: Array<Record<string, string>> = [];
    const writeFamily = (previous: Family | undefined, next: Family | null | undefined) => {
      if (next === null && previous) {
        const pk = familyKey(previous.familyId);
        del({ PK: pk, SK: 'META' }, { expr: 'version = :v', values: { ':v': previous.version } });
        for (const member of previous.members) del({ PK: pk, SK: `MEMBER#${member.memberId}` });
        for (const invite of previous.invites) {
          afterwards.push({ PK: pk, SK: `INVITE#${invite.inviteId}` }, tokenKey(invite.tokenHash), inviteRefKey(invite.inviteId));
        }
      } else if (next) {
        const family = next;
        const pk = familyKey(family.familyId);
        const { members, invites, ...metaFields } = family;
        put({ PK: pk, SK: 'META', entity: 'Family', ...metaFields }, versionIs(previous?.version));
        const oldMembers = new Map(previous?.members.map((m) => [m.memberId, m]));
        for (const member of members) {
          if (same(oldMembers.get(member.memberId), member)) continue;
          put({
            PK: pk,
            SK: `MEMBER#${member.memberId}`,
            entity: 'Member',
            familyId: family.familyId,
            ...member,
            ...(member.userId ? { GSI1PK: `USER#${member.userId}`, GSI1SK: pk } : {}),
          });
        }
        for (const old of previous?.members ?? []) {
          if (!members.some((m) => m.memberId === old.memberId)) del({ PK: pk, SK: `MEMBER#${old.memberId}` });
        }
        const oldInvites = new Map(previous?.invites.map((i) => [i.inviteId, i]));
        for (const invite of invites) {
          const old = oldInvites.get(invite.inviteId);
          if (same(old, invite)) continue;
          put({ PK: pk, SK: `INVITE#${invite.inviteId}`, entity: 'Invite', familyId: family.familyId, ...invite });
          if (!old) {
            const location = { familyId: family.familyId, inviteId: invite.inviteId };
            put({ ...tokenKey(invite.tokenHash), entity: 'InviteRef', ...location });
            put({ ...inviteRefKey(invite.inviteId), entity: 'InviteRef', ...location });
          }
        }
      }
    };
    // A family left in the same command goes in the same transaction (RF-IDF-CONVITE-013, cr01 IDF-006).
    for (const other of change.otherFamilies ?? []) writeFamily(other.before, other.after);
    writeFamily(before.family, change.family);

    for (const user of change.users) {
      put({ ...userKey(user.userId), entity: 'UserAccount', ...user }, versionIs(before.users.get(user.userId)?.version));
    }
    for (const userId of change.deletedUserIds) {
      del(userKey(userId), { expr: 'version = :v', values: { ':v': before.users.get(userId)?.version } });
    }
    const cloudEvents = change.events.map((event) => toCloudEvent(event, meta));
    change.events.forEach((event, i) => put({ ...toOutboxItem(event, cloudEvents[i] as CloudEvent, now) }));
    // An expired key may still be in the table (DynamoDB TTL deletes late): the read ignores it, so the write takes it over.
    put(idempotencyItem(idempotency), {
      expr: 'attribute_not_exists(PK) OR expiresAt <= :nowSeconds',
      values: { ':nowSeconds': Math.floor(now.getTime() / 1000) },
    });
    const idempotencyIndex = items.length - 1;

    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: items as never }));
    } catch (error) {
      if (isTransactionCanceled(error)) {
        const reasons = error.CancellationReasons ?? [];
        if (reasons[idempotencyIndex]?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
        if (reasons.some((reason) => reason.Code === 'ConditionalCheckFailed')) throw new ConcurrentUpdateError();
        // Two transactions on the same item at the same moment: DynamoDB cancels one with `TransactionConflict` and no
        // condition failed. It is a concurrent change like any other, retried on fresh state (it was an unhandled 500:
        // E2E journey 05 against dev, 2026-12-14, two changes to one workout in a row).
        if (reasons.some((reason) => reason.Code === 'TransactionConflict')) throw new ConcurrentUpdateError();
      }
      throw error;
    }
    await this.#relay?.publish(cloudEvents);
    await this.#deleteInBatches(afterwards);
  }

  /** Idempotent: deleting an item already gone is no error. Retries what DynamoDB leaves unprocessed. */
  async #deleteInBatches(keys: ReadonlyArray<Record<string, string>>): Promise<void> {
    for (let start = 0; start < keys.length; start += BATCH_SIZE) {
      let pending: unknown[] = keys.slice(start, start + BATCH_SIZE).map((Key) => ({ DeleteRequest: { Key } }));
      for (let attempt = 1; pending.length > 0; attempt += 1) {
        if (attempt > CLEANUP_ATTEMPTS) {
          throw new Error(`Family deleted, but ${pending.length} invite items were left after ${CLEANUP_ATTEMPTS} attempts.`);
        }
        const out = (await this.#client.send(new BatchWriteCommand({ RequestItems: { [this.#table]: pending as never } }))) as
          | { UnprocessedItems?: Record<string, unknown[]> }
          | undefined;
        pending = out?.UnprocessedItems?.[this.#table] ?? [];
        if (pending.length > 0) await new Promise((resolve) => setTimeout(resolve, 50 * 2 ** attempt));
      }
    }
  }
}
