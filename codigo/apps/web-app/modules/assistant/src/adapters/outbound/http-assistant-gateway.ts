// api-agente over HTTP (contracts in codigo/contratos/agent). The routes are `/agent/v1/...`, apart from the `/api` ones.

import { isHttpError, newIdempotencyKey, type StreamingHttpClient } from '@mfp/web-networking';
import { NotInFamilyError, type AssistantAction, type AssistantGateway, type AssistantStart, type ConversationSummary } from '../../domain/assistant-gateway.ts';
import type { AnswerEvent, Conversation, Message, MessagePart, Resolution } from '../../domain/conversation.ts';

const PATH = '/agent/v1';
/** Most items the contracts give at a time. Both lists cover 90 days, so the pages are few. */
const PAGE = 50;
const DRAWN: ReadonlySet<string> = new Set<MessagePart['type']>(['text', 'tool_status', 'result_card', 'notice', 'confirmation']);

const isDrawn = (part: MessagePart): boolean => DRAWN.has(part.type) || (part.type === 'device_action' && part.action === 'open_screen');
const partOf = (part: MessagePart): MessagePart => (isDrawn(part) ? part : { type: 'unknown' });
const eventOf = (event: AnswerEvent): AnswerEvent => (event.type === 'part.added' ? { ...event, part: partOf(event.part) } : event);

export function createHttpAssistantGateway(http: StreamingHttpClient): AssistantGateway {
  const command = async <T = unknown>(name: string, body: Readonly<Record<string, string>>): Promise<T> => {
    const { data } = await http.request<T>({ method: 'POST', path: `${PATH}/commands/${name}`, body, idempotencyKey: newIdempotencyKey() });
    return data;
  };

  const everyPage = async <T>(name: string, options?: { readonly signal?: AbortSignal }): Promise<readonly T[]> => {
    const all: T[] = [];
    let cursor: string | undefined;
    do {
      const { data } = await http.request<{ readonly items: readonly T[]; readonly nextCursor?: string }>({
        method: 'GET',
        path: `${PATH}/queries/${name}`,
        query: { limit: PAGE, ...(cursor ? { cursor } : {}) },
        ...options,
      });
      all.push(...data.items);
      cursor = data.nextCursor;
    } while (cursor);
    return all;
  };

  return {
    async start(options) {
      try {
        const { data } = await http.request<AssistantStart>({ method: 'GET', path: `${PATH}/queries/GetAssistantStart`, ...options });
        return data;
      } catch (error) {
        throw isHttpError(error) && error.problem?.code === 'not-a-family-member' ? new NotInFamilyError() : error;
      }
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

    async conversations(options) {
      return (await everyPage<ConversationSummary>('ListConversations', options)).map(({ conversationId, title, updatedAt }) => ({ conversationId, title, updatedAt }));
    },
    actions: (options) => everyPage<AssistantAction>('ListMyAssistantActions', options),

    async deleteConversation(conversationId) {
      await command('DeleteConversation', { conversationId });
    },
    async deleteAllConversations() {
      await command('DeleteAllConversations', {});
    },
    async stop(conversationId, messageId) {
      await command('StopResponse', { conversationId, messageId });
    },
    async decide(pendingActionId, decision) {
      return (await command<{ readonly state: Resolution }>('ResolvePendingAction', { pendingActionId, decision })).state;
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
  };
}
