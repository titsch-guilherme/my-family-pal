import { createServiceApp, type ServiceApp } from '@mfp/service-kit';
import { registerCommandRoutes } from '../adapters/inbound/http/routes.ts';
import { SERVICE_NAME } from '../service-info.ts';
import type { Container } from './container.ts';

export interface AppExtras {
  readonly logStream?: { write(message: string): void };
}

/** Builds the Fastify app of the public commands from the container. Used by lambda.ts, server.ts and the tests. */
export const buildApp = (container: Container, extras: AppExtras = {}): ServiceApp => {
  const { config } = container;
  const app = createServiceApp({
    service: `${SERVICE_NAME}-command`,
    side: 'command',
    env: config.env,
    version: config.version,
    // Small public bodies only (an email of up to 254 characters or a token, ADR-0037 §6).
    bodyLimit: 4 * 1024,
    ...(container.localIdentity ? { localIdentity: container.localIdentity } : {}),
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(extras.logStream ? { logStream: extras.logStream } : {}),
  });
  registerCommandRoutes(app, container.handlers);
  return app;
};
