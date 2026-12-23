// api-agente over HTTP (contracts in codigo/contratos/agent). The routes are `/agent/v1/...`, apart from the `/api` ones.

import { newIdempotencyKey, type StreamingHttpClient } from '@mfp/web-networking';
import type { AssistantGateway, AssistantStart } from '../../domain/assistant-gateway.ts';
import type { AnswerEvent, Conversation, Message, MessagePart } from '../../domain/conversation.ts';

const PATH = '/agent/v1';
const DRAWN: ReadonlySet<string> = new Set<MessagePart['type']>(['text', 'tool_status', 'result_card', 'notice']);

const partOf = (part: MessagePart): MessagePart => (DRAWN.has(part.type) ? part : { type: 'unknown' });
const eventOf = (event: AnswerEvent): AnswerEvent => (event.type === 'part.added' ? { ...event, part: partOf(event.part) } : event);

export function createHttpAssistantGateway(http: StreamingHttpClient): AssistantGateway {
  return {
    async start(options) {
      const { data } = await http.request<AssistantStart>({ method: 'GET', path: `${PATH}/queries/GetAssistantStart`, ...options });
      return data;
    },

    async conversation(conversationId, options) {
      const { data } = await http.request<{ readonly conversationId: string; readonly messages: readonly Message[] }>({
        method: 'GET',
        path: `${PATH}/queries/GetConversation`,
        query: { conversationId },
        ...options,
      });
      return {
        conversationId: data.conversationId,
        messages: data.messages.map(({ messageId, role, state, parts }) => ({ messageId, role, state, parts: parts.map(partOf) })),
      } satisfies Conversation;
    },

    async *send(request, options) {
      const events = http.stream<AnswerEvent>({
        method: 'POST',
        path: `${PATH}/commands/SendMessage`,
        body: { ...request, inputMode: 'text' },
        idempotencyKey: request.clientMessageId,
        ...options,
      });
      for await (const event of events) yield eventOf(event);
    },

    async stop(conversationId, messageId) {
      await http.request({
        method: 'POST',
        path: `${PATH}/commands/StopResponse`,
        body: { conversationId, messageId },
        idempotencyKey: newIdempotencyKey(),
      });
    },
  };
}
