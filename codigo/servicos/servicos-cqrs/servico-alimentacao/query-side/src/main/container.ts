import type { LocalIdentity } from '@mfp/service-kit';
import { createProjector, type Projector } from '../application/projector.ts';
import { createMemberQueries, type Clock } from '../application/member-queries.ts';
import { createQueryHandlers } from '../application/queries.ts';
import { createBaseRecipeQueries } from '../application/base-recipe-queries.ts';
import { createRecipeQueries } from '../application/recipe-queries.ts';
import { createSuggestionQueries } from '../application/suggested-queries.ts';
import { createMenuQueries } from '../application/menu-queries.ts';
import { createHomeQueries } from '../application/home-queries.ts';
import { createShoppingQueries } from '../application/shopping-queries.ts';
import { waitingForVersions } from '../application/read-your-writes.ts';
import type { BaseCatalogSource, BaseRecipeSource, ReadModel, WriteModelSource } from '../ports/read-model.ts';
import type { OpenCopy } from '../adapters/outbound/search/open-copy.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
  readonly handlers: QueryHandlers;
  readonly views: ReadModel;
  readonly project: Projector;
  /** Address of the open copy of the branded products; undefined where there is none. */
  readonly openCopy: OpenCopy;
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly views?: ReadModel;
  readonly source?: WriteModelSource;
  readonly baseCatalog?: BaseCatalogSource;
  readonly baseRecipes?: BaseRecipeSource;
  readonly clock?: Clock;
  readonly openCopy?: OpenCopy;
}

export type QueryHandlers = ReturnType<typeof createQueryHandlers> & ReturnType<typeof createMemberQueries> & ReturnType<typeof createRecipeQueries> & ReturnType<typeof createBaseRecipeQueries> & ReturnType<typeof createMenuQueries> & ReturnType<typeof createHomeQueries> & ReturnType<typeof createSuggestionQueries> & ReturnType<typeof createShoppingQueries>;

const AWS = 'the AWS composition only builds DynamoDB adapters; the in-memory ones live in main/local.ts (ADR-0067)';

/**
 * Composition root of the query side's AWS artifacts (query API and projector Lambdas): DynamoDB only, loaded by
 * dynamic import. The in-memory read model, the synthetic base catalog and the local identity come from `local.ts`
 * (ADR-0067). `overrides` serve the tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let { views, source, baseCatalog, baseRecipes } = overrides;
  if (!views || !source || !baseCatalog || !baseRecipes) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
    const { DynamoBaseRecipes, DynamoReadModel, DynamoWriteModelSource } = await import('../adapters/outbound/dynamodb/dynamo-read-model.ts');
    const client = createDocumentClient();
    views ??= new DynamoReadModel(client, config.tableName as string);
    source ??= new DynamoWriteModelSource(client, config.writeTableName as string);
    baseRecipes ??= new DynamoBaseRecipes(client, config.writeTableName as string);
    baseCatalog ??= (await import('./base-catalog.ts')).createBaseCatalog(client, config);
  }
  let { openCopy } = overrides;
  if (!openCopy && config.brandedTableName && config.loadBucket) {
    const { signedDownload } = await import('../adapters/outbound/s3/load-bucket.ts');
    openCopy = (await import('../adapters/outbound/search/open-copy.ts')).publishedOpenCopy(signedDownload(config.loadBucket));
  }
  const clock = overrides.clock ?? { now: () => new Date() };
  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    views,
    // Every query waits first for the versions the client sent (ADR-0078, DEC-900).
    handlers: waitingForVersions<QueryHandlers>(views, {
      ...createQueryHandlers(views, baseCatalog),
      ...createMemberQueries(views, baseCatalog, clock),
      ...createRecipeQueries(views, clock),
      ...createBaseRecipeQueries(views, baseRecipes, baseCatalog),
      ...createMenuQueries(views),
      ...createHomeQueries(views),
      ...createSuggestionQueries(views, clock),
      ...createShoppingQueries(views, clock),
    }),
    project: createProjector(source, views),
    openCopy: openCopy ?? (async () => undefined),
  };
};
