import { GetCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { CONFIRMATION_TTL_MS, type WaitlistEntry } from '../../../domain/waitlist-entry.ts';
import { ConcurrentChangeError, type EntryCommit, type EntryRemoval, type TokenKind, type WaitlistRepository } from '../../../ports/waitlist.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import type { DocumentClientLike } from './document-client.ts';

const entryKey = (entryId: string) => ({ PK: `ENTRY#${entryId}`, SK: 'ENTRY' });
const emailKey = (emailHash: string) => ({ PK: `EMAIL#${emailHash}`, SK: 'EMAIL' });
const tokenKey = (tokenHash: string) => ({ PK: `TOKEN#${tokenHash}`, SK: 'TOKEN' });

const seconds = (iso: string) => Math.floor(Date.parse(iso) / 1000);

const isTransactionCanceled = (error: unknown): boolean => error instanceof Error && error.name === 'TransactionCanceledException';

/**
 * Table `mfp-<env>-lista-de-espera-write` (ADR-0020, ADR-0037 §3), one `TransactWriteItems` per change:
 *   ENTRY#<entryId> / ENTRY        the entry (email, locale, status, nonces, token hashes, consent); TTL while pending
 *   EMAIL#<emailHash> / EMAIL      lookup by email; same TTL as the entry
 *   TOKEN#<tokenHash> / TOKEN      lookup by link token (confirm: TTL at link expiry; leave: TTL while pending)
 *   ENTRY#<entryId> / EVENT#<id>   outbox (TTL 90 days), relayed by the Pipe to the bus
 * A pending entry expires 7 days after the request (RN-LND-ESPERA-005); a confirmed one has no TTL (RN-LND-ESPERA-008).
 */
export class DynamoWaitlistRepository implements WaitlistRepository {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#table = tableName;
  }

  async #get(key: { PK: string; SK: string }): Promise<Record<string, unknown> | undefined> {
    const result = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: key, ConsistentRead: true }))) as {
      Item?: Record<string, unknown>;
    };
    return result.Item;
  }

  async findById(entryId: string): Promise<WaitlistEntry | undefined> {
    const item = await this.#get(entryKey(entryId));
    return item ? toEntry(item) : undefined;
  }

  async findByEmailHash(emailHash: string): Promise<WaitlistEntry | undefined> {
    const ref = await this.#get(emailKey(emailHash));
    return typeof ref?.entryId === 'string' ? this.findById(ref.entryId) : undefined;
  }

  async findByTokenHash(tokenHash: string): Promise<{ entry: WaitlistEntry; kind: TokenKind } | undefined> {
    const ref = await this.#get(tokenKey(tokenHash));
    if (typeof ref?.entryId !== 'string' || (ref.kind !== 'confirm' && ref.kind !== 'leave')) return undefined;
    const entry = await this.findById(ref.entryId);
    // A token item can outlive a replaced link or a deleted entry for a moment: it must still match the entry.
    if (!entry) return undefined;
    const matches = ref.kind === 'confirm' ? entry.confirmTokenHash === tokenHash : entry.leaveTokenHash === tokenHash;
    return matches ? { entry, kind: ref.kind } : undefined;
  }

  async save(commit: EntryCommit): Promise<void> {
    const { entry } = commit;
    const table = this.#table;
    const pending = entry.status === 'pending';
    const ttl = pending ? { expiresAt: seconds(entry.confirmationExpiresAt) } : {};
    const outbox = commit.events.map((event) => toOutboxItem(toCloudEvent(event, commit.meta), new Date()));
    // The confirmation link keeps answering "confirmed" until it expires, even after the confirmation.
    const confirmTtl = seconds(entry.requestedAt) + CONFIRMATION_TTL_MS / 1000;
    const items = [
      {
        Put: {
          TableName: table,
          Item: { ...entryKey(entry.entryId), entity: 'Entry', ...entry, ...ttl },
          ...(commit.expectedVersion === null
            ? { ConditionExpression: 'attribute_not_exists(PK)' }
            : { ConditionExpression: 'version = :expected', ExpressionAttributeValues: { ':expected': commit.expectedVersion } }),
        },
      },
      {
        Put: {
          TableName: table,
          Item: { ...emailKey(entry.emailHash), entity: 'EmailLookup', entryId: entry.entryId, ...ttl },
          // A new entry must not take an address another live entry holds (two signups at the same time). An expired
          // lookup does not count: the TTL deletes the entry and its lookup separately (up to days apart), and an
          // orphan lookup left behind must not block the address from signing up again.
          ...(commit.expectedVersion === null
            ? {
                ConditionExpression: 'attribute_not_exists(PK) OR entryId = :id OR expiresAt <= :now',
                ExpressionAttributeValues: { ':id': entry.entryId, ':now': seconds(entry.requestedAt) },
              }
            : {}),
        },
      },
      { Put: { TableName: table, Item: { ...tokenKey(entry.confirmTokenHash), entity: 'TokenLookup', entryId: entry.entryId, kind: 'confirm', expiresAt: confirmTtl } } },
      { Put: { TableName: table, Item: { ...tokenKey(entry.leaveTokenHash), entity: 'TokenLookup', entryId: entry.entryId, kind: 'leave', ...ttl } } },
      ...(commit.replacedConfirmTokenHash ? [{ Delete: { TableName: table, Key: tokenKey(commit.replacedConfirmTokenHash) } }] : []),
      ...outbox.map((Item) => ({ Put: { TableName: table, Item } })),
    ];
    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: items }));
    } catch (error) {
      if (isTransactionCanceled(error)) throw new ConcurrentChangeError();
      throw error;
    }
  }

  async remove(removal: EntryRemoval): Promise<void> {
    const { entry } = removal;
    const table = this.#table;
    const outbox = removal.events.map((event) => toOutboxItem(toCloudEvent(event, removal.meta), new Date()));
    // Only the lookup of this entry: a newer entry may already hold the address, and then its lookup stays untouched
    // (a conditional delete there would cancel the whole removal). The condition still guards a lookup taken over
    // between this read and the write; that race cancels and the caller retries.
    const lookup = await this.#get(emailKey(entry.emailHash));
    const ownsLookup = lookup?.entryId === entry.entryId;
    try {
      await this.#client.send(
      new TransactWriteCommand({
        TransactItems: [
          { Delete: { TableName: table, Key: entryKey(entry.entryId) } },
          ...(ownsLookup
            ? [
                {
                  Delete: {
                    TableName: table,
                    Key: emailKey(entry.emailHash),
                    ConditionExpression: 'entryId = :id',
                    ExpressionAttributeValues: { ':id': entry.entryId },
                  },
                },
              ]
            : []),
          { Delete: { TableName: table, Key: tokenKey(entry.confirmTokenHash) } },
          { Delete: { TableName: table, Key: tokenKey(entry.leaveTokenHash) } },
          ...outbox.map((Item) => ({ Put: { TableName: table, Item } })),
        ],
      }),
      );
    } catch (error) {
      if (isTransactionCanceled(error)) throw new ConcurrentChangeError();
      throw error;
    }
  }
}

const ENTRY_FIELDS = [
  'entryId',
  'emailHash',
  'email',
  'locale',
  'status',
  'confirmNonce',
  'confirmTokenHash',
  'leaveNonce',
  'leaveTokenHash',
  'consentTextVersion',
  'requestedAt',
  'confirmationExpiresAt',
  'confirmedAt',
  'sendDay',
  'sendsToday',
  'lastSentAt',
  'version',
] as const;

const toEntry = (item: Record<string, unknown>): WaitlistEntry =>
  Object.fromEntries(ENTRY_FIELDS.filter((field) => item[field] !== undefined).map((field) => [field, item[field]])) as unknown as WaitlistEntry;
