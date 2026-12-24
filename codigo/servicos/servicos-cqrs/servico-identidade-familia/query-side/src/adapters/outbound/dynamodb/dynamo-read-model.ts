import { DeleteCommand, GetCommand, PutCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import type { FamilyView, InvitePreviewView, UserView } from '../../../domain/views.ts';
import type { AccountDirectory, ReadModelRepository } from '../../../ports/read-model.ts';
import type { DocumentClientLike } from './document-client.ts';

// Table `mfp-<env>-identidade-familia-read` (ADR-0020):
//   FAMILY#<familyId>   VIEW   family document (members, invites, version)
//   USER#<userId>       VIEW   account document (current family pointer)
//   PREVIEW#<hash>      VIEW   public invite preview (only while the invite is open)

const familyKey = (familyId: string) => ({ PK: `FAMILY#${familyId}`, SK: 'VIEW' });
const userKey = (userId: string) => ({ PK: `USER#${userId}`, SK: 'VIEW' });
const previewKey = (tokenHash: string) => ({ PK: `PREVIEW#${tokenHash}`, SK: 'VIEW' });

const isConditionFailure = (error: unknown) => error instanceof Error && error.name === 'ConditionalCheckFailedException';

export class DynamoReadModel implements ReadModelRepository, AccountDirectory {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#table = tableName;
  }

  async #get<T>(Key: Record<string, string>): Promise<T | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key }))) as { Item?: T & { PK?: string } } | undefined;
    if (!out?.Item) return undefined;
    const { PK: _pk, SK: _sk, ...rest } = out.Item as T & { PK?: string; SK?: string };
    return rest as T;
  }

  /** A document projected before `createdAt` existed is rewritten once at the same version, so a replay fills it in. */
  async #putIfNewer(Key: Record<string, string>, view: { version: number }): Promise<'applied' | 'skipped'> {
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { ...Key, ...view },
          ConditionExpression: 'attribute_not_exists(PK) OR #version < :version OR (#version = :version AND attribute_not_exists(createdAt))',
          ExpressionAttributeNames: { '#version': 'version' },
          ExpressionAttributeValues: { ':version': view.version },
        }),
      );
      return 'applied';
    } catch (error) {
      if (isConditionFailure(error)) return 'skipped';
      throw error;
    }
  }

  async #delete(Key: Record<string, string>): Promise<void> {
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key }));
  }

  /**
   * Scans the table: it holds one small document per family and account, and only operators search. When it grows past
   * what a request can read, a sparse index by name and e-mail replaces this behind the same port.
   */
  async listAccounts() {
    const families: FamilyView[] = [];
    const users: UserView[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const out = (await this.#client.send(
        new ScanCommand({
          TableName: this.#table,
          FilterExpression: 'SK = :view AND (begins_with(PK, :family) OR begins_with(PK, :user))',
          ExpressionAttributeValues: { ':view': 'VIEW', ':family': 'FAMILY#', ':user': 'USER#' },
          ProjectionExpression: 'PK, familyId, #name, createdAt, #block, #members, #version, userId, email, displayName, memberId',
          ExpressionAttributeNames: { '#name': 'name', '#block': 'block', '#members': 'members', '#version': 'version' },
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: Array<{ PK: string }>; LastEvaluatedKey?: Record<string, unknown> } | undefined;
      for (const { PK, ...view } of out?.Items ?? []) {
        if (PK.startsWith('FAMILY#')) families.push({ ...(view as unknown as FamilyView), invites: [] });
        else users.push(view as unknown as UserView);
      }
      start = out?.LastEvaluatedKey;
    } while (start);
    return { families, users };
  }

  getFamily(familyId: string) {
    return this.#get<FamilyView>(familyKey(familyId));
  }

  putFamilyIfNewer(view: FamilyView) {
    return this.#putIfNewer(familyKey(view.familyId), view);
  }

  deleteFamily(familyId: string) {
    return this.#delete(familyKey(familyId));
  }

  getUser(userId: string) {
    return this.#get<UserView>(userKey(userId));
  }

  putUserIfNewer(view: UserView) {
    return this.#putIfNewer(userKey(view.userId), view);
  }

  deleteUser(userId: string) {
    return this.#delete(userKey(userId));
  }

  getPreview(tokenHash: string) {
    return this.#get<InvitePreviewView>(previewKey(tokenHash));
  }

  async putPreview(view: InvitePreviewView) {
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { ...previewKey(view.tokenHash), ...view } }));
  }

  deletePreview(tokenHash: string) {
    return this.#delete(previewKey(tokenHash));
  }
}
