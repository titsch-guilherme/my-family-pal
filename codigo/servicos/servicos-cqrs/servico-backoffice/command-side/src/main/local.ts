import { assertLocalEnv } from '@mfp/service-kit/local';
import type { ClaimsSource } from '../adapters/inbound/http/session-hook.ts';
import { MemoryAuditTrail, MemoryExportStore, MemoryOperatorDirectory, createMemoryControlStores } from '../adapters/outbound/memory/memory-backoffice.ts';
import type { Operator } from '../domain/operator.ts';
import type { Clock } from '../ports/backoffice.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

/** Header (JSON) with the claims of the access token in local runs and tests. */
export const DEV_CLAIMS_HEADER = 'x-dev-operator-claims';
export const LOCAL_WEB_CLIENT = 'local-web-admin-app';

const headerClaims: ClaimsSource = (request) => {
  const raw = request.headers[DEV_CLAIMS_HEADER];
  if (typeof raw !== 'string') return undefined;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return undefined;
  }
};

const operator = (operatorId: string, name: string, roles: Operator['roles']): Operator => ({
  operatorId,
  name,
  email: `${operatorId}@my-family-pal.com`,
  roles,
  status: 'active',
  totp: true,
  invitedAt: undefined,
});

/** The people of the approved prototype of the operators' page. */
export const LOCAL_OPERATORS: ReadonlyArray<Operator> = [
  operator('rafa', 'Rafa', ['platform-admin']),
  operator('bia', 'Bia', ['support']),
  operator('caio', 'Caio', ['catalog-curator']),
];

const systemClock: Clock = { now: () => new Date() };

export const createLocalAdapters = (clock: Clock = systemClock) => ({
  operators: new MemoryOperatorDirectory(LOCAL_OPERATORS, clock),
  passkeys: { count: () => Promise.resolve(1) },
  stores: createMemoryControlStores(),
  trail: new MemoryAuditTrail(),
  exports: new MemoryExportStore(clock),
});

/** Local composition root (ADR-0067): `server.ts` and the tests. No Lambda entry point imports this file. */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  return createContainer(
    { ...config, channels: { [LOCAL_WEB_CLIENT]: 'web', ...config.channels } },
    { adapters: createLocalAdapters(overrides.clock), claims: headerClaims, ...overrides },
  );
};
