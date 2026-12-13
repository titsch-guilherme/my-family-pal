import { createProjector, type Projector } from '../application/projector.ts';
import { createQueryHandlers, type Clock, type QueryHandlers } from '../application/queries.ts';
import { MemoryReadModel, MemoryWriteModelSource } from '../adapters/outbound/memory/memory-read-model.ts';
import { createFieldCipher } from '@mfp/service-kit/crypto';
import { flagsFromEnvironment, type FlagClient } from '@mfp/service-kit/flags';
import type { InviteTokenOpener, ReadModelRepository, WriteModelSource } from '../ports/read-model.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly handlers: QueryHandlers;
  readonly project: Projector;
  /** Read model, also used by the Cognito pre-token trigger. */
  readonly views: ReadModelRepository;
  /** Feature flags of the environment (AWS AppConfig, ADR-0013); every flag is off where none is configured. */
  readonly flags: FlagClient;
}

export interface Overrides {
  readonly views?: ReadModelRepository;
  readonly source?: WriteModelSource;
  readonly clock?: Clock;
  readonly opener?: InviteTokenOpener;
  readonly flags?: FlagClient;
}

/** Same encryption context as the command side's sealer (ADR-0041); identifiers only. */
export const inviteTokenContext = (familyId: string, tokenHash: string) => ({
  service: 'identidade-familia',
  purpose: 'invite-token',
  familyId,
  tokenHash,
});

const systemClock: Clock = { now: () => new Date() };

/**
 * Composition root of the query side. Memory x DynamoDB by configuration; the AWS SDK is only loaded in `dynamodb`
 * mode (dynamic import). `overrides` serve the tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let views = overrides.views;
  let source = overrides.source;
  if (!views || !source) {
    if (config.store === 'dynamodb') {
      const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
      const { DynamoReadModel } = await import('../adapters/outbound/dynamodb/dynamo-read-model.ts');
      const { DynamoWriteModelSource } = await import('../adapters/outbound/dynamodb/dynamo-write-model-source.ts');
      const client = createDocumentClient();
      views ??= new DynamoReadModel(client, config.tableName as string);
      source ??= new DynamoWriteModelSource(client, config.writeTableName as string);
    } else {
      views ??= new MemoryReadModel();
      source ??= new MemoryWriteModelSource();
    }
  }
  let opener = overrides.opener;
  if (!opener) {
    const cipher = await createFieldCipher({ env: config.env, mode: config.tokenCipher, kmsKeyId: config.inviteTokenKmsKeyId, localKey: config.inviteTokenLocalKey });
    opener = { open: (ciphertext, { familyId, tokenHash }) => cipher.decrypt(ciphertext, inviteTokenContext(familyId, tokenHash)) };
  }
  return {
    config,
    handlers: createQueryHandlers(views, overrides.clock ?? systemClock, { inviteBaseUrl: config.inviteBaseUrl, opener }),
    project: createProjector(source, views),
    views,
    flags:
      overrides.flags ??
      flagsFromEnvironment(process.env, (error) => console.error(JSON.stringify({ level: 'error', msg: 'feature flags unreadable', error: String(error) }))),
  };
};
