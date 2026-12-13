import { ulid, type LocalIdentity } from '@mfp/service-kit';
import { confirmWaitlistEmail, joinWaitlist, leaveWaitlist, removeRejectedAddress } from '../application/commands.ts';
import { sendConfirmationEmail } from '../application/confirmation-email.ts';
import { admitRequest } from '../application/request-limit.ts';
import { createHmacTokenKeys } from '../adapters/outbound/crypto/hmac-token-keys.ts';
import type { Clock, IdGenerator, Mailer, RequestCounter, TokenKeys, WaitlistRepository } from '../ports/waitlist.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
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
  readonly localIdentity?: LocalIdentity;
  readonly entries?: WaitlistRepository;
  readonly mailer?: Mailer;
  readonly counter?: RequestCounter;
  readonly keys?: TokenKeys;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
}

const AWS = 'the AWS composition only builds DynamoDB and SES adapters; the in-memory ones live in main/local.ts (ADR-0067)';

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

/**
 * Composition root of the AWS artifacts (the three Lambda entry points): DynamoDB and SES only, loaded by dynamic
 * import. The in-memory table, counter and mailer, the development secret and the local identity come from `local.ts`
 * (server.ts and tests), never imported from here, so they stay out of the Lambda bundles (ADR-0067).
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let entries = overrides.entries;
  let counter = overrides.counter;
  if (!entries || !counter) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
    const { DynamoWaitlistRepository } = await import('../adapters/outbound/dynamodb/dynamo-waitlist-repository.ts');
    const { DynamoRequestCounter } = await import('../adapters/outbound/dynamodb/dynamo-request-counter.ts');
    const client = createDocumentClient();
    entries ??= new DynamoWaitlistRepository(client, config.tableName as string);
    counter ??= new DynamoRequestCounter(client, config.tableName as string);
  }
  let mailer = overrides.mailer;
  if (!mailer) {
    if (config.mailer !== 'ses') throw new Error(`MAILER=${config.mailer}: ${AWS}`);
    const { createSesMailer } = await import('../adapters/outbound/ses/ses-mailer.ts');
    mailer = createSesMailer({ from: config.mailFrom as string, configurationSet: config.sesConfigurationSet as string });
  }
  const keys = overrides.keys ?? createHmacTokenKeys(config.waitlistSecret);
  const clock = overrides.clock ?? systemClock;
  const deps = { entries, keys, clock, ids: overrides.ids ?? ulidGenerator };
  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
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
