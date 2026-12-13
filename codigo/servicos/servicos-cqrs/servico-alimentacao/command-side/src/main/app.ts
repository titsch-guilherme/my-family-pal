import { createServiceApp, type ServiceApp } from '@mfp/service-kit';
import { registerCommandRoutes } from '../adapters/inbound/http/routes.ts';
import { SERVICE_NAME } from '../service-info.ts';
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
    ...(container.localIdentity ? { localIdentity: container.localIdentity } : {}),
    idempotencyStore: container.idempotencyStore,
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(extras.logStream ? { logStream: extras.logStream } : {}),
  });
  registerCommandRoutes(app, container.handlers);
  return app;
};
