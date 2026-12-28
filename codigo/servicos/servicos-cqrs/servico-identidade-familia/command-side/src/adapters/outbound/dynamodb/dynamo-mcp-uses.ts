import { PutCommand } from '@aws-sdk/lib-dynamodb';
import type { McpUses } from '../../../ports/mcp-uses.ts';
import type { DocumentClientLike } from './document-client.ts';

/**
 * `USER#<userId>` / `MCPUSE#<connectionId>` in the read table: it changes with every call, so it is not part of the account,
 * where it would compete with the commands and go out as an event. The projector erases it with the account.
 */
export class DynamoMcpUses implements McpUses {
  readonly #client: DocumentClientLike;
  readonly #readTable: string;

  constructor(client: DocumentClientLike, readTable: string) {
    this.#client = client;
    this.#readTable = readTable;
  }

  async record({ userId, connectionId, lastUsedAt }: { readonly userId: string; readonly connectionId: string; readonly lastUsedAt: string }): Promise<void> {
    await this.#client.send(new PutCommand({ TableName: this.#readTable, Item: { PK: `USER#${userId}`, SK: `MCPUSE#${connectionId}`, connectionId, lastUsedAt } }));
  }
}
