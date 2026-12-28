import { createProjector, type Projector } from '../application/projector.ts';
import { createQueryHandlers, type Clock, type QueryHandlers } from '../application/queries.ts';
import type { LocalIdentity } from '@mfp/service-kit';
import { createFieldCipher } from '@mfp/service-kit/crypto';
import { flagsFromEnvironment, type FlagClient } from '@mfp/service-kit/flags';
import type { AccessLog, AccountDirectory, InviteTokenOpener, ReadModelRepository, WriteModelSource } from '../ports/read-model.ts';
import type { Config } from './config.ts';

type ReadModel = ReadModelRepository & AccountDirectory & AccessLog;

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
  readonly handlers: QueryHandlers;
  readonly project: Projector;
  /** Read model, also used by the Cognito pre-token trigger. */
  readonly views: ReadModel;
  /** Feature flags of the environment (AWS AppConfig, ADR-0013); every flag is off where none is configured. */
  readonly flags: FlagClient;
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly views?: ReadModel;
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

const AWS = 'the AWS composition only builds DynamoDB adapters; the in-memory ones live in main/local.ts (ADR-0067)';

const systemClock: Clock = { now: () => new Date() };

/**
 * Composition root of the query side's AWS artifacts (query API, projector and Cognito trigger Lambdas): DynamoDB and
 * the KMS cipher only, loaded by dynamic import. The in-memory read model, the local cipher and the local identity
 * come from `local.ts` (ADR-0067). `overrides` serve the tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let views = overrides.views;
  let source = overrides.source;
  if (!views || !source) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
    const { DynamoReadModel } = await import('../adapters/outbound/dynamodb/dynamo-read-model.ts');
    const { DynamoWriteModelSource } = await import('../adapters/outbound/dynamodb/dynamo-write-model-source.ts');
    const client = createDocumentClient();
    views ??= new DynamoReadModel(client, config.tableName as string);
    source ??= new DynamoWriteModelSource(client, config.writeTableName as string);
  }
  let opener = overrides.opener;
  if (!opener) {
    const cipher = await createFieldCipher({ env: config.env, mode: config.tokenCipher, kmsKeyId: config.inviteTokenKmsKeyId });
    opener = { open: (ciphertext, { familyId, tokenHash }) => cipher.decrypt(ciphertext, inviteTokenContext(familyId, tokenHash)) };
  }
  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    handlers: createQueryHandlers(views, overrides.clock ?? systemClock, { inviteBaseUrl: config.inviteBaseUrl, opener }, config.termsVersion, config.mcp),
    project: createProjector(source, views),
    views,
    flags:
      overrides.flags ??
      flagsFromEnvironment(process.env, (error) => console.error(JSON.stringify({ level: 'error', msg: 'feature flags unreadable', error: String(error) }))),
  };
};
