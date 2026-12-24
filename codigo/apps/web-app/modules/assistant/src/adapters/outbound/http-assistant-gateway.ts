// api-agente over HTTP (contracts in codigo/contratos/agent). The routes are `/agent/v1/...`, apart from the `/api` ones.

import { isHttpError, newIdempotencyKey, query, type HttpClient, type StreamingHttpClient } from '@mfp/web-networking';
import { ConversationGoneError, NotInFamilyError, type AssistantAction, type AssistantGateway, type AssistantStart, type ConversationSummary, type SharedInvite } from '../../domain/assistant-gateway.ts';
import type { AnswerEvent, Conversation, DeviceActionPart, Message, MessagePart, Resolution } from '../../domain/conversation.ts';

const PATH = '/agent/v1';
/** Most items the contracts give at a time. Both lists cover 90 days, so the pages are few. */
const PAGE = 50;
const DRAWN: ReadonlySet<string> = new Set<MessagePart['type']>(['text', 'tool_status', 'result_card', 'notice', 'confirmation', 'proposal', 'choice', 'view_card']);

/** What a button can do here. The web-app has no code reader (ADR-0048). */
const DEVICE_ACTIONS: ReadonlySet<string> = new Set<DeviceActionPart['action']>(['open_screen', 'share_invite']);

const isDrawn = (part: MessagePart): boolean => DRAWN.has(part.type) || (part.type === 'device_action' && DEVICE_ACTIONS.has(part.action));
/** How long a change can be confirmed (RF-IA-LIMITES-005) and a proposal saved (RF-IA-PLANOS-001). */
const TIME_TO_DECIDE_MS = { confirmation: 5 * 60_000, proposal: 30 * 60_000 } as const;

/**
 * The service only gives as pending what can still be confirmed. When the clock of the device says the time is already over,
 * or is longer than the whole, that clock is wrong: the time is then counted from now. The service has the last word.
 */
function onThisClock(part: MessagePart): MessagePart {
  if ((part.type !== 'confirmation' && part.type !== 'proposal') || part.state !== 'pending' || !part.expiresAt) return part;
  const whole = TIME_TO_DECIDE_MS[part.type];
  const left = Date.parse(part.expiresAt) - Date.now();
  return left > 0 && left <= whole ? part : { ...part, expiresAt: new Date(Date.now() + whole).toISOString() };
}

const partOf = (part: MessagePart): MessagePart => (isDrawn(part) ? onThisClock(part) : { type: 'unknown' });
const eventOf = (event: AnswerEvent): AnswerEvent => (event.type === 'part.added' ? { ...event, part: partOf(event.part) } : event);

const isProblem = (error: unknown, code: string): boolean => isHttpError(error) && error.problem?.code === code;
const readable = (error: unknown): unknown => (isProblem(error, 'conversation-not-found') ? new ConversationGoneError() : error);

/** `api` reaches the other services, for what the person does by touch without the assistant. */
export function createHttpAssistantGateway(http: StreamingHttpClient, api: HttpClient): AssistantGateway {
  const command = async <T = unknown>(name: string, body: Readonly<Record<string, string | boolean>>): Promise<T> => {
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
        throw isProblem(error, 'not-a-family-member') ? new NotInFamilyError() : error;
      }
    },

    async conversation(conversationId, options) {
      const { data } = await http
        .request<{ readonly conversationId: string; readonly messages: readonly Message[] }>({
          method: 'GET',
          path: `${PATH}/queries/GetConversation`,
          query: { conversationId },
          ...options,
        })
        .catch((error: unknown) => {
          throw readable(error);
        });
      return {
        conversationId: data.conversationId,
        messages: data.messages.map(({ messageId, role, state, parts, rating }) => ({ messageId, role, state, parts: parts.map(partOf), ...(rating ? { rating } : {}) })),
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
    async rate(conversationId, messageId, feedback) {
      await command('RateAssistantMessage', { conversationId, messageId, ...feedback });
    },
    async decide(pendingActionId, decision) {
      return (await command<{ readonly state: Resolution }>('ResolvePendingAction', { pendingActionId, decision })).state;
    },

    async undo(actionId) {
      try {
        await command('UndoAssistantAction', { actionId });
        return 'done';
      } catch (error) {
        if (!isHttpError(error) || !error.problem) throw error;
        return isProblem(error, 'undo-expired') || isProblem(error, 'action-not-found') ? 'expired' : 'refused';
      }
    },

    async invite(inviteId) {
      const family = <T>(name: string, params: Readonly<Record<string, string>> = {}) => query<T>(api, { service: 'family', name, params });
      const { family: mine } = await family<{ readonly family: { readonly familyId: string } | null }>('GetMyContext');
      if (!mine) throw new NotInFamilyError();
      const { familyId } = mine;
      const [{ url, expiresAt }, { items }] = await Promise.all([
        family<Pick<SharedInvite, 'url' | 'expiresAt'>>('GetInviteShareLink', { familyId, inviteId }),
        family<{ readonly items: ReadonlyArray<{ readonly inviteId: string; readonly invitedName: string; readonly type: SharedInvite['type'] }> }>('ListPendingInvites', { familyId }),
      ]);
      const invite = items.find((item) => item.inviteId === inviteId);
      if (!invite) throw new Error('The invite is no longer pending');
      return { url, expiresAt, name: invite.invitedName, type: invite.type };
    },

    async *send({ text, ...request }, options) {
      const events = http.stream<AnswerEvent>({
        method: 'POST',
        path: `${PATH}/commands/SendMessage`,
        body: { ...request, ...(request.choice ? {} : { text }), inputMode: 'text' },
        idempotencyKey: request.clientMessageId,
        ...options,
      });
      try {
        for await (const event of events) yield eventOf(event);
      } catch (error) {
        throw readable(error);
      }
    },
  };
}
