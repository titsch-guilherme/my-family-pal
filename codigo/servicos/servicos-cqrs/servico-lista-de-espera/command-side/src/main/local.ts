import { assertLocalEnv, devHeaderIdentity, isLocalEnv } from '@mfp/service-kit/local';
import { MemoryMailer } from '../adapters/outbound/memory/memory-mailer.ts';
import { MemoryRequestCounter } from '../adapters/outbound/memory/memory-request-counter.ts';
import { MemoryWaitlistRepository } from '../adapters/outbound/memory/memory-waitlist-repository.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

/** Development secret of the email hash and link tokens: only in local/test (the IaC injects the real one). */
export const LOCAL_WAITLIST_SECRET = 'local-waitlist-secret-not-for-deployed-environments';

type Vars = Readonly<Record<string, string | undefined>>;

/** Variables of a local run: the development secret when none is given (local/test only). */
export const withLocalDefaults = (vars: Vars): Vars =>
  isLocalEnv(vars.SERVICE_ENV ?? 'local') && !vars.WAITLIST_SECRET ? { ...vars, WAITLIST_SECRET: LOCAL_WAITLIST_SECRET } : vars;

/**
 * Local composition root (ADR-0067): `server.ts` (pnpm local:up) and the tests. Adds the in-memory table and counter
 * (`STORE=memory`), the memory mailer (`MAILER=memory`, the confirmation email is not sent locally) and the
 * `x-dev-actor` identity. No Lambda entry point imports this file.
 */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory = config.store === 'memory' ? { entries: new MemoryWaitlistRepository(), counter: new MemoryRequestCounter() } : {};
  const mailer = config.mailer === 'memory' ? { mailer: new MemoryMailer() } : {};
  return createContainer(config, { ...memory, ...mailer, localIdentity: devHeaderIdentity, ...overrides });
};
