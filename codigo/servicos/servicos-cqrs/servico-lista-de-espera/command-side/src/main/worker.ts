import { createWorker, type Worker } from '@mfp/service-kit';
import { SERVICE_NAME } from '../service-info.ts';
import type { Config } from './config.ts';

/** Logger and metrics of the SQS reactions (same rules as the HTTP app, padroes-obrigatorios §1 and §6). */
export const workerFor = (config: Config, name: string): Worker =>
  createWorker({
    service: `${SERVICE_NAME}-${name}`,
    metricsService: SERVICE_NAME,
    side: 'command',
    env: config.env,
    version: config.version,
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
  });
