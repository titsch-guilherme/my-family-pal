import { ulid, type IdempotencyStore, type LocalIdentity } from '@mfp/service-kit';
import { createFieldCipher, type FieldCipher } from '@mfp/service-kit/crypto';
import { LinkCalendarSource } from '../adapters/outbound/calendars/link-source.ts';
import { createCalendarSync, type CalendarSync } from '../application/calendar-sync.ts';
import { createCommandHandlers, type CommandHandlers } from '../application/commands.ts';
import type { CalendarLinks, CalendarSource, SyncRequests } from '../ports/calendar-source.ts';
import type { Clock, TaskRepository, IdGenerator, MemberDirectory } from '../ports/task-repository.ts';
import type { ExternalCopy } from '@mfp/servico-tarefas-e-calendario-shared';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: CommandHandlers;
  readonly calendars: CalendarSync;
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly repo?: TaskRepository;
  readonly directory?: MemberDirectory;
  readonly idempotencyStore?: IdempotencyStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
  readonly cipher?: FieldCipher;
  readonly links?: CalendarLinks & CalendarSource;
  readonly sync?: SyncRequests;
  readonly copy?: ExternalCopy;
}

const AWS = 'the AWS composition only builds DynamoDB adapters; the in-memory ones live in main/local.ts (ADR-0067)';

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

/**
 * Composition root of the AWS artifacts (Lambda entry point): DynamoDB adapters only, loaded by dynamic import. The
 * in-memory adapters, the sample family and the local identity come from `local.ts` (server.ts and tests), never
 * imported from here, so they stay out of the Lambda bundle (ADR-0067).
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let { repo, directory, idempotencyStore, copy, sync } = overrides;
  if (!repo || !directory || !idempotencyStore || !copy || !sync) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const { createDocumentClient, DynamoExternalCopy } = await import('@mfp/servico-tarefas-e-calendario-shared/dynamodb');
    const { DynamoTaskRepository, DynamoMemberDirectory } = await import('../adapters/outbound/dynamodb/dynamo-task-repository.ts');
    const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
    const { SqsSyncRequests } = await import('../adapters/outbound/sqs/sqs-sync-requests.ts');
    const client = createDocumentClient();
    repo ??= new DynamoTaskRepository(client, config.tableName as string);
    directory ??= new DynamoMemberDirectory(client, config.readTableName as string);
    idempotencyStore ??= new DynamoIdempotencyStore(client, config.tableName as string);
    copy ??= new DynamoExternalCopy(client, config.readTableName as string);
    sync ??= new SqsSyncRequests(config.syncQueueUrl as string);
  }
  const cipher = overrides.cipher ?? (await createFieldCipher({ env: config.env, mode: 'kms', kmsKeyId: config.calendarKeyId }));
  const links = overrides.links ?? new LinkCalendarSource();
  const clock = overrides.clock ?? systemClock;
  const ids = overrides.ids ?? ulidGenerator;
  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    idempotencyStore,
    handlers: createCommandHandlers({ repo, directory, clock, ids, cipher, links, sync }),
    calendars: createCalendarSync({ repo, copy, sources: { link: links, google: links }, cipher, clock, ids, sync }),
  };
};
