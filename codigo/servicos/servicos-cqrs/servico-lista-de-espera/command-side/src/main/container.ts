import { ulid } from '@mfp/service-kit';
import { confirmWaitlistEmail, joinWaitlist, leaveWaitlist, removeRejectedAddress } from '../application/commands.ts';
import { sendConfirmationEmail } from '../application/confirmation-email.ts';
import { admitRequest } from '../application/request-limit.ts';
import { createHmacTokenKeys } from '../adapters/outbound/crypto/hmac-token-keys.ts';
import { MemoryMailer } from '../adapters/outbound/memory/memory-mailer.ts';
import { MemoryRequestCounter } from '../adapters/outbound/memory/memory-request-counter.ts';
import { MemoryWaitlistRepository } from '../adapters/outbound/memory/memory-waitlist-repository.ts';
import type { Clock, IdGenerator, Mailer, RequestCounter, TokenKeys, WaitlistRepository } from '../ports/waitlist.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly handlers: {
    readonly join: ReturnType<typeof joinWaitlist>;
    readonly confirm: ReturnType<typeof confirmWaitlistEmail>;
    readonly leave: ReturnType<typeof leaveWaitlist>;
    readonly removeRejected: ReturnType<typeof removeRejectedAddress>;
    readonly sendConfirmation: ReturnType<typeof sendConfirmationEmail>;
    readonly admit: ReturnType<typeof admitRequest>;
  };
}

export interface Overrides {
  readonly entries?: WaitlistRepository;
  readonly mailer?: Mailer;
  readonly counter?: RequestCounter;
  readonly keys?: TokenKeys;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
}

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

/**
 * Composition root: the only place that knows concrete adapters. The AWS SDK is only loaded in `dynamodb`/`ses` mode
 * (dynamic import). `overrides` is for tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let entries = overrides.entries;
  let counter = overrides.counter;
  if (config.store === 'dynamodb' && (!entries || !counter)) {
    const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
    const { DynamoWaitlistRepository } = await import('../adapters/outbound/dynamodb/dynamo-waitlist-repository.ts');
    const { DynamoRequestCounter } = await import('../adapters/outbound/dynamodb/dynamo-request-counter.ts');
    const client = createDocumentClient();
    entries ??= new DynamoWaitlistRepository(client, config.tableName as string);
    counter ??= new DynamoRequestCounter(client, config.tableName as string);
  }
  entries ??= new MemoryWaitlistRepository();
  counter ??= new MemoryRequestCounter();
  let mailer = overrides.mailer;
  if (!mailer) {
    if (config.mailer === 'ses') {
      const { createSesMailer } = await import('../adapters/outbound/ses/ses-mailer.ts');
      mailer = createSesMailer({ from: config.mailFrom as string, configurationSet: config.sesConfigurationSet as string });
    } else {
      mailer = new MemoryMailer();
    }
  }
  const keys = overrides.keys ?? createHmacTokenKeys(config.waitlistSecret);
  const clock = overrides.clock ?? systemClock;
  const deps = { entries, keys, clock, ids: overrides.ids ?? ulidGenerator };
  return {
    config,
    handlers: {
      join: joinWaitlist(deps),
      confirm: confirmWaitlistEmail(deps),
      leave: leaveWaitlist(deps),
      removeRejected: removeRejectedAddress(deps),
      sendConfirmation: sendConfirmationEmail({ entries, keys, mailer, origin: config.siteOrigin }),
      admit: admitRequest({ counter, keys, clock }),
    },
  };
};
