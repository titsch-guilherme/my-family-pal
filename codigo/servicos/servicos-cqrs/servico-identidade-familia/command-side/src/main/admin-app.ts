import { createAdminApi, type AdminApiOptions } from '@mfp/admin-kit';
import { createServiceApp, type IdempotencyStore, type ServiceApp } from '@mfp/service-kit';
import type { ExportParts } from '@mfp/service-kit/data-export';
import { registerAdminCommands } from '../adapters/inbound/http/admin-routes.ts';
import { createAdminActions } from '../application/admin-actions.ts';
import { createRevealSensitiveData } from '../application/reveal-sensitive-data.ts';
import type { AccessLog } from '../ports/access-log.ts';
import type { IdentityRepository } from '../ports/identity-repository.ts';
import type { RevealStore } from '../ports/reveal-store.ts';
import type { SessionDirectory } from '../ports/sign-in-directory.ts';
import { API_MAJOR, SERVICE_NAME, SERVICE_SLUG } from '../service-info.ts';
import type { AppExtras } from './app.ts';
import type { Config } from './config.ts';

export interface AdminContainer {
  readonly config: Pick<Config, 'env' | 'version' | 'logLevel' | 'pseudonymSecret'>;
  readonly repo: IdentityRepository;
  readonly sessions: SessionDirectory;
  readonly accesses: AccessLog;
  readonly reveals: RevealStore;
  readonly exports: ExportParts;
  readonly idempotencyStore: IdempotencyStore;
  readonly admin: Omit<AdminApiOptions, 'slug' | 'major'>;
}

/** App of the operators, apart from the families' one: another sign-in, another function (ADR-0061). */
export const buildAdminApp = ({ config, repo, sessions, accesses, reveals, exports, idempotencyStore, admin }: AdminContainer, extras: AppExtras = {}): ServiceApp => {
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
  const { clock, ids } = admin;
  registerAdminCommands(createAdminApi(app, { slug: SERVICE_SLUG, major: API_MAJOR, ...admin }), {
    actions: createAdminActions({ repo, sessions, accesses, exports, clock, ids }),
    revealSensitiveData: createRevealSensitiveData({ families: repo, reveals, clock, ids }),
  });
  return app;
};
