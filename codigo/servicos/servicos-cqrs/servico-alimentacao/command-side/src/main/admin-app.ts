import { createAdminApi, type AdminApiOptions } from '@mfp/admin-kit';
import { createServiceApp, type IdempotencyStore, type ServiceApp } from '@mfp/service-kit';
import { registerAdminCommands } from '../adapters/inbound/http/admin-routes.ts';
import { adminFoodCommands } from '../application/admin-food-commands.ts';
import { adminMemberCommands } from '../application/admin-member-commands.ts';
import { adminMenuCommands } from '../application/admin-menu-commands.ts';
import { adminRecipeCommands } from '../application/admin-recipe-commands.ts';
import type { RecipeDeps } from '../application/recipe-commands.ts';
import type { Reveals } from '../ports/reveals.ts';
import { API_MAJOR, SERVICE_NAME, SERVICE_SLUG } from '../service-info.ts';
import type { AppExtras } from './app.ts';
import type { Config } from './config.ts';

export interface AdminContainer extends Pick<RecipeDeps, 'store' | 'baseCatalog' | 'directory'> {
  readonly config: Pick<Config, 'env' | 'version' | 'logLevel' | 'pseudonymSecret'>;
  readonly reveals: Reveals;
  readonly idempotencyStore: IdempotencyStore;
  readonly admin: Omit<AdminApiOptions, 'slug' | 'major'>;
}

/** App of the operators, apart from the families' one: another sign-in, another function (ADR-0061). */
export const buildAdminApp = ({ config, idempotencyStore, admin, reveals, ...stores }: AdminContainer, extras: AppExtras = {}): ServiceApp => {
  const app = createServiceApp({
    service: `${SERVICE_NAME}-admin-command`,
    side: 'command',
    env: config.env,
    version: config.version,
    authentication: 'own',
    idempotencyStore,
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(extras.logStream ? { logStream: extras.logStream } : {}),
  });
  const deps: RecipeDeps = { ...stores, clock: admin.clock, ids: admin.ids };
  registerAdminCommands(createAdminApi(app, { slug: SERVICE_SLUG, major: API_MAJOR, ...admin }), {
    ...adminRecipeCommands(deps),
    ...adminMenuCommands(deps),
    ...adminFoodCommands(deps),
    ...adminMemberCommands({ ...deps, reveals }),
  });
  return app;
};
