import { createProjector, type Projector } from '../application/projector.ts';
import { createQueryHandlers, type QueryHandlers } from '../application/queries.ts';
import type { ExternalCopyReader } from '@mfp/servico-tarefas-e-calendario-shared';
import type { LocalIdentity } from '@mfp/service-kit';
import type { Clock, ReadModelRepository, WriteModelSource } from '../ports/read-model.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
  readonly handlers: QueryHandlers;
  readonly project: Projector;
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly read?: ReadModelRepository;
  readonly source?: WriteModelSource;
  readonly copy?: ExternalCopyReader;
  readonly clock?: Clock;
}

const AWS = 'the AWS composition only builds DynamoDB adapters; the in-memory ones live in main/local.ts (ADR-0067)';

const systemClock: Clock = { now: () => new Date() };

/**
 * Composition root of the query side's AWS artifacts (query API and projector Lambdas): DynamoDB only, loaded by
 * dynamic import. The in-memory read model, the sample family and the local identity come from `local.ts`
 * (ADR-0067). `overrides` serve the tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let { read, source, copy } = overrides;
  if (!read || !source || !copy) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const { createDocumentClient, DynamoExternalCopy, DynamoTaskReader } = await import('@mfp/servico-tarefas-e-calendario-shared/dynamodb');
    const { DynamoReadModel } = await import('../adapters/outbound/dynamodb/dynamo-read-model.ts');
    const client = createDocumentClient();
    read ??= new DynamoReadModel(client, config.tableName as string);
    source ??= new DynamoTaskReader(client, config.writeTableName as string, { consistent: true });
    copy ??= new DynamoExternalCopy(client, config.tableName as string);
  }
  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    handlers: createQueryHandlers({ read, copy, clock: overrides.clock ?? systemClock }),
    project: createProjector(read, source),
  };
};
