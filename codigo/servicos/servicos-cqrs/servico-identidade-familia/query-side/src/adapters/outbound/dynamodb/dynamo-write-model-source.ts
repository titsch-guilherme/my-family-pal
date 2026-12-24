import { GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import type { BlockView, FamilyView, InviteView, MemberView, UserView } from '../../../domain/views.ts';
import type { WriteModelSource } from '../../../ports/read-model.ts';
import type { DocumentClientLike } from './document-client.ts';

/**
 * Reads the command side's table `mfp-<env>-identidade-familia-write` (keys in 04-dados §3: `FAMILY#<id>` META,
 * MEMBER#, INVITE#; `USER#<id>` META). Read only; the projector's IAM role gets `GetItem`/`Query` on it.
 */
export class DynamoWriteModelSource implements WriteModelSource {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, writeTableName: string) {
    this.#client = client;
    this.#table = writeTableName;
  }

  async #query<T>(pk: string, prefix: string): Promise<T[]> {
    const items: T[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const out = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
          ExpressionAttributeValues: { ':pk': pk, ':sk': prefix },
          ConsistentRead: true,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: T[]; LastEvaluatedKey?: Record<string, unknown> } | undefined;
      items.push(...(out?.Items ?? []));
      start = out?.LastEvaluatedKey;
    } while (start);
    return items;
  }

  async getFamily(familyId: string): Promise<FamilyView | undefined> {
    const pk = `FAMILY#${familyId}`;
    const meta = (await this.#client.send(
      new GetCommand({ TableName: this.#table, Key: { PK: pk, SK: 'META' }, ConsistentRead: true }),
    )) as { Item?: { familyId: string; name: string; createdAt: string; block?: BlockView; version: number } } | undefined;
    if (!meta?.Item) return undefined;
    const byCreation = (a: { createdAt: string }, b: { createdAt: string }) => a.createdAt.localeCompare(b.createdAt);
    return {
      familyId: meta.Item.familyId,
      name: meta.Item.name,
      createdAt: meta.Item.createdAt,
      ...(meta.Item.block ? { block: meta.Item.block } : {}),
      version: meta.Item.version,
      members: (await this.#query<MemberView>(pk, 'MEMBER#')).sort(byCreation),
      invites: (await this.#query<InviteView>(pk, 'INVITE#')).sort(byCreation),
    };
  }

  async getUser(userId: string): Promise<UserView | undefined> {
    const out = (await this.#client.send(
      new GetCommand({ TableName: this.#table, Key: { PK: `USER#${userId}`, SK: 'META' }, ConsistentRead: true }),
    )) as { Item?: UserView } | undefined;
    return out?.Item;
  }
}
