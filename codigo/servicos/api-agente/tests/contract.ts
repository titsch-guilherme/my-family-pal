import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import GetAssistantStart from '@mfp/contracts/agent/queries/GetAssistantStart.v1.json' with { type: 'json' };
import GetConversation from '@mfp/contracts/agent/queries/GetConversation.v1.json' with { type: 'json' };
import ListConversations from '@mfp/contracts/agent/queries/ListConversations.v1.json' with { type: 'json' };
import ListMyAssistantActions from '@mfp/contracts/agent/queries/ListMyAssistantActions.v1.json' with { type: 'json' };
import MessageStreamEvent from '@mfp/contracts/agent/stream/MessageStreamEvent.v1.json' with { type: 'json' };

const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats.default(ajv);

const resultOf = (contract: { properties: { result: object } }) => ajv.compile(contract.properties.result);

const validators = {
  GetAssistantStart: resultOf(GetAssistantStart),
  GetConversation: resultOf(GetConversation),
  ListConversations: resultOf(ListConversations),
  ListMyAssistantActions: resultOf(ListMyAssistantActions),
};

/** Problems of a response against the published contract (empty when it conforms). */
export const contractErrors = (name: keyof typeof validators, result: unknown): unknown[] => {
  const validate = validators[name];
  return validate(result) ? [] : (validate.errors ?? []);
};

const validStreamEvent = ajv.compile(MessageStreamEvent);

/** Same, for one event of the stream (`agent/stream/MessageStreamEvent.v1.json`). */
export const streamErrors = (event: unknown): unknown[] => (validStreamEvent(event) ? [] : (validStreamEvent.errors ?? []));
