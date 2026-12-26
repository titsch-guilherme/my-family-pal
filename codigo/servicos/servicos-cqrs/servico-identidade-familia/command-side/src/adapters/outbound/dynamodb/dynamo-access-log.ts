import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import type { AccessLog } from '../../../ports/access-log.ts';
import type { DocumentClientLike } from './document-client.ts';

/**
 * Reads the `ACCESS#<clientId>` items of the `-read` table, where the pre token trigger writes them. `clients`: the app
 * clients that count as a device, as in the record of the user.
 */
export class DynamoAccessLog implements AccessLog {
  readonly #client: DocumentClientLike;
  readonly #readTable: string;
  readonly #clients: ReadonlySet<string>;

  constructor(client: DocumentClientLike, readTable: string, clients: ReadonlyArray<string>) {
    this.#client = client;
    this.#readTable = readTable;
    this.#clients = new Set(clients);
  }

  async listAccesses(userId: string) {
    const out = (await this.#client.send(
      new QueryCommand({
        TableName: this.#readTable,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :access)',
        ExpressionAttributeValues: { ':pk': `USER#${userId}`, ':access': 'ACCESS#' },
      }),
    )) as { Items?: Array<{ clientId: string; lastUsedAt: string }> } | undefined;
    return (out?.Items ?? []).filter(({ clientId }) => this.#clients.has(clientId)).map(({ lastUsedAt }) => ({ lastUsedAt }));
  }
}
