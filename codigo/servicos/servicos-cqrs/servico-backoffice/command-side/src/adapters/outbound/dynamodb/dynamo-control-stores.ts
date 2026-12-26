import { randomUUID } from 'node:crypto';
import { DeleteCommand, GetCommand, PutCommand, UpdateCommand, type GetCommandOutput, type UpdateCommandOutput } from '@aws-sdk/lib-dynamodb';
import { DynamoCallCounter, DynamoConfirmationStore, DynamoConnectionStore, type AwsClientLike } from '@mfp/admin-kit/aws';
import type { IdempotencyRecord } from '@mfp/service-kit';
import { ConflictError } from '@mfp/service-kit/errors';
import type { ControlStores } from '../../../ports/backoffice.ts';

/** Longer than the function's timeout: a holder that died frees the lock by itself. */
const LOCK_TTL_MS = 30_000;

const seconds = (date: Date): number => Math.floor(date.getTime() / 1000);
const conditionFailed = (error: unknown): boolean => error instanceof Error && error.name === 'ConditionalCheckFailedException';

/**
 * Table `mfp-<env>-backoffice-control`: the state of the management API itself (confirmations, calls of each operator, idempotency, last access and
 * the lock of the administrators). `expiresAt` is the TTL, in seconds; the conditions check it too, because DynamoDB
 * deletes late.
 */
export const createDynamoControlStores = (client: AwsClientLike, table: string, now: () => Date = () => new Date()): ControlStores => {
  const get = async (pk: string): Promise<Record<string, unknown> | undefined> =>
    ((await client.send(new GetCommand({ TableName: table, Key: { PK: pk }, ConsistentRead: true }))) as GetCommandOutput).Item;
  const put = (item: Record<string, unknown>) => client.send(new PutCommand({ TableName: table, Item: item }));

  return {
    activity: {
      async get(operatorId) {
        const item = await get(`ACTIVITY#${operatorId}`);
        return item ? { lastAccessAt: new Date(item.lastAccessAt as string), passkeys: (item.passkeys as number | undefined) ?? 0 } : undefined;
      },
      async note(operatorId, { lastAccessAt, passkeys }) {
        const { Attributes: before } = (await client.send(
          new UpdateCommand({
            TableName: table,
            Key: { PK: `ACTIVITY#${operatorId}` },
            ReturnValues: 'ALL_OLD',
            UpdateExpression: passkeys === undefined ? 'SET lastAccessAt = :at' : 'SET lastAccessAt = :at, passkeys = :passkeys',
            ExpressionAttributeValues: { ':at': lastAccessAt.toISOString(), ...(passkeys === undefined ? {} : { ':passkeys': passkeys }) },
          }),
        )) as UpdateCommandOutput;
        return (before?.passkeys as number | undefined) ?? 0;
      },
      async forgetPasskeys(operatorId) {
        try {
          await client.send(
            new UpdateCommand({
              TableName: table,
              Key: { PK: `ACTIVITY#${operatorId}` },
              UpdateExpression: 'SET passkeys = :none',
              // Who never opened a session has nothing noted, and an item without the last access would be broken.
              ConditionExpression: 'attribute_exists(PK)',
              ExpressionAttributeValues: { ':none': 0 },
            }),
          );
        } catch (error) {
          if (!conditionFailed(error)) throw error;
        }
      },
    },
    calls: new DynamoCallCounter(client, table),
    confirmations: new DynamoConfirmationStore(client, table),
    connections: new DynamoConnectionStore(client, table),
    adminLock: {
      async run(work) {
        const key = { PK: 'LOCK#admins' };
        const owner = randomUUID();
        const at = now();
        try {
          await client.send(
            new PutCommand({
              TableName: table,
              Item: { ...key, owner, expiresAt: seconds(new Date(at.getTime() + LOCK_TTL_MS)) },
              ConditionExpression: 'attribute_not_exists(PK) OR expiresAt < :now',
              ExpressionAttributeValues: { ':now': seconds(at) },
            }),
          );
        } catch (error) {
          if (conditionFailed(error)) throw new ConflictError('Outra mudança de operadores está em andamento. Tente de novo.', 'operators_busy');
          throw error;
        }
        try {
          return await work();
        } finally {
          // Best effort: the outcome of the work is what matters, and the lock expires.
          await client
            .send(new DeleteCommand({ TableName: table, Key: key, ConditionExpression: '#owner = :owner', ExpressionAttributeNames: { '#owner': 'owner' }, ExpressionAttributeValues: { ':owner': owner } }))
            .catch(() => undefined);
        }
      },
    },
    idempotency: {
      mode: 'after-response',
      async find(scope, key) {
        const record = (await get(`IDEMPOTENCY#${scope}#${key}`))?.record as IdempotencyRecord | undefined;
        return record && record.expiresAt > seconds(now()) ? record : undefined;
      },
      async save(record) {
        await put({ PK: `IDEMPOTENCY#${record.scope}#${record.key}`, record, expiresAt: record.expiresAt });
      },
    },
  };
};
