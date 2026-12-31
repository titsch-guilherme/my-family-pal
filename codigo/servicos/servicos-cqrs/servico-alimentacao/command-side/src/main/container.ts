import { createMetrics, ulid, type IdempotencyStore, type LocalIdentity } from '@mfp/service-kit';
import type { EventRelay } from '@mfp/service-kit/event-relay';
import { diaryCommands } from '../application/diary-commands.ts';
import { foodCommands } from '../application/food-commands.ts';
import { memberCommands } from '../application/member-commands.ts';
import { menuCommands } from '../application/menu-commands.ts';
import { menuPreview } from '../application/menu-preview.ts';
import { appRecipeCommands, recipeCommands } from '../application/recipe-commands.ts';
import { shoppingCommands } from '../application/shopping-commands.ts';
import type { BaseFood } from '../domain/food.ts';
import type { BaseRecipe } from '../domain/recipe.ts';
import type { CommandHandlers } from '../adapters/inbound/http/routes.ts';
import type { MemberDirectory } from '../ports/directory.ts';
import type { BaseCatalog, BaseRecipes, Clock, IdGenerator, WriteStore } from '../ports/write-store.ts';
import { SERVICE_NAME } from '../service-info.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: CommandHandlers;
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly store?: WriteStore;
  readonly baseCatalog?: BaseCatalog<BaseFood>;
  readonly baseRecipes?: BaseRecipes<BaseRecipe>;
  readonly idempotencyStore?: IdempotencyStore;
  readonly directory?: MemberDirectory;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
}

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

const AWS = 'the AWS composition only builds DynamoDB adapters; the in-memory ones live in main/local.ts (ADR-0067)';

/**
 * Composition root of the AWS artifact (Lambda entry point): DynamoDB adapters only, loaded by dynamic import. The
 * in-memory adapters, the synthetic base catalog and the local identity come from `local.ts` (server.ts and tests),
 * never imported from here, so they stay out of the Lambda bundle (ADR-0067).
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let { store, baseCatalog, baseRecipes, idempotencyStore, directory } = overrides;
  if (!store || !baseCatalog || !baseRecipes || !idempotencyStore || !directory) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const tableName = config.tableName as string;
    const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
    const { DynamoWriteStore, DynamoBaseCatalog } = await import('../adapters/outbound/dynamodb/dynamo-write-store.ts');
    const { DynamoBaseRecipes } = await import('../adapters/outbound/dynamodb/dynamo-base-recipes.ts');
    const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
    const { DynamoDirectory } = await import('../adapters/outbound/dynamodb/dynamo-directory.ts');
    const client = createDocumentClient();
    store ??= new DynamoWriteStore(client, tableName, undefined, await eventRelay(config));
    if (!baseCatalog) {
      baseCatalog = new DynamoBaseCatalog<BaseFood>(client, tableName);
      if (config.brandedTableName) {
        const { CatalogWithBrands } = await import('../adapters/outbound/dynamodb/dynamo-branded-catalog.ts');
        baseCatalog = new CatalogWithBrands<BaseFood>(baseCatalog, client, config.brandedTableName);
      }
    }
    baseRecipes ??= new DynamoBaseRecipes<BaseRecipe>(client, tableName);
    idempotencyStore ??= new DynamoIdempotencyStore(client, tableName);
    directory ??= new DynamoDirectory(client, config.readTableName as string);
  }
  const deps = { store, baseCatalog, baseRecipes, directory, clock: overrides.clock ?? systemClock, ids: overrides.ids ?? ulidGenerator };
  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    idempotencyStore,
    handlers: { ...foodCommands(deps), ...diaryCommands(deps), ...memberCommands(deps), ...recipeCommands(deps), ...appRecipeCommands(deps), ...menuCommands(deps), ...menuPreview(deps), ...shoppingCommands(deps) },
  };
};

/** The bus, where the function has one: the client of EventBridge is not loaded by the others. */
const eventRelay = async ({ eventBusName, env }: Config): Promise<EventRelay | undefined> => {
  if (!eventBusName) return undefined;
  const { createEventRelay } = await import('@mfp/service-kit/event-relay');
  return createEventRelay({ bus: eventBusName, metrics: createMetrics({ service: SERVICE_NAME, env }) });
};
