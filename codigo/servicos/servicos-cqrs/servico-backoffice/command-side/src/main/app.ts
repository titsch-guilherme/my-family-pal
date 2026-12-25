import { createAdminApi } from '@mfp/admin-kit';
import { createServiceApp, type ServiceApp } from '@mfp/service-kit';
import { registerCommandRoutes } from '../adapters/inbound/http/command-routes.ts';
import { registerQueryRoutes } from '../adapters/inbound/http/query-routes.ts';
import { registerTestOperatorRoutes } from '../adapters/inbound/http/test-operator-routes.ts';
import { API_MAJOR, SERVICE_NAME, SERVICE_SLUG } from '../service-info.ts';
import type { Container } from './container.ts';

export interface AppExtras {
  readonly logStream?: { write(message: string): void };
}

/** The app of one side: each Lambda serves only its own routes, with its own permissions. */
export const buildApp = (container: Container, side: 'command' | 'query', extras: AppExtras = {}): ServiceApp => {
  const { config, claims, operators, trail, channels, stores, clock, ids, commands, queries, testOperators } = container;
  const app = createServiceApp({
    service: `${SERVICE_NAME}-${side}`,
    side,
    env: config.env,
    version: config.version,
    bodyLimit: 16 * 1024,
    // Operators have their own pool and claims: the kit only knows the families' ones.
    authentication: 'own',
    ...(side === 'command' ? { idempotencyStore: stores.idempotency } : {}),
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(extras.logStream ? { logStream: extras.logStream } : {}),
  });
  const admin = createAdminApi(app, {
    slug: SERVICE_SLUG,
    major: API_MAJOR,
    claims,
    operators,
    channels,
    calls: stores.calls,
    connections: stores.connections,
    confirmations: stores.confirmations,
    trail,
    clock,
    ids,
  });
  if (side === 'command') {
    registerCommandRoutes(admin, commands);
    if (config.testOperatorKey) registerTestOperatorRoutes(app, testOperators, config.testOperatorKey);
  } else registerQueryRoutes(admin, queries);
  return app;
};
