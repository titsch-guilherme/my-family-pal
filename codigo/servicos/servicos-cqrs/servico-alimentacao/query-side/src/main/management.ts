import { createAdminApi, type AdminApiOptions } from '@mfp/admin-kit';
import { createServiceApp, ulid, type ServiceApp } from '@mfp/service-kit';
import { registerManagementRoutes } from '../adapters/inbound/http/management-routes.ts';
import type { ManagedBaseCatalog } from '../ports/base-catalog-management.ts';
import type { BrandedProducts } from '../ports/branded-products.ts';
import type { BatchReports, CatalogBatches } from '../ports/catalog-batches.ts';
import type { FoodSuggestions } from '../ports/food-suggestions.ts';
import { API_MAJOR, SERVICE_NAME, SERVICE_SLUG } from '../service-info.ts';
import type { AppExtras } from './app.ts';
import type { Config } from './config.ts';

export interface ManagementAdapters extends Pick<AdminApiOptions, 'claims' | 'operators' | 'channels' | 'calls' | 'confirmations' | 'connections' | 'trail'>, Partial<Pick<AdminApiOptions, 'clock' | 'ids'>> {
  readonly catalog: ManagedBaseCatalog;
  readonly batches: CatalogBatches;
  readonly reports: BatchReports;
  readonly suggestions: FoodSuggestions;
  /** Only where the environment has them. */
  readonly brands?: BrandedProducts;
}

/** The operators' queries of this service (`Admin<Name>`, ADR-0061), in an app and a Lambda of their own. */
export const buildManagementApp = (config: Config, { catalog, batches, reports, suggestions, brands, ...adapters }: ManagementAdapters, extras: AppExtras = {}): ServiceApp => {
  const app = createServiceApp({
    service: `${SERVICE_NAME}-management-query`,
    side: 'query',
    env: config.env,
    version: config.version,
    authentication: 'own',
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(extras.logStream ? { logStream: extras.logStream } : {}),
  });
  const { clock = { now: () => new Date() }, ids = { next: () => ulid() } } = adapters;
  registerManagementRoutes(createAdminApi(app, { ...adapters, slug: SERVICE_SLUG, major: API_MAJOR, clock, ids }), { catalog, batches, reports, suggestions, brands, clock });
  return app;
};
