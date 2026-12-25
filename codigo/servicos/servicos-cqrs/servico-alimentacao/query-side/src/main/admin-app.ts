import { createAdminApi, type AdminApiOptions } from '@mfp/admin-kit';
import { createServiceApp, type ServiceApp } from '@mfp/service-kit';
import { registerAdminQueries } from '../adapters/inbound/http/admin-routes.ts';
import { createAdminFoodQueries } from '../application/admin-food-queries.ts';
import { createAdminMemberQueries } from '../application/admin-member-queries.ts';
import { createAdminMenuQueries } from '../application/admin-menu-queries.ts';
import { createAdminRecipeQueries } from '../application/admin-recipe-queries.ts';
import { createMemberDataQuery } from '../application/member-data.ts';
import type { BaseCatalogSource, ReadModel } from '../ports/read-model.ts';
import { API_MAJOR, SERVICE_NAME, SERVICE_SLUG } from '../service-info.ts';
import type { AppExtras } from './app.ts';
import type { Config } from './config.ts';

export interface AdminContainer {
  readonly config: Pick<Config, 'env' | 'version' | 'logLevel' | 'pseudonymSecret'>;
  readonly views: ReadModel;
  readonly baseCatalog: BaseCatalogSource;
  readonly admin: Omit<AdminApiOptions, 'slug' | 'major'>;
}

/** App of the operators, apart from the families' one: another sign-in, another function (ADR-0061). */
export const buildAdminApp = ({ config, views, baseCatalog, admin }: AdminContainer, extras: AppExtras = {}): ServiceApp => {
  const app = createServiceApp({
    service: `${SERVICE_NAME}-admin-query`,
    side: 'query',
    env: config.env,
    version: config.version,
    authentication: 'own',
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(extras.logStream ? { logStream: extras.logStream } : {}),
  });
  registerAdminQueries(createAdminApi(app, { slug: SERVICE_SLUG, major: API_MAJOR, ...admin }), {
    ...createAdminRecipeQueries(views, admin.clock),
    ...createAdminMenuQueries(views),
    ...createAdminFoodQueries(views, baseCatalog),
    ...createAdminMemberQueries(views, baseCatalog, admin.clock),
    memberData: createMemberDataQuery(views, admin.clock),
  });
  return app;
};
