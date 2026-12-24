// The gateway against the contracts of codigo/contratos/agent.
import { HttpError, type HttpRequest, type StreamingHttpClient } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpAssistantGateway } from '../src/adapters/outbound/http-assistant-gateway.ts';
import { NotInFamilyError } from '../src/domain/assistant-gateway.ts';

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
  return { requests, gateway: createHttpAssistantGateway(client) };
}

describe('HTTP gateway of the assistant', () => {
  it('sends the request with its own id as the idempotency key', async () => {
    const { requests, gateway } = http({ events: [{ type: 'part.added', messageId: 'a', partIndex: 0, part: { type: 'proposal', kind: 'recipe' } }] });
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

  it('reads a conversation and stops an answer', async () => {
    const { requests, gateway } = http({ data: { conversationId: 'c1', title: 'x', messages: [{ messageId: 'm', role: 'user', state: 'complete', createdAt: 'x', parts: [{ type: 'attachment' }] }] } });
    expect(await gateway.conversation('c1')).toEqual({ conversationId: 'c1', messages: [{ messageId: 'm', role: 'user', state: 'complete', parts: [{ type: 'unknown' }] }] });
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
    const gateway = createHttpAssistantGateway({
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
      createHttpAssistantGateway({
        request: () => Promise.reject(new HttpError({ kind: 'http', correlationId: 'c', status: 403, problem: { type: 'about:blank', title: 'Forbidden', status: 403, code } })),
      } as unknown as StreamingHttpClient);
    await expect(refusing('not-a-family-member').start()).rejects.toBeInstanceOf(NotInFamilyError);
    await expect(refusing('forbidden').start()).rejects.toBeInstanceOf(HttpError);
  });

  it('sends the touch on a card', async () => {
    const { requests, gateway } = http({ data: { state: 'confirmed' } });
    expect(await gateway.decide('p1', 'confirm')).toBe('confirmed');
    expect(requests).toMatchObject([{ path: '/agent/v1/commands/ResolvePendingAction', body: { pendingActionId: 'p1', decision: 'confirm' } }]);
  });
});
