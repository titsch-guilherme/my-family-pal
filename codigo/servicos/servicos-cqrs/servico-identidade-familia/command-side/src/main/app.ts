import { createServiceApp, type ServiceApp } from '@mfp/service-kit';
import { registerCommandRoutes } from '../adapters/inbound/http/routes.ts';
import { registerPasswordRoutes } from '../adapters/inbound/http/password-routes.ts';
import { registerTestAccountRoutes } from '../adapters/inbound/http/test-account-routes.ts';
import { SERVICE_NAME } from '../service-info.ts';
import { MIN_TEST_KEY_LENGTH } from './config.ts';
import type { Container } from './container.ts';

export interface AppExtras {
  readonly logStream?: { write(message: string): void };
}

/** Monta o app Fastify do lado command a partir do container. Usado por lambda.ts, server.ts e pelos testes. */
export const buildApp = (container: Container, extras: AppExtras = {}): ServiceApp => {
  const { config } = container;
  const app = createServiceApp({
    service: `${SERVICE_NAME}-command`,
    side: 'command',
    env: config.env,
    version: config.version,
    idempotencyStore: container.idempotencyStore,
    ...(container.localIdentity ? { localIdentity: container.localIdentity } : {}),
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(extras.logStream ? { logStream: extras.logStream } : {}),
  });
  registerCommandRoutes(app, container.handlers, config.passwordSignIn.clientId);
  registerPasswordRoutes(app, container.passwordSignIn, container.localIdentity);
  // E2E test accounts (ADR-0066): the routes only exist where the capability was configured, never in prod.
  if (container.testAccounts && config.testAccounts) {
    // An unread key (see main/secrets.ts) must never become a route that accepts the empty string.
    if (config.testAccounts.key.length < MIN_TEST_KEY_LENGTH) throw new Error('The test account key was not loaded.');
    registerTestAccountRoutes(app, container.testAccounts, config.testAccounts.key);
  }
  return app;
};
