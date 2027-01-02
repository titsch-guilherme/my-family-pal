import { DeleteCommand, GetCommand, PutCommand, QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import type { AccessView, FamilyView, InvitePreviewView, McpUseView, UserView } from '../../../domain/views.ts';
import type { AccessLog, AccountDirectory, ReadModelRepository } from '../../../ports/read-model.ts';
import type { DocumentClientLike } from './document-client.ts';

// Table `mfp-<env>-identidade-familia-read` (ADR-0020):
//   FAMILY#<familyId>   VIEW   family document (members, invites, version)
//   USER#<userId>       VIEW   account document (current family pointer)
//   USER#<userId>       ACCESS#<clientId>   last use of each app client (written by the pre token trigger, not projected)
//   USER#<userId>       MCPUSE#<connectionId>   last use of each client of the MCP (written by the MCP gate of the command side, not projected)
//   PREVIEW#<hash>      VIEW   public invite preview (only while the invite is open)

const familyKey = (familyId: string) => ({ PK: `FAMILY#${familyId}`, SK: 'VIEW' });
const userKey = (userId: string) => ({ PK: `USER#${userId}`, SK: 'VIEW' });
const ACCESS = 'ACCESS#';
const accessKey = (userId: string, clientId: string) => ({ PK: `USER#${userId}`, SK: `${ACCESS}${clientId}` });
const MCP_USE = 'MCPUSE#';
const previewKey = (tokenHash: string) => ({ PK: `PREVIEW#${tokenHash}`, SK: 'VIEW' });

const isConditionFailure = (error: unknown) => error instanceof Error && error.name === 'ConditionalCheckFailedException';

export class DynamoReadModel implements ReadModelRepository, AccountDirectory, AccessLog {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#table = tableName;
  }

  async #get<T>(Key: Record<string, string>, consistent = false): Promise<T | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key, ...(consistent ? { ConsistentRead: true } : {}) }))) as { Item?: T & { PK?: string } } | undefined;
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
    const accesses: AccessView[] = [];
    const mcpUses: McpUseView[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const out = (await this.#client.send(
        new ScanCommand({
          TableName: this.#table,
          FilterExpression: 'begins_with(PK, :family) OR begins_with(PK, :user)',
          ExpressionAttributeValues: { ':family': 'FAMILY#', ':user': 'USER#' },
          ProjectionExpression: 'PK, SK, clientId, lastUsedAt, familyId, #name, createdAt, #block, #members, #version, userId, email, displayName, memberId, connectionId, mcpAccess',
          ExpressionAttributeNames: { '#name': 'name', '#block': 'block', '#members': 'members', '#version': 'version' },
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: Array<{ PK: string; SK: string }>; LastEvaluatedKey?: Record<string, unknown> } | undefined;
      for (const { PK, SK, ...view } of out?.Items ?? []) {
        if (PK.startsWith('FAMILY#')) families.push({ ...(view as unknown as FamilyView), invites: [] });
        else if (SK.startsWith(ACCESS)) accesses.push(view as unknown as AccessView);
        else if (SK.startsWith(MCP_USE)) mcpUses.push({ ...(view as unknown as McpUseView), userId: PK.slice('USER#'.length) });
        else users.push(view as unknown as UserView);
      }
      start = out?.LastEvaluatedKey;
    } while (start);
    return { families, users, accesses, mcpUses };
  }

  async listAccesses(userId: string) {
    const out = (await this.#client.send(
      new QueryCommand({
        TableName: this.#table,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :access)',
        ExpressionAttributeValues: { ':pk': userKey(userId).PK, ':access': ACCESS },
      }),
    )) as { Items?: AccessView[] } | undefined;
    return (out?.Items ?? []).map(({ clientId, lastUsedAt, loginProviders }) => ({ userId, clientId, lastUsedAt, ...(loginProviders ? { loginProviders } : {}) }));
  }

  async recordAccess(access: AccessView) {
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { ...accessKey(access.userId, access.clientId), ...access } }));
  }

  getFamily(familyId: string, consistent = false) {
    return this.#get<FamilyView>(familyKey(familyId), consistent);
  }

  putFamilyIfNewer(view: FamilyView) {
    return this.#putIfNewer(familyKey(view.familyId), view);
  }

  deleteFamily(familyId: string) {
    return this.#delete(familyKey(familyId));
  }

  getUser(userId: string, consistent = false) {
    return this.#get<UserView>(userKey(userId), consistent);
  }

  putUserIfNewer(view: UserView) {
    return this.#putIfNewer(userKey(view.userId), view);
  }

  async deleteUser(userId: string) {
    const own = (await this.#client.send(
      new QueryCommand({ TableName: this.#table, KeyConditionExpression: 'PK = :pk', ExpressionAttributeValues: { ':pk': userKey(userId).PK }, ProjectionExpression: 'PK, SK' }),
    )) as { Items?: Array<{ PK: string; SK: string }> } | undefined;
    // The account goes last: a retry after a failure in the middle still finds it and finishes.
    for (const { PK, SK } of own?.Items ?? []) if (SK !== userKey(userId).SK) await this.#delete({ PK, SK });
    await this.#delete(userKey(userId));
  }

  async listMcpUses(userId: string) {
    const out = (await this.#client.send(
      new QueryCommand({
        TableName: this.#table,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :use)',
        ExpressionAttributeValues: { ':pk': userKey(userId).PK, ':use': MCP_USE },
      }),
    )) as { Items?: McpUseView[] } | undefined;
    return (out?.Items ?? []).map(({ connectionId, lastUsedAt }) => ({ userId, connectionId, lastUsedAt }));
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
