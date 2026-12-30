// Lambda entry of the removal of the clients nobody uses (ADR-0093), invoked by an EventBridge schedule.
import { setTimeout as wait } from 'node:timers/promises';
import { createCognitoClient } from '../adapters/outbound/auth/cognito-ai-clients.ts';
import { CognitoClientRegistry } from '../adapters/outbound/auth/cognito-client-registry.ts';
import { DynamoClientUses } from '../adapters/outbound/dynamodb/dynamo-client-uses.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/dynamo-member-store.ts';
import { removeUnusedClients, type RemovalResult } from '../application/remove-unused-clients.ts';

/** Before the function times out. */
const RUN_MS = 13 * 60 * 1_000;
/** At most 5 questions a second of the 15 that Cognito takes for the account. */
const PAUSE_MS = 200;

const { USER_POOL_ID, TABLE_NAME } = process.env;
if (!USER_POOL_ID || !TABLE_NAME) throw new Error('USER_POOL_ID and TABLE_NAME are required.');
const registry = new CognitoClientRegistry(createCognitoClient(), USER_POOL_ID);
const uses = new DynamoClientUses(createDocumentClient(), TABLE_NAME);

export const handler = async (): Promise<RemovalResult> => {
  const result = await removeUnusedClients(registry, uses, { now: () => new Date(), pause: () => wait(PAUSE_MS), endsAt: new Date(Date.now() + RUN_MS) });
  console.log(JSON.stringify({ level: result.failed > 0 || !result.finished ? 'warn' : 'info', msg: 'unused AI clients removed', ...result }));
  return result;
};
