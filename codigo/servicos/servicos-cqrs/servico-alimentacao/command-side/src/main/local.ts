import { InMemoryIdempotencyStore, assertLocalEnv, devHeaderIdentity } from '@mfp/service-kit/local';
import baseSeed from '../../../seed/base-catalog.json' with { type: 'json' };
import recipeSeed from '../../../seed/base-recipes.json' with { type: 'json' };
import { MemoryDirectory } from '../adapters/outbound/memory/memory-directory.ts';
import { MemoryBaseCatalog, MemoryBaseRecipes, MemoryWriteStore } from '../adapters/outbound/memory/memory-write-store.ts';
import type { BaseFood } from '../domain/food.ts';
import type { BaseRecipe } from '../domain/recipe.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

/** Synthetic base catalog of the local environment and the tests (seed/base-catalog.json). */
export const seedBaseFoods = (): BaseFood[] => baseSeed.items as unknown as BaseFood[];
/** Synthetic app recipes over those foods (seed/base-recipes.json). */
export const seedBaseRecipes = (): BaseRecipe[] => recipeSeed.items as unknown as BaseRecipe[];

/**
 * Local composition root (ADR-0067): `server.ts` (pnpm local:up) and the tests. Adds the in-memory adapters
 * (`STORE=memory`), the synthetic base catalog and the `x-dev-actor` identity of the local edge to the AWS
 * composition. No Lambda entry point imports this file; the build and `verificar-sem-mock` fail if it reaches a bundle.
 */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory =
    config.store === 'memory'
      ? { store: new MemoryWriteStore(), baseCatalog: new MemoryBaseCatalog(seedBaseFoods()), baseRecipes: new MemoryBaseRecipes(seedBaseRecipes()), idempotencyStore: new InMemoryIdempotencyStore(), directory: new MemoryDirectory() }
      : {};
  return createContainer(config, { ...memory, localIdentity: devHeaderIdentity, ...overrides });
};
