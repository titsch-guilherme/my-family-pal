import { MemoryMailer } from '../src/adapters/outbound/memory/memory-mailer.ts';
import { MemoryWaitlistRepository } from '../src/adapters/outbound/memory/memory-waitlist-repository.ts';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import { LOCAL_WAITLIST_SECRET, createLocalContainer as createContainer } from '../src/main/local.ts';

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
  waitlistSecret: LOCAL_WAITLIST_SECRET,
  siteOrigin: 'https://my-family-pal.com',
  mailer: 'memory',
  mailFrom: undefined,
  sesConfigurationSet: undefined,
};

export const START = new Date('2026-12-13T12:00:00.000Z');

/** App with in-memory table and mailer, a clock the test moves, and ULID-shaped sequential ids. */
export const makeApp = async () => {
  const entries = new MemoryWaitlistRepository();
  const mailer = new MemoryMailer();
  const clock = { at: new Date(START), now() { return new Date(this.at); }, advance(ms: number) { this.at = new Date(this.at.getTime() + ms); } };
  let seq = 0;
  const container = await createContainer(testConfig, {
    entries,
    mailer,
    clock,
    ids: { next: () => `01JF8Y${String(++seq).padStart(20, '0')}` },
  });
  const app = buildApp(container);
  /** Runs the confirmation email reaction for every event the outbox received since the last call (as the bus would). */
  let delivered = 0;
  const deliverEmails = async () => {
    for (const event of entries.outbox.slice(delivered)) {
      if (event.type === 'WaitlistSignupRequested') await container.handlers.sendConfirmation({ entryId: event.aggregateId });
    }
    delivered = entries.outbox.length;
  };
  const post = (name: string, body: unknown, headers: Record<string, string> = {}) =>
    app.inject({ method: 'POST', url: `/api/waitlist/v1/commands/${name}`, payload: body as object, headers });
  return { app, container, entries, mailer, clock, post, deliverEmails };
};

/** Token of a landing link in an email (`.../waitlist/<page>/#t=<token>`). */
export const tokenFrom = (text: string, page: 'confirm' | 'leave'): string => {
  const match = new RegExp(`/waitlist/${page}/#t=([A-Za-z0-9_-]+)`).exec(text);
  if (!match?.[1]) throw new Error(`no ${page} link`);
  return match[1];
};

export const JOIN = { email: 'Ana@Example.com', locale: 'en-US', consentTextVersion: 'wl-2026-12-08' } as const;
