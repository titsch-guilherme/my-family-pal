// Single source of ports, names and registries of the local environment (ADR-0035).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const LOCAL_ROOT = path.resolve(import.meta.dirname, '..');
export const CODE_ROOT = path.resolve(LOCAL_ROOT, '..');
export const STATE_DIR = path.join(LOCAL_ROOT, '.local');

export const BASE_PORTS = {
  gateway: 4000,
  gatewayAdmin: 4001,
  oidc: 4010,
  dynamodb: 8000,
  sqs: 9324,
  sqsUi: 9325,
  webAppShell: 3000,
  webAdminApp: 3200,
  landingPage: 3300,
  agent: 8080,
} as const;

export type PortName = keyof typeof BASE_PORTS;

export const portOffset = (env: NodeJS.ProcessEnv = process.env): number => {
  const raw = env.MFP_LOCAL_PORT_OFFSET ?? '0';
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0 || value > 1000) {
    throw new Error(`MFP_LOCAL_PORT_OFFSET must be an integer between 0 and 1000 (got "${raw}")`);
  }
  return value;
};

export const port = (name: PortName, env: NodeJS.ProcessEnv = process.env): number => BASE_PORTS[name] + portOffset(env);

/** Fake credentials: DynamoDB Local only accepts letters and digits. Never real keys. */
export const FAKE_AWS_ENV = {
  AWS_REGION: 'us-east-1',
  AWS_ACCESS_KEY_ID: 'local',
  AWS_SECRET_ACCESS_KEY: 'local',
} as const;

export const awsEndpoints = (env: NodeJS.ProcessEnv = process.env) => ({
  dynamodb: `http://localhost:${port('dynamodb', env)}`,
  sqs: `http://localhost:${port('sqs', env)}`,
});

export const OIDC_ISSUER_ID = 'mfp-local';

export interface Subscription {
  /** Events whose `type` starts with this prefix are delivered to the consumer queue. */
  readonly eventTypePrefix: string;
  /** Service whose projector consumes the queue, or the consumer of one of its workers. */
  readonly consumer: string;
}

/** Function of the command side with a queue of its own. */
export interface WorkerDefinition {
  readonly consumer: string;
  /** File of the command side that exports `handler`. */
  readonly entry: string;
  /** The handler is also called with an empty event at this interval, as the schedule does in AWS. */
  readonly everySeconds?: number;
  /** Variable of the command side with the queue, when something there writes to it. */
  readonly queueVariable?: string;
  readonly keyVariable?: string;
  /** What the key is named after when two services share it; by default, the consumer. */
  readonly keyOf?: string;
}

export interface ServiceDefinition {
  readonly name: string;
  readonly slug: string;
  readonly commandPort: number;
  readonly queryPort: number;
  readonly subscriptions: readonly Subscription[];
  readonly workers?: readonly WorkerDefinition[];
  /** The queries read the write table: the service has no projector. */
  readonly singleTable?: boolean;
}

export const loadServices = (file = path.join(LOCAL_ROOT, 'config/services.json')): ServiceDefinition[] =>
  (JSON.parse(readFileSync(file, 'utf8')) as { services: ServiceDefinition[] }).services;

export interface Persona {
  readonly uid: string;
  readonly email: string;
  readonly name: string;
  readonly type: 'user' | 'admin';
  /** familyId -> role; filled by the identity service once it exposes memberships. */
  readonly memberships?: Readonly<Record<string, 'admin' | 'member' | 'dependent'>>;
}

export const loadPersonas = (file = path.join(LOCAL_ROOT, 'config/personas.json')): Record<string, Persona> =>
  (JSON.parse(readFileSync(file, 'utf8')) as { personas: Record<string, Persona> }).personas;

/** Dev Cognito and API used by the hybrid-dev profile (real login, ADR-0035 §1). */
export interface HybridDevConfig {
  readonly cognito: {
    readonly region: string;
    readonly userPoolId: string;
    readonly domain: string;
    readonly clients: Readonly<Record<'web-app' | 'app-android' | 'app-ios', string>>;
  };
  readonly devApiBaseUrl: string;
}

export const loadHybridDev = (file = path.join(LOCAL_ROOT, 'config/hybrid-dev.json')): HybridDevConfig =>
  JSON.parse(readFileSync(file, 'utf8')) as HybridDevConfig;

export const cognitoIssuer = (config: HybridDevConfig): string =>
  `https://cognito-idp.${config.cognito.region}.amazonaws.com/${config.cognito.userPoolId}`;

/** How the processes of a run log in and where the web-app sends API calls (set by the orchestrator). */
export const LOGIN_ENV = 'MFP_LOCAL_LOGIN';
export const API_ENV = 'MFP_LOCAL_API';
export type LoginMode = 'local' | 'cognito-dev';
export type ApiMode = 'local' | 'dev';
export const loginMode = (env: NodeJS.ProcessEnv = process.env): LoginMode => (env[LOGIN_ENV] === 'cognito-dev' ? 'cognito-dev' : 'local');
export const apiMode = (env: NodeJS.ProcessEnv = process.env): ApiMode => (env[API_ENV] === 'dev' ? 'dev' : 'local');

export const tableName = (service: string, side: 'write' | 'read'): string => `mfp-local-${service}-${side}`;
export const queueName = (consumer: string): string => `mfp-local-${consumer}-projector`;
export const deadLetterQueueName = (consumer: string): string => `${queueName(consumer)}-dlq`;

export const servicePath = (service: string, side: 'command' | 'query'): string =>
  path.join(CODE_ROOT, 'servicos/servicos-cqrs', service, `${side}-side`);

const workerVariables = ({ workers = [] }: ServiceDefinition, sqs: string): Record<string, string> =>
  Object.fromEntries(
    workers.flatMap(({ consumer, queueVariable, keyVariable, keyOf = consumer }) => [
      ...(queueVariable ? [[queueVariable, `${sqs}/000000000000/${queueName(consumer)}`]] : []),
      // In place of KMS: the same in every process and every run, and it protects nothing.
      ...(keyVariable ? [[keyVariable, createHash('sha256').update(keyOf).digest('base64')]] : []),
    ]),
  );

/** Environment of a service process in the full profile (ADR-0035 §1). */
export const serviceEnv = (
  service: ServiceDefinition,
  side: 'command' | 'query',
  env: NodeJS.ProcessEnv = process.env,
): Record<string, string> => {
  const endpoints = awsEndpoints(env);
  return {
    ...FAKE_AWS_ENV,
    SERVICE_ENV: 'local',
    STORE: 'dynamodb',
    TABLE_NAME: tableName(service.name, side === 'command' || service.singleTable ? 'write' : 'read'),
    PORT: String((side === 'command' ? service.commandPort : service.queryPort) + portOffset(env)),
    AWS_ENDPOINT_URL_DYNAMODB: endpoints.dynamodb,
    AWS_ENDPOINT_URL_SQS: endpoints.sqs,
    ...(side === 'command' ? workerVariables(service, endpoints.sqs) : {}),
  };
};
