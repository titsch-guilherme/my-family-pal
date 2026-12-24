// The screens of the module over a scripted gateway: the test says what the service answers, and when.
import { SnackbarProvider } from '@mfp/ui';
import { parseRuntimeConfig } from '@mfp/web-config';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, vi } from 'vitest';
import { ActionsPage } from '../src/adapters/inbound/ui/ActionsPage.tsx';
import { AssistantPage } from '../src/adapters/inbound/ui/AssistantPage.tsx';
import { ConversationsPage } from '../src/adapters/inbound/ui/ConversationsPage.tsx';
import { AssistantDependenciesProvider } from '../src/di/assistant-dependencies.tsx';
import type { AssistantAction, AssistantGateway, AssistantRequest, AssistantStart, ConversationSummary } from '../src/domain/assistant-gateway.ts';
import type { AnswerEvent, Conversation, Decision, Feedback, NoticePart, Resolution, UndoResult } from '../src/domain/conversation.ts';
import type { Dictation } from '../src/domain/dictation.ts';
import type { ReducePhoto } from '../src/domain/photo.ts';

document.documentElement.lang = 'pt-BR';

export const START: AssistantStart = {
  availability: 'available',
  actingAs: { memberId: 'guilherme', displayName: 'Guilherme' },
  suggestions: ['weeklyMenu', 'logMeal', 'createWorkout', 'invite'],
  photoInput: false,
};

/** A service that says what the test tells it to, when the test tells it to. */
export class ScriptedGateway implements AssistantGateway {
  readonly requests: AssistantRequest[] = [];
  readonly stopped: string[] = [];
  /** Still being written, unless the test says otherwise. */
  stored: Conversation = { conversationId: 'c1', messages: [{ messageId: 'a1', role: 'assistant', state: 'streaming', parts: [] }] };
  reads = 0;
  #queue: (AnswerEvent | 'end' | Error)[] = [];
  #wake = () => {};

  startAnswer: AssistantStart | Error;
  constructor(startAnswer: AssistantStart | Error = START) {
    this.startAnswer = startAnswer;
  }
  start = () => (this.startAnswer instanceof Error ? Promise.reject(this.startAnswer) : Promise.resolve(this.startAnswer));
  conversation = () => {
    this.reads += 1;
    return Promise.resolve(this.stored);
  };
  history: ConversationSummary[] = [];
  conversations = () => Promise.resolve([...this.history]);
  deleteConversation = (conversationId: string) => {
    this.history = this.history.filter((item) => item.conversationId !== conversationId);
    return Promise.resolve();
  };
  deleteAllConversations = () => {
    this.history = [];
    return Promise.resolve();
  };
  done: AssistantAction[] = [];
  actions = () => Promise.resolve([...this.done]);
  readonly decisions: [string, Decision][] = [];
  resolution: Promise<Resolution> = Promise.resolve('confirmed');
  decide = (pendingActionId: string, decision: Decision) => {
    this.decisions.push([pendingActionId, decision]);
    return this.resolution;
  };
  readonly undone: string[] = [];
  undoResult: Promise<UndoResult> = Promise.resolve('done');
  undo = (actionId: string) => {
    this.undone.push(actionId);
    return this.undoResult;
  };
  readonly ratings: [string, Feedback][] = [];
  rateResult: () => Promise<void> = () => Promise.resolve();
  rate = (_conversationId: string, messageId: string, feedback: Feedback) => {
    this.ratings.push([messageId, feedback]);
    return this.rateResult();
  };
  stop = (_conversationId: string, messageId: string) => {
    this.stopped.push(messageId);
    return Promise.resolve();
  };
  /** Holds the photos on their way up until the test lets them go. */
  uploads: Promise<void> | undefined;
  async *send(request: AssistantRequest, { signal, onUploaded }: { readonly signal?: AbortSignal; readonly onUploaded?: () => void } = {}): AsyncGenerator<AnswerEvent> {
    if (request.photo) await this.uploads;
    signal?.throwIfAborted();
    onUploaded?.();
    this.requests.push(request);
    for (;;) {
      const next = this.#queue.shift();
      if (next === 'end') return;
      if (next instanceof Error) throw next;
      if (next) yield next;
      else await new Promise<void>((resolve) => (this.#wake = resolve));
    }
  }
  say = (...events: (AnswerEvent | 'end' | Error)[]) =>
    act(async () => {
      this.#queue.push(...events);
      this.#wake();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
}

const StartOfTheApp = () => (
  <>
    <p>Entrada do app</p>
    <Link to="/assistant">Assistente</Link>
  </>
);

/** The runtime of the app, with no service behind it. */
export function Runtime({ children }: { readonly children: ReactNode }) {
  const [runtime] = useState(() =>
    createWebRuntime(parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} }), {
      app: 'web-app',
      origin: 'http://localhost',
      fetch: async () => Response.json({}),
    }),
  );
  return <WebRuntimeProvider runtime={runtime}>{children}</WebRuntimeProvider>;
}

export async function open(gateway = new ScriptedGateway(), conversation?: Conversation, path = '/assistant', reducePhoto?: ReducePhoto, dictation?: Dictation) {
  render(
    <Runtime>
      <MemoryRouter initialEntries={[path]}>
        <SnackbarProvider>
          <AssistantDependenciesProvider gateway={gateway} {...(conversation ? { conversation } : {})} {...(reducePhoto ? { reducePhoto } : {})} {...(dictation ? { dictation } : {})}>
            <Routes>
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/assistant/conversations" element={<ConversationsPage />} />
              <Route path="/account/start" element={<StartOfTheApp />} />
              <Route path="/assistant/actions" element={<ActionsPage />} />
            </Routes>
          </AssistantDependenciesProvider>
        </SnackbarProvider>
      </MemoryRouter>
    </Runtime>,
  );
  await act(async () => {});
  return gateway;
}

export const field = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Mensagem para o assistente' });
export const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
export const write = (text: string) => fireEvent.change(field(), { target: { value: text } });
export const send = async (text: string) => {
  write(text);
  await act(async () => void fireEvent.click(button('Enviar')));
};
export const setOnline = (value: boolean) =>
  act(async () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value });
    window.dispatchEvent(new Event(value ? 'online' : 'offline'));
  });

export const STARTED: AnswerEvent = { type: 'message.started', conversationId: 'c1', messageId: 'a1' };
export const says = (delta: string): AnswerEvent => ({ type: 'text.delta', messageId: 'a1', partIndex: 0, delta });
export const DONE: AnswerEvent = { type: 'message.completed', messageId: 'a1', state: 'complete' };
export const refuse = (notice: Omit<NoticePart, 'type'>): AnswerEvent => ({ type: 'message.failed', messageId: 'x', notice: { type: 'notice', ...notice } });

afterEach(async () => {
  await setOnline(true);
  cleanup();
  vi.useRealTimers();
});
