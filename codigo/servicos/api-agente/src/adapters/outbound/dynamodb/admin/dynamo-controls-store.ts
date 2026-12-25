import { BatchWriteCommand, GetCommand, QueryCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import type { IdempotencyRecord } from '@mfp/service-kit';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import type { CapException, Pause } from '../../../../domain/team-controls.ts';
import type { ControlChange, ControlsStore, ExceptionChange } from '../../../../ports/admin/controls-store.ts';
import type { TeamControls, TeamControlsEraser, TeamControlsReader } from '../../../../ports/team-controls.ts';
import type { DocumentClientLike } from '../document-client.ts';
import { forgetFamilyName } from '../family-name.ts';
import { changePut, idempotencyPut } from './dynamo-settings-store.ts';

const EXCEPTIONS = 'SETTINGS#EXCEPTIONS';
const PAUSES = 'SETTINGS#PAUSES';

type Key = { readonly PK: string; readonly SK: string };

const exceptionKey = (familyId: string): Key => ({ PK: EXCEPTIONS, SK: `FAMILY#${familyId}` });
const pauseKey = ({ scope, familyId, userId }: Pick<Pause, 'scope' | 'familyId' | 'userId'>): Key => ({ PK: PAUSES, SK: scope === 'family' ? `FAMILY#${familyId}` : `USER#${userId}` });

const withoutKey = <T>({ PK: _pk, SK: _sk, ...record }: T & Key): T => record as T;

/**
 * In the table of the agent, one item each, removed when the team or the date ends them:
 * - exceptions to the cap: `PK=SETTINGS#EXCEPTIONS`, `SK=FAMILY#<familyId>`;
 * - pauses: `PK=SETTINGS#PAUSES`, `SK=FAMILY#<familyId>` or `USER#<userId>`.
 */
export class DynamoControlsStore implements ControlsStore, TeamControlsReader, TeamControlsEraser {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  async controlsOf(familyId: string, userId: string): Promise<TeamControls> {
    const [exception, ...pauses] = await Promise.all([
      this.exceptionOf(familyId),
      this.pauseOf({ scope: 'family', familyId, userId: null }),
      this.pauseOf({ scope: 'user', familyId, userId }),
    ]);
    return { exception, pauses: pauses.filter((pause) => pause !== undefined) };
  }

  exceptions(): Promise<readonly CapException[]> {
    return this.#all<CapException>(EXCEPTIONS);
  }

  exceptionOf(familyId: string): Promise<CapException | undefined> {
    return this.#get<CapException>(exceptionKey(familyId));
  }

  setException(exception: CapException, change: ExceptionChange): Promise<boolean> {
    return this.#write(exceptionKey(exception.familyId), exception, change, [changePut(this.#tableName, change.changeId, change.entry)]);
  }

  removeException(change: ExceptionChange & { readonly previous: CapException }): Promise<boolean> {
    return this.#write(exceptionKey(change.previous.familyId), undefined, change, [changePut(this.#tableName, change.changeId, change.entry)]);
  }

  pauses(): Promise<readonly Pause[]> {
    return this.#all<Pause>(PAUSES);
  }

  pauseOf(target: Pick<Pause, 'scope' | 'familyId' | 'userId'>): Promise<Pause | undefined> {
    return this.#get<Pause>(pauseKey(target));
  }

  setPause(pause: Pause, change: ControlChange<Pause>): Promise<boolean> {
    return this.#write(pauseKey(pause), pause, change);
  }

  removePause(change: ControlChange<Pause> & { readonly previous: Pause }): Promise<boolean> {
    return this.#write(pauseKey(change.previous), undefined, change);
  }

  forgetUser(userId: string): Promise<void> {
    return this.#erase([{ PK: PAUSES, SK: `USER#${userId}` }]);
  }

  async forgetFamily(familyId: string): Promise<void> {
    await this.#erase([exceptionKey(familyId), { PK: PAUSES, SK: `FAMILY#${familyId}` }]);
    const ofItsPeople = (await this.pauses()).filter((pause) => pause.familyId === familyId);
    await Promise.all(ofItsPeople.map((pause) => forgetFamilyName(this.#client, this.#tableName, pauseKey(pause), familyId)));
  }

  async #erase(keys: readonly Key[]): Promise<void> {
    const requests = keys.map((key) => ({ DeleteRequest: { Key: key } }));
    const { UnprocessedItems } = (await this.#client.send(new BatchWriteCommand({ RequestItems: { [this.#tableName]: requests } }))) as { UnprocessedItems?: Record<string, unknown[]> };
    if ((UnprocessedItems?.[this.#tableName]?.length ?? 0) > 0) throw new Error('Controls left to erase.');
  }

  async #get<T>(key: Key): Promise<T | undefined> {
    const { Item } = (await this.#client.send(new GetCommand({ TableName: this.#tableName, Key: key, ConsistentRead: true }))) as { Item?: T & Key };
    return Item && withoutKey(Item);
  }

  async #all<T>(partition: string): Promise<readonly T[]> {
    const items: T[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#tableName,
          KeyConditionExpression: 'PK = :pk',
          ExpressionAttributeValues: { ':pk': partition },
          ConsistentRead: true,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: Array<T & Key>; LastEvaluatedKey?: Record<string, unknown> };
      items.push(...(page.Items ?? []).map(withoutKey<T>));
      start = page.LastEvaluatedKey;
    } while (start);
    return items;
  }

  /** Without `next`, the record is removed. */
  async #write(
    key: Key,
    next: CapException | Pause | undefined,
    { previous, idempotency }: { readonly previous: { readonly setAt: string } | undefined; readonly idempotency: IdempotencyRecord },
    history: readonly ReturnType<typeof changePut>[] = [],
  ): Promise<boolean> {
    const TableName = this.#tableName;
    const condition = previous
      ? { ConditionExpression: 'setAt = :setAt', ExpressionAttributeValues: { ':setAt': previous.setAt } }
      : { ConditionExpression: 'attribute_not_exists(PK)' };
    try {
      await this.#client.send(
        new TransactWriteCommand({
          TransactItems: [next ? { Put: { TableName, Item: { ...key, ...next }, ...condition } } : { Delete: { TableName, Key: key, ...condition } }, idempotencyPut(TableName, idempotency), ...history],
        }),
      );
      return true;
    } catch (error) {
      if ((error as Error).name !== 'TransactionCanceledException') throw error;
      const [recordReason, idempotencyReason] = (error as { CancellationReasons?: ReadonlyArray<{ Code?: string }> }).CancellationReasons ?? [];
      if (idempotencyReason?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
      if (recordReason?.Code === 'ConditionalCheckFailed' || recordReason?.Code === 'TransactionConflict') return false;
      throw error;
    }
  }
}
