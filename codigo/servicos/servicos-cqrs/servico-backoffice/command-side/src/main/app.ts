import { createServiceApp, type ServiceApp } from '@mfp/service-kit';
import { COMMAND_OPERATIONS, registerCommandRoutes } from '../adapters/inbound/http/command-routes.ts';
import { QUERY_OPERATIONS, registerQueryRoutes } from '../adapters/inbound/http/query-routes.ts';
import { installOperatorSession } from '../adapters/inbound/http/session-hook.ts';
import { registerTestOperatorRoutes } from '../adapters/inbound/http/test-operator-routes.ts';
import { SERVICE_NAME } from '../service-info.ts';
import type { Container } from './container.ts';

export interface AppExtras {
  readonly logStream?: { write(message: string): void };
}

/** The app of one side: each Lambda serves only its own routes, with its own permissions. */
export const buildApp = (container: Container, side: 'command' | 'query', extras: AppExtras = {}): ServiceApp => {
  const { config, claims, open, auditor, stores, clock, ids, commands, queries, testOperators } = container;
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
  installOperatorSession(app, { side, operations: side === 'command' ? COMMAND_OPERATIONS : QUERY_OPERATIONS, claims, open, auditor });
  if (side === 'command') {
    registerCommandRoutes(app, { handlers: commands, confirmations: stores.confirmations, auditor, clock, ids });
    if (config.testOperatorKey) registerTestOperatorRoutes(app, testOperators, config.testOperatorKey);
  } else registerQueryRoutes(app, queries, auditor);
  return app;
};
