import { ulid } from '@mfp/service-kit';
import { CognitoAiClients, createCognitoClient } from '../adapters/outbound/auth/cognito-ai-clients.ts';
import { DynamoClientUses } from '../adapters/outbound/dynamodb/dynamo-client-uses.ts';
import { createDocumentClient, DynamoMemberStore } from '../adapters/outbound/dynamodb/dynamo-member-store.ts';
import { createEventBridgeClient, EventActionRecords } from '../adapters/outbound/eventbridge/event-action-records.ts';
import { AgentControls } from '../adapters/outbound/functions/agent-controls.ts';
import { createLambdaClient } from '../adapters/outbound/functions/ask-function.ts';
import { IdentityMemberAccess } from '../adapters/outbound/functions/identity-member-access.ts';
import { IdentityServiceTokens } from '../adapters/outbound/functions/identity-service-tokens.ts';
import type { AppParts } from './app.ts';

/** Composition on AWS. The functions of the other services have no route: this server asks them by name, with IAM. */
export const createAwsParts = (vars: Readonly<Record<string, string | undefined>>): AppParts => {
  const read = (name: string): string => {
    const value = vars[name];
    if (!value) throw new Error(`${name} is required.`);
    return value;
  };
  const functions = createLambdaClient();
  const documents = createDocumentClient();
  const table = read('TABLE_NAME');
  return {
    clients: new CognitoAiClients(createCognitoClient(), read('USER_POOL_ID'), new DynamoClientUses(documents, table)),
    access: new IdentityMemberAccess(functions, read('ACCESS_FUNCTION')),
    controls: new AgentControls(functions, read('CONTROLS_FUNCTION')),
    tokens: new IdentityServiceTokens(functions, read('TOKENS_FUNCTION')),
    store: new DynamoMemberStore(documents, table),
    records: new EventActionRecords(createEventBridgeClient(), read('EVENT_BUS_NAME'), () => ulid()),
  };
};
