import { GetCommand } from '@aws-sdk/lib-dynamodb';
import type { FamilyDirectory, MemberDirectory } from '../../../ports/directory.ts';
import type { DocumentClientLike } from './document-client.ts';

/**
 * Family directory kept by the query side's projector in the `-read` table (`FAMILY#<id>` / `DIRECTORY`), read with
 * strong consistency. The command side's role only reads that item.
 */
export class DynamoDirectory implements MemberDirectory {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, readTableName: string) {
    this.#client = client;
    this.#table = readTableName;
  }

  async get(familyId: string): Promise<FamilyDirectory | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: `FAMILY#${familyId}`, SK: 'DIRECTORY' }, ConsistentRead: true }))) as
      | { Item?: { directory?: FamilyDirectory } }
      | undefined;
    return out?.Item?.directory;
  }
}
