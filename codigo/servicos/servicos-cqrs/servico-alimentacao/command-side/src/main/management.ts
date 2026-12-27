import { createAdminApi, type AdminApiOptions } from '@mfp/admin-kit';
import { createServiceApp, ulid, type IdempotencyStore, type ServiceApp } from '@mfp/service-kit';
import { registerManagementRoutes } from '../adapters/inbound/http/management-routes.ts';
import type { BaseCatalogStore } from '../ports/base-catalog-store.ts';
import type { BatchFiles, BatchQueue, CatalogBatchStore } from '../ports/catalog-batches.ts';
import type { FoodSuggestionStore } from '../ports/food-suggestions.ts';
import { API_MAJOR, SERVICE_NAME, SERVICE_SLUG } from '../service-info.ts';
import type { AppExtras } from './app.ts';
import type { Config } from './config.ts';

export interface ManagementAdapters extends Pick<AdminApiOptions, 'claims' | 'operators' | 'channels' | 'calls' | 'confirmations' | 'connections' | 'trail'>, Partial<Pick<AdminApiOptions, 'clock' | 'ids'>> {
  readonly catalog: BaseCatalogStore;
  /** Which item each code belongs to, where the environment has the branded products; without it, only the base catalog counts. */
  readonly owners?: Pick<BaseCatalogStore, 'ownersOf'>;
  readonly batches: CatalogBatchStore;
  readonly files: BatchFiles;
  readonly queue: BatchQueue;
  readonly suggestions: FoodSuggestionStore;
  readonly idempotencyStore: IdempotencyStore;
}

/**
 * The operators' commands of this service (`Admin<Name>`, ADR-0061). An app of its own, in its own Lambda: operators sign in
 * to another pool, and this one never sees the families' routes nor their permissions.
 */
export const buildManagementApp = (config: Config, { catalog, owners = catalog, batches, files, queue, suggestions, idempotencyStore, ...adapters }: ManagementAdapters, extras: AppExtras = {}): ServiceApp => {
  const app = createServiceApp({
    service: `${SERVICE_NAME}-management-command`,
    side: 'command',
    env: config.env,
    version: config.version,
    authentication: 'own',
    idempotencyStore,
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(extras.logStream ? { logStream: extras.logStream } : {}),
  });
  const { clock = { now: () => new Date() }, ids = { next: () => ulid() } } = adapters;
  const admin = createAdminApi(app, { ...adapters, slug: SERVICE_SLUG, major: API_MAJOR, clock, ids });
  registerManagementRoutes(admin, { catalog, owners, batches, files, queue, suggestions, clock, ids });
  return app;
};
