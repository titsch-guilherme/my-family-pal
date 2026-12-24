import { GetCommand } from '@aws-sdk/lib-dynamodb';
import type { Reveals } from '../../../ports/reveals.ts';
import type { DocumentClientLike } from './document-client.ts';

/** The reveals in the `-read` table (`FAMILY#<id>` / `REVEAL#<memberId>#<operatorId>`), written by the query side's projector. */
export class DynamoReveals implements Reveals {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, readTableName: string) {
    this.#client = client;
    this.#table = readTableName;
  }

  async until(familyId: string, memberId: string, operatorId: string): Promise<Date | undefined> {
    const key = { PK: `FAMILY#${familyId}`, SK: `REVEAL#${memberId}#${operatorId}` };
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: key, ConsistentRead: true }))) as { Item?: { revealedUntil?: string } } | undefined;
    // The item may outlive its deadline, so the caller compares the time.
    return out?.Item?.revealedUntil === undefined ? undefined : new Date(out.Item.revealedUntil);
  }
}
