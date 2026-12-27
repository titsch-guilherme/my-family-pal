import { assertLocalEnv, devHeaderIdentity } from '@mfp/service-kit/local';
import baseSeed from '../../../seed/base-catalog.json' with { type: 'json' };
import recipeSeed from '../../../seed/base-recipes.json' with { type: 'json' };
import { MemoryBaseCatalog, MemoryBaseRecipes, MemoryReadModel, MemoryWriteModelSource } from '../adapters/outbound/memory/memory-read-model.ts';
import type { BaseRecipeView } from '../domain/base-recipe-view.ts';
import type { BaseFoodView } from '../domain/food-view.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

/** Synthetic base catalog of the local environment and the tests (seed/base-catalog.json). */
export const seedBaseFoods = (): BaseFoodView[] => baseSeed.items as unknown as BaseFoodView[];
/** Synthetic app recipes over those foods (seed/base-recipes.json). */
export const seedBaseRecipes = (): BaseRecipeView[] => recipeSeed.items as unknown as BaseRecipeView[];

/** Local composition root (ADR-0067): in-memory read model, the synthetic base catalog and the `x-dev-actor` identity. */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory =
    config.store === 'memory' ? { views: new MemoryReadModel(), source: new MemoryWriteModelSource(), baseCatalog: new MemoryBaseCatalog(seedBaseFoods()), baseRecipes: new MemoryBaseRecipes(seedBaseRecipes()) } : {};
  return createContainer(config, { ...memory, localIdentity: devHeaderIdentity, ...overrides });
};
