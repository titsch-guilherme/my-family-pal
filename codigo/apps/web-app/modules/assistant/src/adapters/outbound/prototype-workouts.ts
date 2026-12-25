// Conversations of the workout mode of the local build (cases `treino-*` of `GetConversation` in 04-assistente-ia.json). On the
// web the session is of the service, so a set logged by talking is a result card with "Desfazer", as the service gives it.

import type { ConfirmationPart, Conversation, MessagePart } from '../../domain/conversation.ts';
import { finishedWorkout, guide } from './prototype-views.ts';

const text = (value: string): MessagePart => ({ type: 'text', text: value });
const DICTATED = ['treino-serie-voz', 'treino-serie-desfeita', 'treino-desatualizado', 'treino-ultima'];
const talk = (id: string, ...turns: ReadonlyArray<readonly [request: string, ...answer: MessagePart[]]>): Conversation => ({
  conversationId: `conv-${id}`,
  messages: turns.flatMap(([request, ...parts], index) => [
    { messageId: `${id}-${index}-1`, role: 'user', state: 'complete', parts: [text(request)], ...(DICTATED.includes(id) ? { dictated: true } : {}) } as const,
    { messageId: `${id}-${index}-2`, role: 'assistant', state: 'complete', parts } as const,
  ]),
});
const logged = (set: number, meta: string, state: 'available' | 'done' = 'available'): MessagePart => ({
  type: 'result_card',
  actionId: `act-serie-${set}`,
  domain: 'health',
  title: `Série ${set} registrada`,
  meta,
  undo: { state },
});
const confirm = (id: string, titleKey: string, confirmLabelKey: string, details: ConfirmationPart['details']): ConfirmationPart => ({
  type: 'confirmation',
  pendingActionId: id,
  level: 'simple',
  titleKey,
  details,
  confirmLabelKey,
  actor: 'Guilherme',
  state: 'pending',
  expiresAt: new Date(Date.now() + 300_000).toISOString(),
});
const howMuchIsLeft = (id: string): Conversation => talk(id, ['quanto falta?', text('Faltam 2 séries deste exercício e mais 2 exercícios: rosca direta e tríceps corda.')]);
const LOGGED = logged(2, 'Puxada na polia · 30 kg × 10');

export const WORKOUT_CONVERSATIONS: Readonly<Record<string, Conversation>> = {
  'treino-inicio': talk('treino-inicio', ['começa meu treino', text('Puxar 1 começou. Primeiro: barra fixa, 4 séries de 8.')]),
  'treino-serie-voz': talk('treino-serie-voz', ['fiz 10 com 30', LOGGED], ['fiz 8', text('Usei os 30 kg do painel.'), logged(3, 'Puxada na polia · 30 kg × 8')]),
  'treino-serie-desfeita': talk('treino-serie-desfeita', ['fiz 10 com 30', logged(2, 'Puxada na polia · 30 kg × 10', 'done')]),
  'treino-desatualizado': talk('treino-desatualizado', ['fiz 10 com 30', { type: 'notice', kind: 'stale', messageKey: 'assistant.workout.stale' }]),
  'treino-fora-do-limite': talk('treino-fora-do-limite', ['fiz 10 com 1.200 quilos', { type: 'notice', kind: 'error', messageKey: 'assistant.workout.limit', params: { max: '999' } }]),
  'treino-sem-plano': talk('treino-sem-plano', [
    'começa meu treino',
    text('Qual treino você quer fazer?'),
    {
      type: 'choice',
      choiceId: 'escolha-treino',
      options: [
        { optionId: 'corpo-todo-a', label: 'Corpo todo A' },
        { optionId: 'pernas-e-gluteos', label: 'Pernas e glúteos' },
        { optionId: 'livre', label: 'Treino livre' },
      ],
    },
  ]),
  'treino-duvida': talk('treino-duvida', ['como faz esse?', text('Veja o passo a passo.'), guide()]),
  'treino-concluido': talk('treino-concluido', ['terminei, salva', text('Treino salvo. Bom trabalho!'), finishedWorkout('synced')]),
  'treino-nao-sincronizado': {
    conversationId: 'conv-treino-nao-sincronizado',
    messages: [{ messageId: 'treino-nao-sincronizado-1', role: 'assistant', state: 'complete', parts: [finishedWorkout('not_synced')] }],
  },
  'treino-dor': talk('treino-dor', [
    'senti uma dor forte no ombro',
    { type: 'notice', kind: 'safety', messageKey: 'assistant.workout.pain' },
    text('Você pode pular este exercício ou concluir o treino pelo painel.'),
  ]),
  'treino-quanto-falta': howMuchIsLeft('treino-quanto-falta'),
  'treino-recolhido': howMuchIsLeft('treino-recolhido'),
  'treino-recolhido-saida': howMuchIsLeft('treino-recolhido-saida'),
  'treino-troca': talk('treino-troca', [
    'troca esse por remada baixa',
    text('A troca de exercício é feita na tela do treino.'),
    { type: 'device_action', action: 'open_screen', labelKey: 'assistant.workout.openFull', link: { destination: 'health.workout', entityId: 'puxar-1' } },
  ]),
  'treino-ultima': talk('treino-ultima', ['fiz 12 com 18', logged(3, 'Tríceps corda · 18 kg × 12'), text('Última série feita. É só concluir o treino.')]),
  'treino-confirmar-fim': talk('treino-confirmar-fim', [
    'terminei, salva',
    text('Ainda há séries por fazer. Confirme no cartão.'),
    confirm('pa-concluir', 'assistant.workout.confirm.finish', 'assistant.workout.finish', [
      { labelKey: 'assistant.workout.confirm.done', value: '17 séries em 5 exercícios' },
      { labelKey: 'assistant.workout.confirm.left', value: '7 séries em 3 exercícios' },
    ]),
  ]),
  'treino-descartar': talk('treino-descartar', [
    'descarta esse treino',
    text('Posso descartar. Confirme no cartão.'),
    confirm('pa-descartar', 'assistant.workout.confirm.discard', 'assistant.workout.discard', [
      { labelKey: 'assistant.confirm.label.data', value: 'Puxar 1 · 17 séries registradas' },
      { labelKey: 'assistant.confirm.label.effect', value: 'Nada desta sessão fica salvo' },
    ]),
  ]),
  'treino-dependente': talk('treino-dependente', ['começa o treino da lia', text('Corpo todo A da Lia começou. Primeiro: agachamento sem carga, 3 séries de 12.')]),
};
