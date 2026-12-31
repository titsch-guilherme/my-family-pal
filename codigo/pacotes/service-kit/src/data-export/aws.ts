import { GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, NotFound, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { CloudEvent } from '@mfp/contracts';
import { resolveSecretVariables } from '../secrets.ts';
import { createEventConsumer, createWorker, type LambdaContextLike, type SqsBatchResponseLike, type SqsEventLike } from '../worker.ts';
import { EXPORT_SERVICES, aboutMember, createDataExport, type CollectPersonData, type ExportFile, type ExportFiles, type ExportParts, type ExportRequest, type ExportService, type StoredExport } from './index.ts';

/** Enough to start the download; the screen asks for another link each time. */
const LINK_SECONDS = 5 * 60;

/** The id comes back from the client, and becomes part of a key. */
const ID = /^[0-9A-Z]{1,64}$/;

const JSON_FILE = 'application/json; charset=utf-8';
const partKey = (exportId: string, service: ExportService): string => `${exportId}/parts/${service}.json`;
const fileKey = (exportId: string): string => `${exportId}/file.json`;

/** Bucket of the exports, whose lifecycle deletes everything after the time RN-BKO-ACAO-005 gives. */
export class S3Exports implements ExportParts, ExportFiles {
  readonly #client: S3Client;
  readonly #bucket: string;

  constructor(bucket: string, client: S3Client = new S3Client({})) {
    this.#client = client;
    this.#bucket = bucket;
  }

  async put(exportId: string, service: ExportService, data: unknown, request?: ExportRequest): Promise<void> {
    await this.#write(partKey(exportId, service), data, request && { 'requested-by': request.requestedBy, 'requested-at': request.requestedAt });
  }

  async find(exportId: string): Promise<StoredExport | undefined> {
    if (!ID.test(exportId)) return undefined;
    const [first, { Contents: stored = [] }] = await Promise.all([
      this.#head(partKey(exportId, 'family')),
      this.#client.send(new ListObjectsV2Command({ Bucket: this.#bucket, Prefix: `${exportId}/parts/` })),
    ]);
    const { 'requested-by': requestedBy, 'requested-at': requestedAt } = first?.Metadata ?? {};
    if (!requestedBy || !requestedAt) return undefined;
    const keys = new Set(stored.map(({ Key }) => Key));
    return { requestedBy, requestedAt, ready: EXPORT_SERVICES.filter((service) => keys.has(partKey(exportId, service))) };
  }

  async link(exportId: string): Promise<ExportFile> {
    const key = fileKey(exportId);
    const fileName = `my-family-pal-${exportId}.json`;
    const sizeBytes = (await this.#head(key))?.ContentLength ?? (await this.#assemble(exportId));
    const command = new GetObjectCommand({ Bucket: this.#bucket, Key: key, ResponseContentDisposition: `attachment; filename="${fileName}"` });
    return { url: await getSignedUrl(this.#client, command, { expiresIn: LINK_SECONDS }), fileName, sizeBytes };
  }

  async #assemble(exportId: string): Promise<number> {
    const parts = await Promise.all(
      EXPORT_SERVICES.map(async (service) => {
        const { Body: body } = await this.#client.send(new GetObjectCommand({ Bucket: this.#bucket, Key: partKey(exportId, service) }));
        return [service, JSON.parse((await body?.transformToString()) ?? 'null') as unknown] as const;
      }),
    );
    return await this.#write(fileKey(exportId), Object.fromEntries(parts));
  }

  async #head(key: string) {
    try {
      return await this.#client.send(new HeadObjectCommand({ Bucket: this.#bucket, Key: key }));
    } catch (error) {
      if (error instanceof NotFound) return undefined;
      throw error;
    }
  }

  async #write(key: string, data: unknown, metadata?: Record<string, string>): Promise<number> {
    const body = JSON.stringify(data, null, 2);
    await this.#client.send(new PutObjectCommand({ Bucket: this.#bucket, Key: key, Body: body, ContentType: JSON_FILE, ...(metadata ? { Metadata: metadata } : {}) }));
    return Buffer.byteLength(body);
  }
}

interface DocumentClientLike {
  send(command: unknown): Promise<unknown>;
}

interface StoredItem {
  readonly PK: string;
  readonly SK: string;
  readonly data?: Readonly<Record<string, unknown>>;
}

interface Directory {
  readonly members?: ReadonlyArray<{ readonly memberId: string; readonly userId: string | null }>;
}

export interface FamilyRecordsOptions {
  /** Records of the families: `PK=FAMILY#<familyId>`, `SK=<KIND>#<id>`. */
  readonly recordTable: string;
  /** Where the service keeps the members of each family (`DIRECTORY`), on the item itself or under `directory` (nutrition). */
  readonly directoryTable: string;
  /** Kinds that are only of the inner workings of the service. */
  readonly ignore: ReadonlyArray<string>;
  /** Kinds with data of someone else that `aboutMember` cannot tell apart: what this member may have of a record. */
  readonly only?: Readonly<Record<string, (record: Readonly<Record<string, unknown>>, memberId: string) => Readonly<Record<string, unknown>> | undefined>>;
}

/** Everything a service with one partition per family keeps about the member that represents the account. */
export const familyRecords =
  ({ recordTable, directoryTable, ignore, only = {} }: FamilyRecordsOptions, client: DocumentClientLike = DynamoDBDocumentClient.from(new DynamoDBClient({}))): CollectPersonData =>
  async ({ userId, familyId }) => {
    if (!familyId) return null;
    const PK = `FAMILY#${familyId}`;
    const { Item: directory } = (await client.send(new GetCommand({ TableName: directoryTable, Key: { PK, SK: 'DIRECTORY' }, ConsistentRead: true }))) as {
      Item?: Directory & { readonly directory?: Directory };
    };
    const members = (directory?.directory ?? directory)?.members ?? [];
    const memberId = members.find((member) => member.userId === userId)?.memberId;
    // The projection may be behind: the message goes back to the queue instead of leaving the part empty.
    if (!memberId) throw new Error('The directory of the family does not know the account yet.');
    const others = new Set(members.map((member) => member.memberId).filter((id) => id !== memberId));
    const found: Record<string, unknown[]> = {};
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await client.send(
        new QueryCommand({ TableName: recordTable, KeyConditionExpression: 'PK = :pk', ExpressionAttributeValues: { ':pk': PK }, ConsistentRead: true, ...(start ? { ExclusiveStartKey: start } : {}) }),
      )) as { Items?: StoredItem[]; LastEvaluatedKey?: Record<string, unknown> };
      for (const { PK: _pk, SK, ...item } of page.Items ?? []) {
        const kind = SK.split('#', 1)[0] ?? SK;
        if (kind === 'EVENT' || ignore.includes(kind)) continue;
        const record = item.data ?? item;
        const allowed = only[kind] ? only[kind](record, memberId) : record;
        const own = allowed && aboutMember(allowed, memberId, others);
        if (own) (found[kind.toLowerCase()] ??= []).push(own);
      }
      start = page.LastEvaluatedKey;
    } while (start);
    return found;
  };

/** EventBridge puts the CloudEvent in `detail`; a message sent again from the DLQ may be the event itself. */
const parse = (body: string): CloudEvent => {
  const message = JSON.parse(body) as { detail?: unknown };
  const event = (message.detail ?? message) as Partial<CloudEvent>;
  if (event.specversion !== '1.0' || typeof event.id !== 'string' || typeof event.type !== 'string') throw new Error('Message is not a valid CloudEvent 1.0.');
  return event as CloudEvent;
};

/** Lambda of a service that writes its part: SQS (rule `mfp.family.UserDataExportRequested.*`) -> bucket of the exports. */
export const dataExportLambda = async (
  service: ExportService,
  serviceName: string,
  collector: (variables: Readonly<Record<string, string | undefined>>) => CollectPersonData,
): Promise<(event: SqsEventLike, context?: LambdaContextLike) => Promise<SqsBatchResponseLike>> => {
  const variables = await resolveSecretVariables(process.env);
  const { EXPORT_BUCKET, SERVICE_ENV = 'local', SERVICE_VERSION = 'dev', LOG_LEVEL, PSEUDONYM_SECRET } = variables;
  if (!EXPORT_BUCKET) throw new Error('EXPORT_BUCKET is required by the data export.');
  const worker = createWorker({
    service: `${serviceName}-data-export`,
    metricsService: serviceName,
    side: 'command',
    env: SERVICE_ENV,
    version: SERVICE_VERSION,
    ...(LOG_LEVEL ? { logLevel: LOG_LEVEL } : {}),
    ...(PSEUDONYM_SECRET ? { pseudonymSecret: PSEUDONYM_SECRET } : {}),
  });
  const write = createDataExport(service, collector(variables), new S3Exports(EXPORT_BUCKET));
  return createEventConsumer({ worker, projection: 'data-export', parse, noFamily: 'none' }, (event) => write(event));
};
