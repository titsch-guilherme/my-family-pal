import DeleteAllConversations from '@mfp/contracts/agent/commands/DeleteAllConversations.v1.json' with { type: 'json' };
import DeleteConversation from '@mfp/contracts/agent/commands/DeleteConversation.v1.json' with { type: 'json' };
import GetAssistantStart from '@mfp/contracts/agent/queries/GetAssistantStart.v1.json' with { type: 'json' };
import GetConversation from '@mfp/contracts/agent/queries/GetConversation.v1.json' with { type: 'json' };
import ListConversations from '@mfp/contracts/agent/queries/ListConversations.v1.json' with { type: 'json' };
import type { JsonSchema } from '@mfp/service-kit';
import type { Handlers } from '../../../application/handlers.ts';
import type { Caller } from '../../../ports/caller.ts';

/** One published contract of `codigo/contratos/agent`: the same entry serves `/v1/...` and `/invocations`. */
export interface Operation {
  readonly name: string;
  readonly kind: 'command' | 'query';
  readonly inputSchema: JsonSchema;
  /** `input` already validated against `inputSchema`. */
  readonly run: (caller: Caller, input: never) => Promise<unknown>;
}

/** Without the meta-schema and `x-*` keys, which are documentation and not validation. */
const bodySchema = ({ type, additionalProperties, properties, required }: { type: string; additionalProperties: boolean; properties: object; required: readonly string[] }): JsonSchema => ({
  type,
  additionalProperties,
  properties,
  required,
});

const query = (contract: { title: string; properties: { params: object } }, run: Operation['run']): Operation => ({
  name: contract.title,
  kind: 'query',
  inputSchema: contract.properties.params as JsonSchema,
  run,
});

const command = (contract: Parameters<typeof bodySchema>[0] & { title: string }, run: Operation['run']): Operation => ({
  name: contract.title,
  kind: 'command',
  inputSchema: bodySchema(contract),
  run,
});

export const operationsOf = ({ getAssistantStart, conversations }: Handlers): readonly Operation[] => [
  query(GetAssistantStart, getAssistantStart),
  query(ListConversations, conversations.list),
  query(GetConversation, conversations.get),
  command(DeleteConversation, conversations.delete),
  command(DeleteAllConversations, conversations.deleteAll),
];
