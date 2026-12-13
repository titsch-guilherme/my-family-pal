import { createHmac } from 'node:crypto';
import type { FastifyServerOptions } from 'fastify';
import type { ServiceSide } from './context.ts';

/** Allowlist-first: the access log only holds named fields; the redaction below is the safety net. */
export const REDACT_PATHS: ReadonlyArray<string> = [
  'req.headers.authorization',
  'req.headers.cookie',
  'headers.authorization',
  'headers.cookie',
  'req.headers["x-mfp-test-key"]',
  'headers["x-mfp-test-key"]',
  'authorization',
  'cookie',
  '*.authorization',
  '*.cookie',
  '*.password',
  '*.token',
  '*.accessToken',
  '*.refreshToken',
  '*.idToken',
  '*.email',
  '*.phone',
  'body',
  '*.body',
];

/** HMAC with a per-environment secret: `actor_hash` / `family_hash` (padroes-obrigatorios, section 1). */
export const createPseudonymizer =
  (secret: string) =>
  (value: string): string =>
    createHmac('sha256', secret).update(value).digest('hex').slice(0, 16);

export interface LoggerConfig {
  readonly service: string;
  readonly side: ServiceSide;
  readonly env: string;
  readonly version: string;
  readonly level: string;
  readonly stream?: { write(message: string): void } | undefined;
}

export const buildLoggerOptions = (cfg: LoggerConfig): NonNullable<FastifyServerOptions['logger']> => {
  const base = {
    level: cfg.level,
    messageKey: 'message',
    base: { service: cfg.service, side: cfg.side, env: cfg.env, version: cfg.version },
    timestamp: () => `,"timestamp":"${new Date().toISOString()}"`,
    formatters: { level: (label: string) => ({ level: label.toUpperCase() }) },
    redact: { paths: [...REDACT_PATHS], censor: '[REDACTED]' },
  };
  return cfg.stream ? { ...base, stream: cfg.stream } : base;
};
