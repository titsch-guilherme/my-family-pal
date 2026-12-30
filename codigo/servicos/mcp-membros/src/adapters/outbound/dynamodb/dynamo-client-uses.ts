import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import type { ClientUses } from '../../../ports/client-registry.ts';
import type { DocumentClientLike } from './dynamo-member-store.ts';

/** A connection ends 30 days after the sign-in. The rest is for who comes back with the same AI app. */
const IN_USE_MS = 90 * 24 * 60 * 60 * 1_000;
const seconds = (ms: number): number => Math.ceil(ms / 1_000);

/** `PK=CLIENT#<id> SK=USE`, with `ttl`, in the table of the server. It says nothing of who used the client. */
export class DynamoClientUses implements ClientUses {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  async mark(clientId: string, now: Date): Promise<void> {
    await this.#client.send(new PutCommand({ TableName: this.#tableName, Item: { PK: `CLIENT#${clientId}`, SK: 'USE', ttl: seconds(now.getTime() + IN_USE_MS) } }));
  }

  async isInUse(clientId: string, now: Date): Promise<boolean> {
    const { Item } = (await this.#client.send(new GetCommand({ TableName: this.#tableName, Key: { PK: `CLIENT#${clientId}`, SK: 'USE' } }))) as { Item?: { ttl: number } };
    // The `ttl` takes a while to remove an item: the time is checked here.
    return Item !== undefined && Item.ttl > seconds(now.getTime());
  }
}
