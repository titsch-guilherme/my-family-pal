import type { Clock } from '@mfp/admin-kit/core';
import { LOCAL_MCP_CLIENT, LOCAL_OPERATORS, LOCAL_WEB_CLIENT, headerClaims } from '@mfp/admin-kit/local';
import { assertLocalEnv } from '@mfp/service-kit/local';
import { MemoryAuditTrail, MemoryExportStore, MemoryOperatorDirectory, MemoryOwnPasskeys, createMemoryControlStores } from '../adapters/outbound/memory/memory-backoffice.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

const systemClock: Clock = { now: () => new Date() };

export const createLocalAdapters = (clock: Clock = systemClock) => ({
  operators: new MemoryOperatorDirectory(LOCAL_OPERATORS, clock),
  passkeys: new MemoryOwnPasskeys(),
  stores: createMemoryControlStores(),
  trail: new MemoryAuditTrail(),
  exports: new MemoryExportStore(clock),
  channels: { [LOCAL_WEB_CLIENT]: 'web' as const, [LOCAL_MCP_CLIENT]: 'mcp' as const },
});

/** Local composition root (ADR-0067): `server.ts` and the tests. No Lambda entry point imports this file. */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  return createContainer(config, { adapters: createLocalAdapters(overrides.clock), claims: headerClaims, ...overrides });
};
