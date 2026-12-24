import { createServiceApp, type ServiceApp } from '@mfp/service-kit';
import { operationsOf } from '../adapters/inbound/http/operations.ts';
import { registerRoutes } from '../adapters/inbound/http/routes.ts';
import type { Container } from './container.ts';

export interface AppExtras {
  readonly logStream?: { write(message: string): void };
}

/** Fastify app of the agent, used by runtime.ts, server.ts and the tests. */
export const buildApp = ({ config, authenticator, handlers }: Container, extras: AppExtras = {}): ServiceApp => {
  const app = createServiceApp({
    service: 'api-agente',
    side: 'agent',
    env: config.env,
    version: config.version,
    authentication: 'own',
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(extras.logStream ? { logStream: extras.logStream } : {}),
  });
  registerRoutes(app, { authenticator, operations: operationsOf(handlers) });
  return app;
};
