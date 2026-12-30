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
import { McpPage } from '../src/adapters/inbound/ui/McpPage.tsx';
import { AssistantDependenciesProvider } from '../src/di/assistant-dependencies.tsx';
import type { AssistantAction, AssistantGateway, AssistantRequest, AssistantStart, ConversationSummary, McpAccess, SharedInvite } from '../src/domain/assistant-gateway.ts';
import type { AnswerEvent, Conversation, Decision, Feedback, NoticePart, Resolution, UndoResult } from '../src/domain/conversation.ts';
import type { Dictation } from '../src/domain/dictation.ts';
import type { Workout, WorkoutSet, WorkoutSummary } from '../src/domain/workout.ts';
import type { WorkoutDevice, WorkoutGateway } from '../src/domain/workout-gateway.ts';
import type { ReducePhoto } from '../src/domain/photo.ts';

document.documentElement.lang = 'pt-BR';

const set = (reps: number, loadKg?: number, done = false): WorkoutSet => ({ reps, ...(loadKg === undefined ? {} : { loadKg }), ...(done ? { completedAt: '2026-12-08T12:20:00.000Z' } : {}) });
export const PULL: Workout = {
  sessionId: 's1',
  memberId: 'guilherme',
  recordedBy: 'guilherme',
  workoutId: 'puxar-1',
  name: 'Puxar 1',
  startedAt: '2026-12-08T12:00:00.000Z',
  lastActivityAt: '2026-12-08T12:20:00.000Z',
  pausedSeconds: 0,
  pausedAt: null,
  stale: false,
  revision: 7,
  current: 1,
  rest: null,
  exercises: [
    { exerciseId: 'barra-fixa', name: 'Barra fixa', logType: 'reps', dumbbell: false, sets: [set(8, undefined, true)], restSeconds: 60, supersetGroup: null, skipped: false },
    { exerciseId: 'puxada', name: 'Puxada na polia', logType: 'weight_reps', dumbbell: false, sets: [set(10, 30, true), set(10, 30), set(10, 30)], restSeconds: 90, supersetGroup: null, skipped: false },
    { exerciseId: 'rosca', name: 'Rosca com halteres', logType: 'weight_reps', dumbbell: true, sets: [set(12, 8)], restSeconds: 60, supersetGroup: null, skipped: false },
  ],
};

/** The health service, with one session. What the workout screen would have done is a change of `session`. */
export class ScriptedWorkouts implements WorkoutGateway {
  session: Workout | null;
  readonly calls: string[] = [];
  failing = false;
  constructor(session: Workout | null = null) {
    this.session = session;
  }
  active = () => Promise.resolve(this.session);
  start = (workoutId: string, memberId?: string) => {
    this.calls.push(memberId ? `start ${workoutId} for ${memberId}` : `start ${workoutId}`);
    this.session = { ...PULL, current: 0 };
    return Promise.resolve();
  };
  #take(call: string, workout: Workout) {
    this.calls.push(call);
    if (this.failing) return Promise.reject(new TypeError('offline'));
    this.session = { ...workout, revision: workout.revision + 1 };
    return Promise.resolve(this.session);
  }
  logSet = (workout: Workout, exercise: number, index: number) => this.#take(`logSet ${exercise}.${index}`, workout);
  save = (workout: Workout) => this.#take('save', workout);
  remember = ({ current, rest }: Workout) => {
    if (this.session) this.session = { ...this.session, current, rest };
  };
  finish = (workout: Workout, finishedAt: string): Promise<WorkoutSummary> => {
    this.calls.push(`finish ${finishedAt}`);
    if (this.failing) return Promise.reject(new TypeError('offline'));
    this.session = null;
    return Promise.resolve({ sessionId: workout.sessionId, name: workout.name, exerciseCount: 3, durationMinutes: 58, setCount: 5, volumeKg: 6240, records: [{ exerciseName: 'Puxada na polia', kind: 'max_load', value: 32 }] });
  };
  discard = () => {
    this.calls.push('discard');
    this.session = null;
    return Promise.resolve();
  };
}

export class FakeDevice implements WorkoutDevice {
  /** 31 min 20 s after the start. */
  time = Date.parse('2026-12-08T12:31:20.000Z');
  awake = 0;
  pulses = 0;
  restEnds = 0;
  now = () => this.time;
  pulse = () => void (this.pulses += 1);
  restComplete = () => void (this.restEnds += 1);
  keepAwake = () => {
    this.awake += 1;
    return () => void (this.awake -= 1);
  };
}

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
  /** What the next read says: a command changes nothing by itself. Nobody is granted, unless the test says so. */
  mcp: McpAccess | Error = { access: 'not_granted' };
  mcpAccess = () => (this.mcp instanceof Error ? Promise.reject(this.mcp) : Promise.resolve(this.mcp));
  readonly mcpCommands: (readonly [name: string, value?: string | number])[] = [];
  mcpResult: () => Promise<void> = () => Promise.resolve();
  acceptMcpNotice = (version: number) => {
    this.mcpCommands.push(['accept', version]);
    return this.mcpResult();
  };
  withdrawMcpNotice = () => {
    this.mcpCommands.push(['withdraw']);
    return this.mcpResult();
  };
  disconnectMcpClient = (connectionId: string) => {
    this.mcpCommands.push(['disconnect', connectionId]);
    return this.mcpResult();
  };
  allowMcpClient = (connectionId: string) => {
    this.mcpCommands.push(['allow', connectionId]);
    return this.mcpResult();
  };
  refuseMcpClient = (connectionId: string) => {
    this.mcpCommands.push(['refuse', connectionId]);
    return this.mcpResult();
  };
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
  readonly invitesRead: string[] = [];
  inviteAnswer: SharedInvite | Error = new Error('not scripted');
  invite = (inviteId: string) => {
    this.invitesRead.push(inviteId);
    return this.inviteAnswer instanceof Error ? Promise.reject(this.inviteAnswer) : Promise.resolve(this.inviteAnswer);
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

export async function open(gateway = new ScriptedGateway(), conversation?: Conversation, path = '/assistant', workouts: WorkoutGateway = new ScriptedWorkouts(), device: WorkoutDevice = new FakeDevice(), reducePhoto?: ReducePhoto, state?: unknown, dictation?: Dictation) {
  render(
    <Runtime>
      <MemoryRouter initialEntries={[{ pathname: path, state }]}>
        <SnackbarProvider>
          <AssistantDependenciesProvider gateway={gateway} workouts={workouts} device={device} {...(conversation ? { conversation } : {})} {...(reducePhoto ? { reducePhoto } : {})} {...(dictation ? { dictation } : {})}>
            <Routes>
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/assistant/conversations" element={<ConversationsPage />} />
              <Route path="/account/start" element={<StartOfTheApp />} />
              <Route path="/assistant/actions" element={<ActionsPage />} />
              <Route path="/assistant/mcp" element={<McpPage />} />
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
