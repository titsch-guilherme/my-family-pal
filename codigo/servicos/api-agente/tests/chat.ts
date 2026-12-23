import { setTimeout as sleep } from 'node:timers/promises';
import { createToolCatalog } from '../src/adapters/outbound/tools/contract-tools.ts';
import { ServiceClient } from '../src/adapters/outbound/tools/service-client.ts';
import type { StreamEvent } from '../src/domain/stream-event.ts';
import type { Overrides } from '../src/main/container.ts';
import { KEY, as, makeApp } from './helpers.ts';
import type { ScriptedModel } from './scripted-model.ts';

export const PRICES = { input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25 };

export interface ServiceCall {
  readonly query: string;
  readonly params: Readonly<Record<string, string>>;
  readonly headers: Readonly<Record<string, string>>;
}

export type Service = (call: ServiceCall) => Response | Promise<Response>;

export const eventsOf = (body: string): StreamEvent[] =>
  body.split('\n\n').filter(Boolean).map((line) => JSON.parse(line.replace(/^data: /, '')) as StreamEvent);

export const textOf = (events: readonly StreamEvent[]): string => events.map((event) => (event.type === 'text.delta' ? event.delta : '')).join('');

/** The agent as published, with a scripted model and the answers of the services written in the test. */
export const makeChat = async (model: ScriptedModel, { service = () => Response.json({}), ...overrides }: Overrides & { readonly service?: Service } = {}, logStream?: { write(line: string): void }) => {
  const calls: ServiceCall[] = [];
  const services = new ServiceClient('https://api.example.com', async (href, init) => {
    const url = new URL(href);
    const made = { query: url.pathname.split('/').at(-1) ?? '', params: Object.fromEntries(url.searchParams), headers: init.headers as Record<string, string> };
    calls.push(made);
    return await service(made);
  });
  const made = await makeApp({ assistant: { model, prices: PRICES, tools: createToolCatalog(services) }, services, stopPollMs: 5, ...overrides }, logStream);
  let sent = 0;

  const post = (name: string, payload: object, user: string, headers: Record<string, string> = {}) =>
    made.app.inject({ method: 'POST', url: `/agent/v1/commands/${name}`, headers: { ...as(user), 'idempotency-key': KEY, ...headers }, payload });

  const send = async (input: string | object, user = 'guilherme', headers: Record<string, string> = {}) => {
    sent += 1;
    const payload = { clientMessageId: `client-${sent}`, locale: 'pt-BR', ...(typeof input === 'string' ? { text: input } : input) };
    const response = await post('SendMessage', payload, user, headers);
    const streamed = response.headers['content-type'] === 'text/event-stream; charset=utf-8';
    return { status: response.statusCode, events: streamed ? eventsOf(response.body) : [], problem: streamed ? undefined : response.json() };
  };

  const read = async (conversationId: string, user = 'guilherme') =>
    (await made.app.inject({ url: `/agent/v1/queries/GetConversation?conversationId=${conversationId}`, headers: as(user) })).json();

  const list = async (user = 'guilherme') =>
    (await made.app.inject({ url: '/agent/v1/queries/ListConversations', headers: as(user) })).json().items as ReadonlyArray<{ conversationId: string }>;

  /** The answer in progress of the newest conversation, once it exists. */
  const beingAnswered = async (): Promise<{ conversationId: string; messageId: string }> => {
    for (;;) {
      const conversationId = (await list())[0]?.conversationId;
      const last = conversationId ? (await read(conversationId)).messages.at(-1) : undefined;
      if (conversationId && last?.state === 'streaming') return { conversationId, messageId: last.messageId };
      await sleep(2);
    }
  };

  return { ...made, model, calls, post, send, read, list, beingAnswered };
};

export const conversationOf = (events: readonly StreamEvent[]): string => {
  const [first] = events;
  if (first?.type !== 'message.started') throw new Error(`Not started: ${JSON.stringify(events)}`);
  return first.conversationId;
};
