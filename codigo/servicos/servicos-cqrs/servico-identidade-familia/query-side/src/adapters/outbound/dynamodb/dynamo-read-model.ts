import { DeleteCommand, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import type { FamilyView, InvitePreviewView, UserView } from '../../../domain/views.ts';
import type { ReadModelRepository } from '../../../ports/read-model.ts';
import type { DocumentClientLike } from './document-client.ts';

// Table `mfp-<env>-identidade-familia-read` (ADR-0020):
//   FAMILY#<familyId>   VIEW   family document (members, invites, version)
//   USER#<userId>       VIEW   account document (current family pointer)
//   PREVIEW#<hash>      VIEW   public invite preview (only while the invite is open)

const familyKey = (familyId: string) => ({ PK: `FAMILY#${familyId}`, SK: 'VIEW' });
const userKey = (userId: string) => ({ PK: `USER#${userId}`, SK: 'VIEW' });
const previewKey = (tokenHash: string) => ({ PK: `PREVIEW#${tokenHash}`, SK: 'VIEW' });

const isConditionFailure = (error: unknown) => error instanceof Error && error.name === 'ConditionalCheckFailedException';

export class DynamoReadModel implements ReadModelRepository {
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

  async #putIfNewer(Key: Record<string, string>, view: { version: number }): Promise<'applied' | 'skipped'> {
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { ...Key, ...view },
          ConditionExpression: 'attribute_not_exists(PK) OR #version < :version',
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
