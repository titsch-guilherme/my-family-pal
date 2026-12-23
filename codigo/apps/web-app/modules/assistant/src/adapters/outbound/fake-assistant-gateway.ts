// The assistant of the local build, without a model: answers any request with a recorded text, and shows each state of the
// approved prototype (`?state=`), with the conversations of
// 01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json.

import type { AssistantGateway, AssistantStart } from '../../domain/assistant-gateway.ts';
import type { AnswerEvent, Conversation, Message, MessagePart, MessageState } from '../../domain/conversation.ts';

const ADMIN: AssistantStart = {
  availability: 'available',
  actingAs: { memberId: 'guilherme', displayName: 'Guilherme' },
  suggestions: ['weeklyMenu', 'logMeal', 'createWorkout', 'invite'],
};

const STARTS: Readonly<Record<string, AssistantStart>> = {
  'inicio-membro': { ...ADMIN, actingAs: { memberId: 'marina', displayName: 'Marina' }, suggestions: ['weeklyMenu', 'logMeal', 'createWorkout', 'logWeight'] },
  'inicio-dependente': { ...ADMIN, actingAs: { memberId: 'lia', displayName: 'Lia' }, suggestions: ['todayWorkout', 'logMeal', 'logWeight'] },
  limite: { ...ADMIN, availability: 'limit_reached', suggestions: [], limitResetsOn: '2027-01-01' },
  pausado: { ...ADMIN, availability: 'paused', suggestions: [], pausedUntil: '2026-12-20' },
  'pausado-sem-data': { ...ADMIN, availability: 'paused', suggestions: [] },
};

const text = (value: string): MessagePart => ({ type: 'text', text: value });
const exchange = (id: string, request: string, state: MessageState, ...parts: readonly MessagePart[]): Conversation => ({
  conversationId: `conv-${id}`,
  messages: [
    { messageId: `${id}-1`, role: 'user', state: 'complete', parts: [text(request)] },
    { messageId: `${id}-2`, role: 'assistant', state, parts },
  ],
});

const CHICKEN = 'quais receitas com frango temos?';
const CHICKEN_PART = 'Vocês têm 3 receitas com frango: Frango ao curry com arroz integral,';
const WEIGHT = 'registra que a marina pesou 62 kg hoje';

export const PROTOTYPE_CONVERSATIONS: Readonly<Record<string, Conversation>> = {
  pensando: exchange('pensando', WEIGHT, 'streaming', { type: 'tool_status', statusKey: 'assistant.status.thinking', state: 'running' }),
  respondendo: exchange('respondendo', CHICKEN, 'streaming', { type: 'tool_status', statusKey: 'assistant.status.reading', state: 'running' }, text(CHICKEN_PART)),
  interrompida: exchange('interrompida', CHICKEN, 'interrupted', text(CHICKEN_PART)),
  erro: exchange('erro', WEIGHT, 'failed', { type: 'notice', kind: 'error', messageKey: 'assistant.error.failed', retry: true }),
  'falha-parcial': exchange(
    'falha-parcial',
    'cria os treinos de segunda, quarta e sexta com o que combinamos',
    'complete',
    text('Criei dois treinos. O terceiro não foi salvo.'),
    { type: 'result_card', actionId: 'act-051', domain: 'health', title: 'Treino de segunda', meta: 'Criado', link: { destination: 'health.workout', entityId: 'wk-seg' } },
    { type: 'result_card', actionId: 'act-052', domain: 'health', title: 'Treino de quarta', meta: 'Criado', link: { destination: 'health.workout', entityId: 'wk-qua' } },
    { type: 'notice', kind: 'error', messageKey: 'assistant.error.partial', params: { item: 'Treino de sexta' } },
  ),
  'nao-enviada': { messages: [{ messageId: 'nao-enviada-1', role: 'user', state: 'not_sent', parts: [text('o que tem no cardápio de hoje?')] }] },
  'sem-conexao': exchange('sem-conexao', CHICKEN, 'complete', text('Vocês têm 3 receitas com frango.'), text('Frango ao curry com arroz integral, Frango grelhado com legumes e Salada de frango.')),
  'muitos-pedidos': exchange('muitos-pedidos', 'e o de amanhã?', 'failed', { type: 'notice', kind: 'limit', messageKey: 'assistant.error.rate' }),
  indisponivel: exchange('indisponivel', 'o que tem no cardápio de hoje?', 'failed', { type: 'notice', kind: 'unavailable', messageKey: 'assistant.unavailable.title', retry: true }),
};

export const PROTOTYPE_DRAFTS: Readonly<Record<string, string>> = {
  longa: '…e no sábado quero repetir o almoço de quinta, com a mesma quantidade para todo mundo aqui de casa.'.padStart(2140, 'Quero montar o cardápio da semana. '),
};

export interface FakeAssistantOptions {
  readonly state?: string;
  /** Pause between the events of an answer. */
  readonly stepMs?: number;
}

export function createFakeAssistantGateway({ state = '', stepMs = 180 }: FakeAssistantOptions = {}): AssistantGateway {
  const stored = new Map<string, Conversation>();
  const recorded = PROTOTYPE_CONVERSATIONS[state];
  if (recorded?.conversationId) stored.set(recorded.conversationId, recorded);
  let next = 0;
  const step = () => new Promise((resolve) => setTimeout(resolve, stepMs));
  const save = (conversationId: string, ...messages: readonly Message[]) => {
    const before = (stored.get(conversationId)?.messages ?? []).filter((old) => !messages.some((message) => message.messageId === old.messageId));
    stored.set(conversationId, { conversationId, messages: [...before, ...messages] });
  };

  return {
    start: () => Promise.resolve(STARTS[state] ?? ADMIN),
    conversation: (conversationId) => Promise.resolve(stored.get(conversationId) ?? { conversationId, messages: [] }),
    stop: () => Promise.resolve(),
    async *send({ conversationId: asked, clientMessageId, text: request }, options): AsyncGenerator<AnswerEvent> {
      const id = (next += 1);
      const conversationId = asked ?? `conv-local-${id}`;
      const messageId = `answer-${id}`;
      const question: Message = { messageId: clientMessageId, role: 'user', state: 'complete', parts: [text(request)] };
      let answer = '';
      const keep = (messageState: MessageState) => save(conversationId, question, { messageId, role: 'assistant', state: messageState, parts: [text(answer)] });
      yield { type: 'message.started', conversationId, messageId };
      await step();
      yield { type: 'tool.started', messageId, statusKey: 'assistant.status.reading' };
      await step();
      yield { type: 'tool.finished', messageId, state: 'done' };
      for (const delta of 'Este é o assistente de teste do ambiente local. **Nada foi alterado.**'.match(/\S+\s*/g) ?? []) {
        await step();
        if (options?.signal?.aborted) return;
        answer += delta;
        keep('interrupted');
        yield { type: 'text.delta', messageId, partIndex: 0, delta };
      }
      keep('complete');
      yield { type: 'message.completed', messageId, state: 'complete' };
    },
  };
}
