import { GetCommand, UpdateCommand, type GetCommandOutput } from '@aws-sdk/lib-dynamodb';
import type { Connection, ConnectionStore } from '../ports.ts';
import { SESSION_TTL_MS, sessionIsOpen } from '../session.ts';
import type { AwsClientLike } from './clients.ts';

const CONNECTION = 'C#';
const REVOKED = 'R#';
const keyOf = (operatorId: string) => ({ PK: `CONNECTIONS#${operatorId}` });

type Item = Omit<Connection, 'id' | 'operatorId' | 'connectedAt' | 'lastUsedAt'> & { readonly connectedAt: string; readonly lastUsedAt: string };

/**
 * Table `mfp-<env>-backoffice-control`, one item for each operator with an attribute for each connection, so one write notes
 * the use and checks the revocation. The item expires 8 hours after the last use: by then every session in it is over, the
 * revoked ones too.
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
      ConditionExpression: 'attribute_not_exists(#revoked)',
      ExpressionAttributeNames: { '#connection': `${CONNECTION}${id}`, '#revoked': `${REVOKED}${id}` },
      ExpressionAttributeValues: { ':connection': item, ':expiresAt': Math.ceil((lastUsedAt.getTime() + SESSION_TTL_MS) / 1000) },
    });
  }

  async list(operatorId: string, now: Date): Promise<ReadonlyArray<Connection>> {
    const { Item: saved = {} } = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: keyOf(operatorId), ConsistentRead: true }))) as GetCommandOutput;
    return Object.entries(saved).flatMap(([name, value]) => {
      if (!name.startsWith(CONNECTION)) return [];
      const { clientId, channel, connectedAt, lastUsedAt } = value as Item;
      const connection = { id: name.slice(CONNECTION.length), operatorId, clientId, channel, connectedAt: new Date(connectedAt), lastUsedAt: new Date(lastUsedAt) };
      return sessionIsOpen(connection.connectedAt, now) ? [connection] : [];
    });
  }

  revoke(operatorId: string, id: string): Promise<boolean> {
    return this.#update(operatorId, {
      UpdateExpression: 'SET #revoked = :yes REMOVE #connection',
      ConditionExpression: 'attribute_exists(#connection)',
      ExpressionAttributeNames: { '#connection': `${CONNECTION}${id}`, '#revoked': `${REVOKED}${id}` },
      ExpressionAttributeValues: { ':yes': true },
    });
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
