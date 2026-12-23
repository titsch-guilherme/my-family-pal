import { createConversationHandlers } from '../application/conversations.ts';
import { getAssistantStartHandler } from '../application/get-assistant-start.ts';
import type { Handlers } from '../application/handlers.ts';
import { HttpMemberContextReader } from '../adapters/outbound/tools/http-member-context-reader.ts';
import { ServiceClient } from '../adapters/outbound/tools/service-client.ts';
import type { Authenticator } from '../ports/authenticator.ts';
import type { AvailabilityReader } from '../ports/availability-reader.ts';
import type { Clock, ConversationRepository } from '../ports/conversation-repository.ts';
import type { MemberContextReader } from '../ports/member-context.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly authenticator: Authenticator;
  readonly handlers: Handlers;
}

export interface Overrides {
  readonly authenticator?: Authenticator;
  readonly conversations?: ConversationRepository;
  readonly members?: MemberContextReader;
  readonly availability?: AvailabilityReader;
  readonly clock?: Clock;
}

const systemClock: Clock = { now: () => new Date() };

/** The conversation loop (CMD-SendMessage) does not exist yet, so the assistant answers nobody. */
const noModelYet: AvailabilityReader = { read: () => Promise.resolve({ state: 'unavailable' }) };

const cognitoAuthenticator = async (config: Config): Promise<Authenticator> => {
  if (!config.cognito) throw new Error('Cognito is not configured (the local identity lives in main/local.ts, ADR-0067).');
  const { CognitoAuthenticator, createCognitoVerifier } = await import('../adapters/outbound/auth/cognito-authenticator.ts');
  return new CognitoAuthenticator(createCognitoVerifier(config.cognito));
};

const dynamoConversations = async (config: Config): Promise<ConversationRepository> => {
  if (config.store !== 'dynamodb' || !config.tableName) {
    throw new Error(`STORE=${config.store}: the in-memory adapters live in main/local.ts (ADR-0067).`);
  }
  const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
  const { DynamoConversationRepository } = await import('../adapters/outbound/dynamodb/dynamo-conversation-repository.ts');
  return new DynamoConversationRepository(createDocumentClient(), config.tableName);
};

/** Composition root of the AWS artifact. `overrides` is for the tests and the local composition (`local.ts`). */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  const authenticator = overrides.authenticator ?? (await cognitoAuthenticator(config));
  const conversations = overrides.conversations ?? (await dynamoConversations(config));
  return {
    config,
    authenticator,
    handlers: {
      getAssistantStart: getAssistantStartHandler({
        members: overrides.members ?? new HttpMemberContextReader(new ServiceClient(config.apiBaseUrl)),
        availability: overrides.availability ?? noModelYet,
      }),
      conversations: createConversationHandlers({ conversations, clock: overrides.clock ?? systemClock }),
    },
  };
};
