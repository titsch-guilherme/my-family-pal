// The gateway against the contracts of codigo/contratos/agent.
import { HttpError, type HttpRequest, type StreamingHttpClient } from '@mfp/web-networking';
import { describe, expect, it, vi } from 'vitest';
import { createHttpAssistantGateway } from '../src/adapters/outbound/http-assistant-gateway.ts';
import { ConversationGoneError, NotInFamilyError } from '../src/domain/assistant-gateway.ts';

const gatewayOver = (client: StreamingHttpClient) => createHttpAssistantGateway(client, client);

function http(answer: { readonly data?: unknown; readonly events?: readonly unknown[] }) {
  const requests: HttpRequest[] = [];
  const client = {
    request: (request: HttpRequest) => {
      requests.push(request);
      return Promise.resolve({ status: 200, data: answer.data });
    },
    async *stream(request: HttpRequest) {
      requests.push(request);
      yield* answer.events ?? [];
    },
  } as unknown as StreamingHttpClient;
  return { client, requests, gateway: gatewayOver(client) };
}

/** What every service answers to a command. */
const accepted = (result: Readonly<Record<string, unknown>>) => ({ data: { commandId: 'k1', status: 'completed', result } });

describe('HTTP gateway of the assistant', () => {
  it('sends the request with its own id as the idempotency key', async () => {
    const { requests, gateway } = http({ events: [{ type: 'part.added', messageId: 'a', partIndex: 0, part: { type: 'from_a_newer_service', kind: 'recipe' } }] });
    const events = [];
    for await (const event of gateway.send({ clientMessageId: 'q1', text: 'oi', locale: 'pt-BR', conversationId: 'c1' })) events.push(event);
    expect(requests).toEqual([
      {
        method: 'POST',
        path: '/agent/v1/commands/SendMessage',
        body: { clientMessageId: 'q1', text: 'oi', locale: 'pt-BR', conversationId: 'c1', inputMode: 'text' },
        idempotencyKey: 'q1',
      },
    ]);
    // A part this version does not draw keeps its place, without its content.
    expect(events).toEqual([{ type: 'part.added', messageId: 'a', partIndex: 0, part: { type: 'unknown' } }]);
  });

  it('sends the touch on a button without a text of its own, and the rating with only what was said', async () => {
    const { requests, gateway } = http({});
    const choice = { choiceId: 'ch', optionId: 'food-1' };
    for await (const _ of gateway.send({ clientMessageId: 'q1', text: 'Iogurte grego', choice, locale: 'pt-BR', conversationId: 'c1' }));
    await gateway.rate('c1', 'a1', { rating: 'not_helped', reason: 'other', shareConversation: false });
    await gateway.rate('c1', 'a1', {});
    expect(requests.map(({ body }) => body)).toEqual([
      { clientMessageId: 'q1', choice, locale: 'pt-BR', conversationId: 'c1', inputMode: 'text' },
      { conversationId: 'c1', messageId: 'a1', rating: 'not_helped', reason: 'other', shareConversation: false },
      { conversationId: 'c1', messageId: 'a1' },
    ]);
  });

  it('sends the photo straight to the store, without the token of the person, and then its id with the request', async () => {
    const { client, requests } = http(accepted({ attachmentId: 'photo-1', uploadUrl: 'https://store.example/photo-1?signed', expiresAt: 'x' }));
    const uploads: [unknown, RequestInit | undefined][] = [];
    let status = 200;
    const gateway = createHttpAssistantGateway(client, client, (input, init) => {
      uploads.push([input, init]);
      return Promise.resolve(new Response(null, { status }));
    });
    const photo = new Blob(['photo'], { type: 'image/jpeg' });
    const sending = async () => {
      for await (const _ of gateway.send({ clientMessageId: 'q1', text: '', photo, locale: 'pt-BR' }));
    };
    await sending();
    expect(requests.map(({ path, body }) => [path, body])).toEqual([
      ['/agent/v1/commands/CreateAttachmentUpload', { contentType: 'image/jpeg', sizeBytes: 5 }],
      ['/agent/v1/commands/SendMessage', { clientMessageId: 'q1', locale: 'pt-BR', attachmentId: 'photo-1', inputMode: 'text' }],
    ]);
    expect(uploads).toMatchObject([['https://store.example/photo-1?signed', { method: 'PUT', headers: { 'content-type': 'image/jpeg' }, body: photo, credentials: 'omit' }]]);
    // Not stored: the request does not go without it.
    status = 403;
    await expect(sending()).rejects.toThrow('403');
    expect(requests).toHaveLength(3);
    // Stopped as the photo gets there: the service hears nothing.
    status = 200;
    const live = new AbortController();
    const stopped = createHttpAssistantGateway(client, client, () => (live.abort(), Promise.resolve(new Response(null, { status }))));
    const onUploaded = vi.fn();
    await expect(stopped.send({ clientMessageId: 'q2', text: '', photo, locale: 'pt-BR' }, { signal: live.signal, onUploaded })[Symbol.asyncIterator]().next()).rejects.toThrow();
    expect(onUploaded).not.toHaveBeenCalled();
    expect(requests.filter(({ path }) => path.endsWith('SendMessage'))).toHaveLength(1);
  });

  it('reads a conversation and stops an answer', async () => {
    const { requests, gateway } = http({ data: { conversationId: 'c1', title: 'x', messages: [{ messageId: 'm', role: 'user', state: 'complete', inputMode: 'voice', createdAt: 'x', parts: [{ type: 'viewer' }] }] } });
    expect(await gateway.conversation('c1')).toEqual({ conversationId: 'c1', messages: [{ messageId: 'm', role: 'user', state: 'complete', parts: [{ type: 'unknown' }], dictated: true }] });
    await gateway.stop('c1', 'a1');
    expect(requests).toMatchObject([
      { method: 'GET', path: '/agent/v1/queries/GetConversation', query: { conversationId: 'c1' } },
      { method: 'POST', path: '/agent/v1/commands/StopResponse', body: { conversationId: 'c1', messageId: 'a1' } },
    ]);
  });

  it('reads every page of the history', async () => {
    const pages = [
      { items: [{ conversationId: 'c1', title: 'Um', updatedAt: 'x', preview: 'não vai para a tela' }], nextCursor: 'n' },
      { items: [{ conversationId: 'c2', title: 'Dois', updatedAt: 'y' }] },
    ];
    const queries: unknown[] = [];
    const gateway = gatewayOver({
      request: (request: HttpRequest) => {
        queries.push(request.query);
        return Promise.resolve({ status: 200, data: pages[queries.length - 1] });
      },
    } as unknown as StreamingHttpClient);
    expect((await gateway.conversations()).map((item) => Object.values(item))).toEqual([['c1', 'Um', 'x'], ['c2', 'Dois', 'y']]);
    expect(queries).toEqual([{ limit: 50 }, { limit: 50, cursor: 'n' }]);
  });

  it('says apart when the person has no family, and only then', async () => {
    const refusing = (code: string) =>
      gatewayOver({
        request: () => Promise.reject(new HttpError({ kind: 'http', correlationId: 'c', status: 403, problem: { type: 'about:blank', title: 'Forbidden', status: 403, code } })),
      } as unknown as StreamingHttpClient);
    await expect(refusing('not-a-family-member').start()).rejects.toBeInstanceOf(NotInFamilyError);
    await expect(refusing('forbidden').start()).rejects.toBeInstanceOf(HttpError);
  });

  it('says when the service no longer keeps the conversation', async () => {
    const missing = () => new HttpError({ kind: 'http', correlationId: 'c', status: 404, problem: { type: 'about:blank', title: 'Not found', status: 404, code: 'conversation-not-found' } });
    const gateway = gatewayOver({
      request: () => Promise.reject(missing()),
      async *stream() {
        throw missing();
      },
    } as unknown as StreamingHttpClient);
    await expect(gateway.conversation('c1')).rejects.toBeInstanceOf(ConversationGoneError);
    const answer = gateway.send({ conversationId: 'c1', clientMessageId: 'q1', text: 'oi', locale: 'pt-BR' })[Symbol.asyncIterator]();
    await expect(answer.next()).rejects.toBeInstanceOf(ConversationGoneError);
  });

  it('[RF-IA-LIMITES-005] C03 counts the time of a card from now when the clock of the device is wrong', async () => {
    const minutesLeft = async (minutes: number, state = 'pending') => {
      const part = { type: 'confirmation', pendingActionId: 'p1', state, expiresAt: new Date(Date.now() + minutes * 60_000).toISOString() };
      const { gateway } = http({ data: { conversationId: 'c1', messages: [{ messageId: 'a', role: 'assistant', state: 'complete', parts: [part] }] } });
      const [read] = (await gateway.conversation('c1')).messages[0]!.parts as readonly { readonly expiresAt: string }[];
      return Math.round((Date.parse(read!.expiresAt) - Date.now()) / 60_000);
    };
    expect(await minutesLeft(3)).toBe(3);
    expect(await minutesLeft(-7)).toBe(5);
    expect(await minutesLeft(12)).toBe(5);
    expect(await minutesLeft(-7, 'expired')).toBe(-7);
  });

  it('undoes an action, and says why when it does not', async () => {
    const { requests, gateway } = http({ data: { ok: true } });
    expect(await gateway.undo('act-1')).toBe('done');
    expect(requests).toMatchObject([{ path: '/agent/v1/commands/UndoAssistantAction', body: { actionId: 'act-1' } }]);
    const refusing = (status: number, code?: string) =>
      gatewayOver({
        request: () => Promise.reject(new HttpError({ kind: 'http', correlationId: 'c', status, ...(code ? { problem: { type: 'about:blank', title: 'No', status, code } } : {}) })),
      } as unknown as StreamingHttpClient).undo('act-1');
    expect(await refusing(409, 'undo-expired')).toBe('expired');
    expect(await refusing(404, 'action-not-found')).toBe('expired');
    expect(await refusing(409, 'undo-refused')).toBe('refused');
    await expect(refusing(502)).rejects.toBeInstanceOf(HttpError);
  });

  it('keeps the buttons this app can follow, and only them', async () => {
    const parts = ['open_screen', 'share_invite', 'pick_photo', 'open_barcode_scanner'].map((action) => ({ type: 'device_action', action, labelKey: 'x', payloadRef: 'i1' }));
    const { gateway } = http({ data: { conversationId: 'c1', messages: [{ messageId: 'a', role: 'assistant', state: 'complete', parts }] } });
    expect((await gateway.conversation('c1')).messages[0]!.parts).toEqual([parts[0], parts[1], parts[2], { type: 'unknown' }]);
  });

  it('reads an invite from the family service, and fails when it is not pending', async () => {
    const link = { inviteId: 'i1', url: 'https://dev.my-family-pal.com/invite/abc', expiresAt: '2026-12-31T00:00:00Z' };
    const answers: Record<string, unknown> = {
      GetMyContext: { family: { familyId: 'f1' } },
      GetInviteShareLink: link,
      ListPendingInvites: { items: [{ inviteId: 'i1', invitedName: 'Ana', type: 'join' }] },
    };
    const requests: HttpRequest[] = [];
    const gateway = gatewayOver({
      request: (request: HttpRequest) => {
        requests.push(request);
        return Promise.resolve({ status: 200, data: answers[request.path.split('/').at(-1)!] });
      },
    } as unknown as StreamingHttpClient);
    expect(await gateway.invite('i1')).toEqual({ url: link.url, expiresAt: link.expiresAt, name: 'Ana', type: 'join' });
    expect(requests).toMatchObject([
      { path: '/api/family/v1/queries/GetMyContext' },
      { path: '/api/family/v1/queries/GetInviteShareLink', query: { familyId: 'f1', inviteId: 'i1' } },
      { path: '/api/family/v1/queries/ListPendingInvites', query: { familyId: 'f1' } },
    ]);
    await expect(gateway.invite('i2')).rejects.toThrow();
    answers.GetMyContext = { family: null };
    await expect(gateway.invite('i1')).rejects.toBeInstanceOf(NotInFamilyError);
  });

  it('sends the touch on a card', async () => {
    const { requests, gateway } = http(accepted({ state: 'confirmed' }));
    expect(await gateway.decide('p1', 'confirm')).toBe('confirmed');
    expect(requests).toMatchObject([{ path: '/agent/v1/commands/ResolvePendingAction', body: { pendingActionId: 'p1', decision: 'confirm' } }]);
  });

  it('reads and changes the MCP access in the family service, and waits for the version the change wrote', async () => {
    const requests: HttpRequest[] = [];
    const granted = { access: 'granted', serverUrl: 'https://my-family-pal.com/mcp', notice: { currentVersion: 1 }, clients: [] };
    const gateway = gatewayOver({
      request: (request: HttpRequest) => {
        requests.push(request);
        return Promise.resolve({ status: 200, data: request.method === 'GET' ? granted : { commandId: 'k', status: 'completed', versions: [{ aggregateId: 'u1', version: 7 }] } });
      },
    } as unknown as StreamingHttpClient);
    expect(await gateway.mcpAccess()).toEqual(granted);
    await gateway.acceptMcpNotice(1);
    await gateway.mcpAccess();
    await gateway.disconnectMcpClient('m1');
    await gateway.allowMcpClient('m2');
    await gateway.refuseMcpClient('m3');
    await gateway.withdrawMcpNotice();
    expect(requests).toMatchObject([
      { method: 'GET', path: '/api/family/v1/queries/GetMyMcpAccess', query: {} },
      { method: 'POST', path: '/api/family/v1/commands/AcceptMcpNotice', body: { noticeVersion: 1, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone } },
      { method: 'GET', path: '/api/family/v1/queries/GetMyMcpAccess', query: { minVersion: 7 } },
      { method: 'POST', path: '/api/family/v1/commands/DisconnectMcpClient', body: { connectionId: 'm1' } },
      { method: 'POST', path: '/api/family/v1/commands/AllowMcpClient', body: { connectionId: 'm2' } },
      { method: 'POST', path: '/api/family/v1/commands/RefuseMcpClient', body: { connectionId: 'm3' } },
      { method: 'POST', path: '/api/family/v1/commands/WithdrawMcpNotice', body: {} },
    ]);
    expect(requests.filter(({ method }) => method === 'POST').every(({ idempotencyKey }) => idempotencyKey)).toBe(true);
  });

  it('takes an app that is already disconnected as disconnected, and nothing else', async () => {
    const refused = (status: number, code: string) =>
      gatewayOver({
        request: () => Promise.reject(new HttpError({ kind: 'http', correlationId: 'c', status, problem: { type: 'about:blank', title: 'No', status, code } })),
      } as unknown as StreamingHttpClient);
    await expect(refused(404, 'mcp-client-not-found').disconnectMcpClient('m1')).resolves.toBeUndefined();
    await expect(refused(404, 'mcp-request-not-found').allowMcpClient('m1')).rejects.toBeInstanceOf(HttpError);
    await expect(refused(409, 'mcp-access-not-granted').disconnectMcpClient('m1')).rejects.toBeInstanceOf(HttpError);
  });

  it('[RF-IA-MCP-010] C05 Recusar: a request allowed meanwhile on another device is not said to be refused (DIV-2880)', async () => {
    const error = (status: number, code: string) => new HttpError({ kind: 'http', correlationId: 'c', status, problem: { type: 'about:blank', title: 'No', status, code } });
    const gone = error(404, 'mcp-request-not-found');
    /** The service has no such request; then the access is read. */
    const refuse = (access: object | Error) =>
      gatewayOver({
        request: ({ method }: HttpRequest) => (method === 'POST' ? Promise.reject(gone) : access instanceof Error ? Promise.reject(access) : Promise.resolve({ status: 200, data: access })),
      } as unknown as StreamingHttpClient).refuseMcpClient('m1');
    const granted = (more: object) => ({ access: 'granted', serverUrl: 'https://my-family-pal.com/mcp', notice: { currentVersion: 1 }, clients: [], ...more });
    const app = { connectionId: 'm1', name: 'Muse' };
    await expect(refuse(granted({ clients: [app] }))).rejects.toBe(gone);
    await expect(refuse(granted({ requests: [app] }))).rejects.toBe(gone);
    await expect(refuse(error(503, 'unavailable')), 'nobody knows whether it has access').rejects.toBe(gone);
    await expect(refuse(granted({ clients: [{ ...app, connectionId: 'm2' }], requests: [{ ...app, connectionId: 'm3' }] }))).resolves.toBeUndefined();
    await expect(refuse(granted({}))).resolves.toBeUndefined();
    await expect(refuse({ access: 'not_granted' })).resolves.toBeUndefined();
  });
});
