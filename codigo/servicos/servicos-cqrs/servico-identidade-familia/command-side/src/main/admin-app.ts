import { createAdminApi, type AdminApiOptions } from '@mfp/admin-kit';
import { createServiceApp, type IdempotencyStore, type ServiceApp } from '@mfp/service-kit';
import { registerAdminCommands } from '../adapters/inbound/http/admin-routes.ts';
import { createRevealSensitiveData } from '../application/reveal-sensitive-data.ts';
import type { IdentityRepository } from '../ports/identity-repository.ts';
import type { RevealStore } from '../ports/reveal-store.ts';
import { API_MAJOR, SERVICE_NAME, SERVICE_SLUG } from '../service-info.ts';
import type { AppExtras } from './app.ts';
import type { Config } from './config.ts';

export interface AdminContainer {
  readonly config: Pick<Config, 'env' | 'version' | 'logLevel' | 'pseudonymSecret'>;
  readonly families: Pick<IdentityRepository, 'getFamily'>;
  readonly reveals: RevealStore;
  readonly idempotencyStore: IdempotencyStore;
  readonly admin: Omit<AdminApiOptions, 'slug' | 'major'>;
}

/** App of the operators, apart from the families' one: another sign-in, another function (ADR-0061). */
export const buildAdminApp = ({ config, families, reveals, idempotencyStore, admin }: AdminContainer, extras: AppExtras = {}): ServiceApp => {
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
  registerAdminCommands(createAdminApi(app, { slug: SERVICE_SLUG, major: API_MAJOR, ...admin }), {
    revealSensitiveData: createRevealSensitiveData({ families, reveals, clock: admin.clock, ids: admin.ids }),
  });
  return app;
};
