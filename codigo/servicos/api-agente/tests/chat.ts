import { setTimeout as sleep } from 'node:timers/promises';
import { createToolCatalog } from '../src/adapters/outbound/tools/contract-tools.ts';
import { HttpMemberContextReader } from '../src/adapters/outbound/tools/http-member-context-reader.ts';
import { ServiceClient } from '../src/adapters/outbound/tools/service-client.ts';
import { MemoryActionLog } from '../src/adapters/outbound/memory/memory-action-log.ts';
import { listMyActionsHandler } from '../src/application/list-my-actions.ts';
import type { MessagePart } from '../src/domain/conversation.ts';
import type { StreamEvent } from '../src/domain/stream-event.ts';
import type { Overrides } from '../src/main/container.ts';
import { GUILHERME, KEY, NOW, as, makeApp } from './helpers.ts';
import type { ScriptedModel } from './scripted-model.ts';

export const PRICES = { input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25 };

export interface ServiceCall {
  readonly query: string;
  readonly params: Readonly<Record<string, string>>;
  /** Only a command has it. */
  readonly body?: unknown;
  readonly headers: Readonly<Record<string, string>>;
}

export type Service = (call: ServiceCall) => Response | Promise<Response>;

export const eventsOf = (body: string): StreamEvent[] =>
  body.split('\n\n').filter(Boolean).map((line) => JSON.parse(line.replace(/^data: /, '')) as StreamEvent);

export const textOf = (events: readonly StreamEvent[]): string => events.map((event) => (event.type === 'text.delta' ? event.delta : '')).join('');

/** The agent as published, with a scripted model and the answers of the services written in the test. */
export const makeChat = async (model: ScriptedModel, { service = () => Response.json({}), ...overrides }: Overrides & { readonly service?: Service } = {}, logStream?: { write(line: string): void }) => {
  const calls: ServiceCall[] = [];
  const services = overrides.services ?? new ServiceClient('https://api.example.com', async (href, init) => {
    const url = new URL(href);
    const made = { query: url.pathname.split('/').at(-1) ?? '', params: Object.fromEntries(url.searchParams), headers: init.headers as Record<string, string>, ...(init.body ? { body: JSON.parse(String(init.body)) as unknown } : {}) };
    calls.push(made);
    return await service(made);
  });
  const memory = new MemoryActionLog();
  const actions = overrides.actions ?? memory;
  const members = overrides.members ?? { read: () => Promise.resolve(GUILHERME) };
  const clock = overrides.clock ?? { now: () => NOW };
  const listMyActions = listMyActionsHandler({ members, dependents: overrides.dependents ?? new HttpMemberContextReader(services), actions, clock });
  const made = await makeApp({ assistant: { model, prices: PRICES, tools: createToolCatalog(services, listMyActions) }, services, actions, stopPollMs: 5, ...overrides }, logStream);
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

  /** A touch on the card. */
  const touch = async (pendingActionId: string, decision: 'confirm' | 'reject' = 'confirm', user = 'guilherme') => {
    const response = await post('ResolvePendingAction', { pendingActionId, decision }, user);
    const body = response.json() as { result?: { state: string }; code?: string };
    return body.result?.state ?? body.code;
  };

  /** A touch on "Desfazer". */
  const undo = async (actionId: unknown, user = 'guilherme') => {
    const response = await post('UndoAssistantAction', { actionId }, user);
    return response.statusCode === 200 ? 'ok' : (response.json() as { code?: string }).code;
  };

  /** The phone tells what became of what was asked of it. */
  const report = async (events: readonly StreamEvent[], action: string, state: string, user = 'guilherme') => {
    const started = events.find((event) => event.type === 'message.started') as { conversationId: string; messageId: string };
    return (await post('ReportSessionAction', { conversationId: started.conversationId, messageId: started.messageId, action, state }, user)).statusCode;
  };

  const list = async (user = 'guilherme') =>
    (await made.app.inject({ url: '/agent/v1/queries/ListConversations', headers: as(user) })).json().items as ReadonlyArray<{ conversationId: string }>;

  /** The screen "Ações do assistente". */
  const actionsOf = async (user = 'guilherme', query = '') =>
    (await made.app.inject({ url: `/agent/v1/queries/ListMyAssistantActions${query}`, headers: as(user) })).json() as { items: Array<Record<string, unknown>>; nextCursor?: string };

  /** The answer in progress of the newest conversation, once it exists. */
  const beingAnswered = async (): Promise<{ conversationId: string; messageId: string }> => {
    for (;;) {
      const conversationId = (await list())[0]?.conversationId;
      const last = conversationId ? (await read(conversationId)).messages.at(-1) : undefined;
      if (conversationId && last?.state === 'streaming') return { conversationId, messageId: last.messageId };
      await sleep(2);
    }
  };

  return { ...made, actions: memory, model, calls, post, send, touch, undo, report, read, list, actionsOf, beingAnswered };
};

export const cardOf = (events: readonly StreamEvent[]): MessagePart & { readonly pendingActionId: string } => {
  const added = events.find((event) => event.type === 'part.added');
  if (!added) throw new Error(`No card: ${JSON.stringify(events)}`);
  return added.part as MessagePart & { readonly pendingActionId: string };
};

export const conversationOf = (events: readonly StreamEvent[]): string => {
  const [first] = events;
  if (first?.type !== 'message.started') throw new Error(`Not started: ${JSON.stringify(events)}`);
  return first.conversationId;
};
