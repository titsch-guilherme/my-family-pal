import { GetCommand, UpdateCommand, type GetCommandOutput, type UpdateCommandOutput } from '@aws-sdk/lib-dynamodb';
import type { Connection, ConnectionStore } from '../ports.ts';
import { SESSION_TTL_MS, sessionIsOpen } from '../session.ts';
import type { AwsClientLike } from './clients.ts';

const CONNECTION = 'C#';
const REVOKED = 'R#';
const keyOf = (operatorId: string) => ({ PK: `CONNECTIONS#${operatorId}` });

type Item = Omit<Connection, 'id' | 'operatorId' | 'connectedAt' | 'lastUsedAt'> & { readonly connectedAt: string; readonly lastUsedAt: string };

const expiryFrom = (at: Date): number => Math.ceil((at.getTime() + SESSION_TTL_MS) / 1000);

const openIn = (saved: Record<string, unknown> = {}, operatorId: string, now: Date): ReadonlyArray<Connection> => {
  const signedOutAt = (saved.signedOutAt as string | undefined) ?? '';
  return Object.entries(saved).flatMap(([name, value]) => {
    if (!name.startsWith(CONNECTION)) return [];
    const { clientId, channel, connectedAt, lastUsedAt } = value as Item;
    const connection = { id: name.slice(CONNECTION.length), operatorId, clientId, channel, connectedAt: new Date(connectedAt), lastUsedAt: new Date(lastUsedAt) };
    return connectedAt > signedOutAt && sessionIsOpen(connection.connectedAt, now) ? [connection] : [];
  });
};

/**
 * Table `mfp-<env>-backoffice-control`, one item for each operator with an attribute for each connection, so one write notes
 * the use and checks the revocation. The item expires 8 hours after the last use: by then every session in it is over, the
 * revoked ones too. `signedOutAt` ends every sign-in made until then, also one that has not called yet.
 */
export class DynamoConnectionStore implements ConnectionStore {
  readonly #client: AwsClientLike;
  readonly #table: string;

  constructor(client: AwsClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  use({ id, operatorId, clientId, channel, connectedAt, lastUsedAt }: Connection): Promise<boolean> {
    const item: Item = { clientId, channel, connectedAt: connectedAt.toISOString(), lastUsedAt: lastUsedAt.toISOString() };
    return this.#update(operatorId, {
      UpdateExpression: 'SET #connection = :connection, expiresAt = :expiresAt',
      ConditionExpression: 'attribute_not_exists(#revoked) AND (attribute_not_exists(signedOutAt) OR signedOutAt < :connectedAt)',
      ExpressionAttributeNames: { '#connection': `${CONNECTION}${id}`, '#revoked': `${REVOKED}${id}` },
      ExpressionAttributeValues: { ':connection': item, ':connectedAt': item.connectedAt, ':expiresAt': expiryFrom(lastUsedAt) },
    });
  }

  async list(operatorId: string, now: Date): Promise<ReadonlyArray<Connection>> {
    const { Item: saved } = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: keyOf(operatorId), ConsistentRead: true }))) as GetCommandOutput;
    return openIn(saved, operatorId, now);
  }

  revoke(operatorId: string, id: string): Promise<boolean> {
    return this.#update(operatorId, {
      UpdateExpression: 'SET #revoked = :yes REMOVE #connection',
      ConditionExpression: 'attribute_exists(#connection)',
      ExpressionAttributeNames: { '#connection': `${CONNECTION}${id}`, '#revoked': `${REVOKED}${id}` },
      ExpressionAttributeValues: { ':yes': true },
    });
  }

  async revokeAll(operatorId: string, at: Date): Promise<number> {
    const { Attributes: before } = (await this.#client.send(
      new UpdateCommand({
        TableName: this.#table,
        Key: keyOf(operatorId),
        UpdateExpression: 'SET signedOutAt = :at, expiresAt = :expiresAt',
        ExpressionAttributeValues: { ':at': at.toISOString(), ':expiresAt': expiryFrom(at) },
        ReturnValues: 'ALL_OLD',
      }),
    )) as UpdateCommandOutput;
    return openIn(before, operatorId, at).length;
  }

  /** `false` when the condition does not hold. */
  async #update(operatorId: string, input: Omit<ConstructorParameters<typeof UpdateCommand>[0], 'TableName' | 'Key'>): Promise<boolean> {
    try {
      await this.#client.send(new UpdateCommand({ TableName: this.#table, Key: keyOf(operatorId), ...input }));
      return true;
    } catch (error) {
      if (error instanceof Error && error.name === 'ConditionalCheckFailedException') return false;
      throw error;
    }
  }
}
