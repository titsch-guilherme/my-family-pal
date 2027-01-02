// api-agente over HTTP (contracts in codigo/contratos/agent). The routes are `/agent/v1/...`, apart from the `/api` ones.

import type { CommandAccepted } from '@mfp/contracts';
import { command as sendCommand, isHttpError, newIdempotencyKey, query, readMyContext, readYourWritesOf, type AggregateVersion, type HttpClient, type StreamingHttpClient } from '@mfp/web-networking';
import { ConversationGoneError, NotInFamilyError, type AssistantAction, type AssistantGateway, type AssistantStart, type ConversationSummary, type McpAccess, type SharedInvite } from '../../domain/assistant-gateway.ts';
import type { AnswerEvent, Conversation, DeviceActionPart, Message, MessagePart, PickPhotoPart, Resolution } from '../../domain/conversation.ts';

const PATH = '/agent/v1';
/** Most items the contracts give at a time. Both lists cover 90 days, so the pages are few. */
const PAGE = 50;
const DRAWN: ReadonlySet<string> = new Set<MessagePart['type']>(['text', 'tool_status', 'result_card', 'notice', 'confirmation', 'proposal', 'choice', 'attachment', 'view_card', 'session_action']);

/** What a button can do here. The web-app has no code reader (ADR-0048). */
const DEVICE_ACTIONS: ReadonlySet<string> = new Set<(DeviceActionPart | PickPhotoPart)['action']>(['open_screen', 'share_invite', 'pick_photo']);

const isDrawn = (part: MessagePart): boolean => DRAWN.has(part.type) || (part.type === 'device_action' && DEVICE_ACTIONS.has(part.action));
/** Most time to send a photo, on a slow connection. */
const UPLOAD_MS = 60_000;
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
export function createHttpAssistantGateway(http: StreamingHttpClient, api: HttpClient, upload: typeof globalThis.fetch = (input, init) => globalThis.fetch(input, init)): AssistantGateway {
  const command = async <T = unknown>(name: string, body: Readonly<Record<string, string | number | boolean>>): Promise<T> => {
    const { data } = await http.request<CommandAccepted<T>>({ method: 'POST', path: `${PATH}/commands/${name}`, body, idempotencyKey: newIdempotencyKey() });
    return (data?.result ?? {}) as T;
  };

  const written = readYourWritesOf(api);
  /** The account of the person, the only aggregate the commands of the MCP change (ADR-0078). */
  let account: string | undefined;
  const changeMcp = async (name: string, body: object): Promise<void> => {
    const { versions } = (await sendCommand(api, { service: 'family', name, body })) as { readonly versions?: ReadonlyArray<AggregateVersion> };
    if (written.record(versions)) account = versions?.[0]?.aggregateId;
  };
  const mcpAccess: AssistantGateway['mcpAccess'] = ({ signal } = {}) =>
    written.read(
      account,
      (minVersion) => query<McpAccess>(api, { service: 'family', name: 'GetMyMcpAccess', params: minVersion === undefined ? {} : { minVersion }, ...(signal ? { signal } : {}) }),
      signal,
    );
  /** False also when it cannot be known. */
  const isWithoutAccess = async (connectionId: string): Promise<boolean> => {
    const now = await mcpAccess().catch(() => undefined);
    return now !== undefined && (now.access !== 'granted' || ![...now.clients, ...(now.requests ?? [])].some((app) => app.connectionId === connectionId));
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

  /** Straight to the store, by an address that is good for this photo only (ADR-0055): no token of the person goes there. */
  const sendPhoto = async (photo: Blob, signal: AbortSignal | undefined): Promise<string> => {
    const { attachmentId, uploadUrl } = await command<{ readonly attachmentId: string; readonly uploadUrl: string }>('CreateAttachmentUpload', { contentType: photo.type, sizeBytes: photo.size });
    const timeout = AbortSignal.timeout(UPLOAD_MS);
    const answer = await upload(uploadUrl, {
      method: 'PUT',
      headers: { 'content-type': photo.type },
      body: photo,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    if (!answer.ok) throw new Error(`The photo was not stored: ${answer.status}`);
    return attachmentId;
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
        .request<{ readonly conversationId: string; readonly messages: ReadonlyArray<Message & { readonly inputMode?: 'text' | 'voice' }> }>({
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
        messages: data.messages.map(({ messageId, role, state, parts, rating, inputMode }) => ({
          messageId,
          role,
          state,
          parts: parts.map(partOf),
          ...(rating ? { rating } : {}),
          ...(inputMode === 'voice' ? { dictated: true } : {}),
        })),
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
      const { family: mine } = await readMyContext<{ readonly family: { readonly familyId: string } | null }>(api);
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

    mcpAccess,
    acceptMcpNotice: (noticeVersion) => changeMcp('AcceptMcpNotice', { noticeVersion, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
    withdrawMcpNotice: () => changeMcp('WithdrawMcpNotice', {}),
    disconnectMcpClient: (connectionId) =>
      changeMcp('DisconnectMcpClient', { connectionId }).catch((error: unknown) => {
        // Already gone, from another device or by the team: it is what the person asked for.
        if (!isProblem(error, 'mcp-client-not-found')) throw error;
      }),
    allowMcpClient: (connectionId) => changeMcp('AllowMcpClient', { connectionId }),
    refuseMcpClient: (connectionId) =>
      changeMcp('RefuseMcpClient', { connectionId }).catch(async (error: unknown) => {
        // The same answer for a request that is over and for one allowed on another device: that app has access, and was not refused.
        if (!isProblem(error, 'mcp-request-not-found') || !(await isWithoutAccess(connectionId))) throw error;
      }),

    async *send({ text, photo, dictated, ...request }, { onUploaded, ...options } = {}) {
      const attachmentId = photo && (await sendPhoto(photo, options.signal));
      options.signal?.throwIfAborted();
      onUploaded?.();
      const events = http.stream<AnswerEvent>({
        method: 'POST',
        path: `${PATH}/commands/SendMessage`,
        body: { ...request, ...(request.choice || !text ? {} : { text }), ...(attachmentId ? { attachmentId } : {}), inputMode: dictated ? 'voice' : 'text' },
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
