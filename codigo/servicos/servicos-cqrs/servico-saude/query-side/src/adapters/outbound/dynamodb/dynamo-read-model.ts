import { DeleteCommand, GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { SESSION_HEADER, type AnyDoc, type DocKind, type DocMap, type FamilyDirectory, type SessionHeader } from '../../../domain/model.ts';
import type { Reveal } from '../../../domain/reveal.ts';
import { DirectoryConflictError, type DocProgress, type ReadModelRepository, type StoredDirectory, type WriteModelSource } from '../../../ports/read-model.ts';
import type { DocumentClientLike } from './document-client.ts';

const pk = (familyId: string) => `FAMILY#${familyId}`;
const sk = (kind: DocKind, id: string) => `${kind}#${id}`;
const revealSk = (memberId: string, operatorId: string) => `REVEAL#${memberId}#${operatorId}`;
const conditionFailed = (error: unknown) => error instanceof Error && error.name === 'ConditionalCheckFailedException';

const strip = <D>(item: Record<string, unknown> | undefined): D | undefined => {
  if (!item) return undefined;
  const { PK: _pk, SK: _sk, entity: _entity, deleted: _deleted, directoryVersion: _dv, ...doc } = item;
  return doc as D;
};

/** Every document of a kind in the family partition (paginated Query on `PK` + `begins_with(SK)`); `only`: just these attributes. */
const queryKind = async (client: DocumentClientLike, table: string, familyId: string, kind: DocKind, consistent: boolean, only?: ReadonlyArray<string>) => {
  const items: Record<string, unknown>[] = [];
  let start: Record<string, unknown> | undefined;
  do {
    const out = (await client.send(
      new QueryCommand({
        TableName: table,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
        ExpressionAttributeValues: { ':pk': pk(familyId), ':prefix': `${kind}#` },
        ...(only ? { ProjectionExpression: only.map((name) => `#${name}`).join(', '), ExpressionAttributeNames: Object.fromEntries(only.map((name) => [`#${name}`, name])) } : {}),
        ...(consistent ? { ConsistentRead: true } : {}),
        ...(start ? { ExclusiveStartKey: start } : {}),
      }),
    )) as { Items?: Record<string, unknown>[]; LastEvaluatedKey?: Record<string, unknown> } | undefined;
    items.push(...(out?.Items ?? []));
    start = out?.LastEvaluatedKey;
  } while (start);
  return items;
};

/**
 * Table `mfp-<env>-servico-saude-read`: copies of the documents (`PK=FAMILY#<id>`, `SK=<KIND>#<id>`, written only if
 * newer; a deletion leaves `deleted=true`) and the family projection (`SK=DIRECTORY`, optimistic `directoryVersion`).
 * `REVEAL#<memberId>#<operatorId>` is a reveal of the backoffice, gone by TTL after its deadline.
 */
export class DynamoReadModel implements ReadModelRepository {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: pk(familyId), SK: sk(kind, id) } }))) as { Item?: Record<string, unknown> } | undefined;
    return out?.Item && !out.Item.deleted ? strip<DocMap[K]>(out.Item) : undefined;
  }

  async list<K extends DocKind>(familyId: string, kind: K, memberId?: string | null): Promise<DocMap[K][]> {
    return (await queryKind(this.#client, this.#table, familyId, kind, false))
      .filter((item) => !item.deleted)
      .map((item) => strip<DocMap[K]>(item) as DocMap[K])
      .filter((doc) => memberId === undefined || doc.memberId === memberId);
  }

  async listSessionHeaders(familyId: string): Promise<SessionHeader[]> {
    const items = await queryKind(this.#client, this.#table, familyId, 'SESSION', false, [...SESSION_HEADER, 'deleted']);
    return items.filter((item) => !item.deleted).map((item) => strip<SessionHeader>(item) as SessionHeader);
  }

  async progressOf(familyId: string, kind: DocKind, id: string): Promise<DocProgress> {
    const out = (await this.#client.send(
      new GetCommand({ TableName: this.#table, Key: { PK: pk(familyId), SK: sk(kind, id) }, ProjectionExpression: '#v, #d', ExpressionAttributeNames: { '#v': 'version', '#d': 'deleted' } }),
    )) as { Item?: Record<string, unknown> } | undefined;
    if (!out?.Item) return undefined;
    return out.Item.deleted ? 'removed' : { version: Number(out.Item.version ?? 0) };
  }

  async putIfNewer(doc: AnyDoc): Promise<void> {
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { PK: pk(doc.familyId), SK: sk(doc.kind, doc.id), entity: doc.kind, ...doc },
          ConditionExpression: 'attribute_not_exists(PK) OR (attribute_not_exists(deleted) AND version < :v)',
          ExpressionAttributeValues: { ':v': doc.version },
        }),
      );
    } catch (error) {
      if (!conditionFailed(error)) throw error; // older copy or deleted: the stored state wins
    }
  }

  async remove(familyId: string, kind: DocKind, id: string): Promise<void> {
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { PK: pk(familyId), SK: sk(kind, id), entity: kind, familyId, id, deleted: true } }));
  }

  async getDirectory(familyId: string): Promise<StoredDirectory | undefined> {
    const out = (await this.#client.send(
      new GetCommand({ TableName: this.#table, Key: { PK: pk(familyId), SK: 'DIRECTORY' }, ConsistentRead: true }),
    )) as { Item?: Record<string, unknown> } | undefined;
    if (!out?.Item) return undefined;
    return { directory: strip<FamilyDirectory>(out.Item) as FamilyDirectory, version: Number(out.Item.directoryVersion ?? 0) };
  }

  async putDirectory(directory: FamilyDirectory, expectedVersion: number | undefined): Promise<void> {
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { PK: pk(directory.familyId), SK: 'DIRECTORY', entity: 'Directory', ...directory, directoryVersion: (expectedVersion ?? 0) + 1 },
          ...(expectedVersion === undefined
            ? { ConditionExpression: 'attribute_not_exists(PK)' }
            : { ConditionExpression: 'directoryVersion = :v', ExpressionAttributeValues: { ':v': expectedVersion } }),
        }),
      );
    } catch (error) {
      if (conditionFailed(error)) throw new DirectoryConflictError();
      throw error;
    }
  }

  async deleteDirectory(familyId: string): Promise<void> {
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: { PK: pk(familyId), SK: 'DIRECTORY' } }));
  }

  async putReveal(reveal: Reveal) {
    const { familyId, memberId, operatorId, revealedUntil } = reveal;
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { PK: pk(familyId), SK: revealSk(memberId, operatorId), entity: 'Reveal', reveal, revealedUntil, expiresAt: Math.ceil(Date.parse(revealedUntil) / 1000) },
          ConditionExpression: 'attribute_not_exists(PK) OR revealedUntil < :until',
          ExpressionAttributeValues: { ':until': revealedUntil },
        }),
      );
    } catch (error) {
      if (!conditionFailed(error)) throw error;
    }
  }

  async getReveal(familyId: string, memberId: string, operatorId: string) {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: pk(familyId), SK: revealSk(memberId, operatorId) }, ConsistentRead: true }))) as
      | { Item?: { reveal: Reveal } }
      | undefined;
    return out?.Item?.reveal;
  }
}

/** The command side's `-write` table, read-only and consistent (the projector's role may only read it). */
export class DynamoWriteModelSource implements WriteModelSource {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined> {
    const out = (await this.#client.send(
      new GetCommand({ TableName: this.#table, Key: { PK: pk(familyId), SK: sk(kind, id) }, ConsistentRead: true }),
    )) as { Item?: Record<string, unknown> } | undefined;
    return strip<DocMap[K]>(out?.Item);
  }

  async list<K extends DocKind>(familyId: string, kind: K, memberId?: string | null): Promise<DocMap[K][]> {
    return (await queryKind(this.#client, this.#table, familyId, kind, true))
      .map((item) => strip<DocMap[K]>(item) as DocMap[K])
      .filter((doc) => memberId === undefined || doc.memberId === memberId);
  }
}
