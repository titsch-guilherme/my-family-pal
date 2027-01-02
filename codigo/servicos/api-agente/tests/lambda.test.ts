import { PassThrough, Readable, Writable } from 'node:stream';
import { setTimeout as sleep } from 'node:timers/promises';
import type { APIGatewayProxyEvent, Context } from 'aws-lambda';
import { describe, expect, it } from 'vitest';
import { allowOrigins, createStreamingProxy, relay } from '../src/adapters/inbound/lambda/streaming-proxy.ts';
import type { MemberContext } from '../src/ports/member-context.ts';
import { eventsOf, makeChat, textOf } from './chat.ts';
import { GUILHERME, KEY, as } from './helpers.ts';
import { ScriptedModel, say } from './scripted-model.ts';

const ORIGIN = 'https://dev.example.com';

/** What API Gateway sends for `/agent/v1/...`, with `agent` as the stage. */
const request = (httpMethod: string, name: string, { body, query, headers = {} }: { body?: object; query?: Record<string, string>; headers?: Record<string, string> } = {}) =>
  ({
    httpMethod,
    path: `/v1/${httpMethod === 'GET' ? 'queries' : 'commands'}/${name}`,
    headers: { ...as('guilherme'), origin: ORIGIN, 'content-type': 'application/json', ...headers },
    multiValueQueryStringParameters: query ? Object.fromEntries(Object.entries(query).map(([key, value]) => [key, [value]])) : null,
    body: body ? JSON.stringify(body) : null,
    isBase64Encoded: false,
    requestContext: { stage: 'agent', resourcePath: '/v1/commands/{name}' },
  }) as unknown as APIGatewayProxyEvent;

const message = { body: { clientMessageId: 'c-1', locale: 'pt-BR', text: 'oi' }, headers: { 'idempotency-key': KEY } };

const onLambda = async (model: ScriptedModel, members?: { read(): Promise<MemberContext> }) => {
  const chat = await makeChat(model, members ? { members } : {});
  allowOrigins(chat.app, ORIGIN);
  const proxy = createStreamingProxy(chat.app);
  return { ...chat, call: (event: APIGatewayProxyEvent) => proxy(event, {} as Context) };
};

const bodyOf = async (stream: Readable): Promise<string> => {
  let body = '';
  for await (const piece of stream) body += String(piece);
  return body;
};

describe('Lambda with response streaming (ADR-0007, plan B)', () => {
  it('sends the answer while the model is still writing', async () => {
    const more = Promise.withResolvers<void>();
    const { call } = await onLambda(new ScriptedModel({ deltas: ['Oi, '.repeat(120)], until: more.promise }));
    const { meta, stream } = await call(request('POST', 'SendMessage', message));
    expect(meta).toMatchObject({ statusCode: 200, headers: { 'content-type': 'text/event-stream; charset=utf-8', 'access-control-allow-origin': ORIGIN } });

    let body = '';
    for await (const piece of stream) {
      body += String(piece);
      if (body.includes('Oi, ')) more.resolve();
    }
    expect(eventsOf(body).map((event) => event.type)).toEqual(expect.arrayContaining(['message.started', 'text.delta', 'message.completed']));
  });

  it('keeps the body of an answer whose first event takes time', async () => {
    const slow = { read: async () => (await sleep(30), GUILHERME) };
    const { call } = await onLambda(new ScriptedModel(say('Pronto.')), slow);
    expect(textOf(eventsOf(await bodyOf((await call(request('POST', 'SendMessage', message))).stream)))).toBe('Pronto.');
  });

  it('answers the queries, and only the origins of the environment read them', async () => {
    const { call } = await onLambda(new ScriptedModel());
    const { meta, stream } = await call(request('GET', 'ListConversations', { query: { limit: '5' } }));
    expect(meta).toMatchObject({ statusCode: 200, headers: { vary: 'Origin' } });
    expect(JSON.parse(await bodyOf(stream))).toMatchObject({ items: [] });
    const other = await call(request('GET', 'ListConversations', { headers: { origin: 'https://other.example.com' } }));
    expect(other.meta['headers']).not.toHaveProperty('access-control-allow-origin');
  });
});

describe('relay', () => {
  it('waits for the end of the answer even if the person leaves (RN-IA-CONVERSA-017)', async () => {
    const body = new PassThrough();
    const response = new Writable({ write: (_piece, _encoding, done) => done() });
    let ended = false;
    const sent = relay(body, response).then(() => (ended = true));
    body.write('a');
    await sleep(5);
    response.destroy(new Error('the person left'));
    body.write('b');
    await sleep(5);
    expect(ended).toBe(false);
    body.end('c');
    await sent;
  });

  it('does not outrun a slow connection, and gives up on it when it closes', async () => {
    const written: string[] = [];
    const slow = new Writable({ highWaterMark: 1, write: (piece, _encoding, done) => (written.push(String(piece)), void setTimeout(done, 2)) });
    await relay(Readable.from(['a', 'b', 'c']), slow);
    expect(written).toEqual(['a', 'b', 'c']);
    expect(slow.writableFinished).toBe(true);

    const stuck = new Writable({ highWaterMark: 1, write: () => undefined });
    setTimeout(() => stuck.destroy(), 5);
    await relay(Readable.from(['a', 'b']), stuck);
  });
});
