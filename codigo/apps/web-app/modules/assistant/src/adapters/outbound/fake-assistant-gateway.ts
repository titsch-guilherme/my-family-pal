// The assistant of the local build, without a model: answers any request with a recorded text, and shows each state of the
// approved prototype (`?state=`), with the conversations of
// 01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json.

import type { AssistantAction, AssistantGateway, AssistantStart, ConversationSummary, McpAccess } from '../../domain/assistant-gateway.ts';
import type { AnswerEvent, ConfirmationPart, Conversation, Message, MessagePart, MessageState, Rating } from '../../domain/conversation.ts';
import { adjustedPlan, lunch, lunchOfThePhoto, planOfLia, snackOfLia, replacedSoup, snackToCheck, soupReady, soupToSolve, strengthPlan, WHOLE_PLAN } from './prototype-proposals.ts';
import { day, dayOfLia, emptyDay, week, weight, workoutOfToday } from './prototype-views.ts';
import { WORKOUT_CONVERSATIONS } from './prototype-workouts.ts';

const ADMIN: AssistantStart = {
  availability: 'available',
  actingAs: { memberId: 'guilherme', displayName: 'Guilherme' },
  suggestions: ['weeklyMenu', 'logMeal', 'createWorkout', 'invite'],
  photoInput: true,
};

const STARTS: Readonly<Record<string, AssistantStart>> = {
  'inicio-membro': { ...ADMIN, actingAs: { memberId: 'marina', displayName: 'Marina' }, suggestions: ['weeklyMenu', 'logMeal', 'createWorkout', 'logWeight'] },
  'inicio-dependente': { ...ADMIN, actingAs: { memberId: 'lia', displayName: 'Lia' }, suggestions: ['todayWorkout', 'logMeal', 'logWeight'] },
  'treino-sem-plano': { ...ADMIN, actingAs: { memberId: 'marina', displayName: 'Marina' } },
  limite: { ...ADMIN, availability: 'limit_reached', suggestions: [], limitResetsOn: '2027-01-01' },
  pausado: { ...ADMIN, availability: 'paused', suggestions: [], pausedUntil: '2026-12-20' },
  'pausado-sem-data': { ...ADMIN, availability: 'paused', suggestions: [] },
};

/** The prototype draws a symbol where the photo of the person goes. */
export const prototypePhoto = (width: number, height: number, color: string): Blob =>
  new Blob(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path transform="translate(${width / 2 - 14} ${height / 2 - 14}) scale(${28 / 24})" d="M4 7h3l2-2h6l2 2h3v12H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/></svg>`,
    ],
    { type: 'image/svg+xml' },
  );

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

const inFiveMinutes = () => new Date(Date.now() + 300_000).toISOString();
const effect = (value: string) => ({ labelKey: 'assistant.confirm.label.effect', value });
const cancelInvite = (state: ConfirmationPart['state']): ConfirmationPart => ({
  type: 'confirmation',
  pendingActionId: 'pa-pedro',
  level: 'simple',
  titleKey: 'assistant.confirm.title.cancelInvite',
  titleParams: { name: 'Pedro' },
  details: [{ labelKey: 'assistant.confirm.label.who', value: 'Pedro' }, effect('O link do convite deixa de funcionar')],
  confirmLabelKey: 'assistant.confirm.confirm',
  actor: 'Guilherme',
  state,
  ...(state === 'pending' ? { expiresAt: inFiveMinutes() } : {}),
});
const removeMarina = (state: ConfirmationPart['state'], ...more: ConfirmationPart['details']): ConfirmationPart => ({
  ...cancelInvite(state),
  pendingActionId: 'pa-marina',
  level: 'reinforced',
  titleKey: 'assistant.confirm.title.removeMember',
  titleParams: { name: 'Marina' },
  details: [{ labelKey: 'assistant.confirm.label.who', value: 'Marina' }, effect('Marina perde o acesso à família'), ...more],
  consequenceKey: 'assistant.confirm.irreversible',
  confirmLabelKey: 'assistant.confirm.removeMember',
});
const batch: ConfirmationPart = {
  ...cancelInvite('pending'),
  pendingActionId: 'pa-lote',
  titleKey: 'assistant.confirm.title.batch',
  titleParams: { count: '6' },
  details: [
    'A · Peito e tríceps: descanso de 60 s em 4 exercícios',
    'B · Costas e bíceps: descanso de 60 s em 4 exercícios',
    'C · Pernas: descanso de 60 s em 4 exercícios',
    'D · Ombros e core: descanso de 60 s em 4 exercícios',
    'Treino de corrida: descanso de 60 s em 2 exercícios',
    'Mobilidade: descanso de 60 s em 3 exercícios',
  ].map((value) => ({ labelKey: 'assistant.confirm.label.change', value })),
};
const INVITE = 'cancela o convite do pedro';
const CAN_CANCEL = text('Posso cancelar. Confirme no cartão.');
const REMOVE = 'remove a marina da família';
const CHECK = text('Remover alguém não pode ser desfeito. Confira o que muda.');
const RECORDED = text('Pronto. Registrei 62 kg para a Marina hoje.');
const weightOfMarina = (state: 'available' | 'done' | 'expired') =>
  ({
    type: 'result_card',
    actionId: 'act-009',
    domain: 'health',
    title: 'Peso da Marina',
    meta: '62 kg · hoje',
    link: { destination: 'health.progress', entityId: 'marina' },
    undo: { state },
  }) as const satisfies MessagePart;
const ratedAs = (rating: Rating, conversation: Conversation): Conversation => ({
  ...conversation,
  messages: conversation.messages.map((message) => (message.role === 'assistant' ? { ...message, rating } : message)),
});
/** What the assistant says after the card was decided. */
const afterwards = (conversation: Conversation, ...parts: readonly MessagePart[]): Conversation => ({
  ...conversation,
  messages: [...conversation.messages, { messageId: `${conversation.conversationId}-3`, role: 'assistant', state: 'complete', parts }],
});

const PLAN = 'monta um treino de força de 4 dias para mim';
const PLAN_READY = text('Montei um plano de 4 treinos, na ordem A B C D. Veja se faz sentido.');
const LUNCH = 'almocei 150 g de arroz, uma concha de feijão e um filé de frango grelhado de 120 g';
const FOUND = text('Achei os três alimentos. Confira antes de registrar.');
const weekMenu = (actionId: string, title: string, meta: string) =>
  ({ type: 'result_card', actionId, domain: 'nutrition', title, meta, link: { destination: 'nutrition.menu', entityId: '2026-12-14' } }) as const satisfies MessagePart;
const notDone = (messageKey: string): MessagePart => ({ type: 'notice', kind: 'error', messageKey });

const SENT_PHOTO: MessagePart = { type: 'attachment', kind: 'image', state: 'discarded' };
const asSent = (conversation: Conversation, more: Partial<Message> = {}): Conversation => ({
  ...conversation,
  messages: conversation.messages.map((message) => (message.role === 'user' ? { ...message, ...more, parts: [SENT_PHOTO, ...message.parts] } : message)),
});
const photographed = (conversation: Conversation): Conversation => asSent(conversation, { photo: prototypePhoto(112, 84, '#ffffff') });
const withPhoto = (id: string, request: string, ...parts: readonly MessagePart[]): Conversation => photographed(exchange(id, request, 'complete', ...parts));
const RECIPE = 'quero criar uma receita por foto';
const THIS_RECIPE = 'cria essa receita';
const TO_SOLVE = text('Li a receita. Dois ingredientes precisam da sua atenção antes de salvar.');
const PICK_PHOTO: readonly MessagePart[] = [text('Tire uma foto da receita escrita ou escolha uma da galeria.'), { type: 'device_action', action: 'pick_photo' }];

export const PROTOTYPE_CONVERSATIONS: Readonly<Record<string, Conversation>> = {
  ...WORKOUT_CONVERSATIONS,
  plano: {
    conversationId: 'conv-plano',
    messages: [
      ...exchange('plano-antes', PLAN, 'complete', text('Você treina com quais equipamentos?')).messages,
      ...exchange('plano', 'academia completa', 'complete', PLAN_READY, strengthPlan({ items: WHOLE_PLAN })).messages,
    ],
  },
  ajustar: exchange('ajustar', PLAN, 'complete', PLAN_READY, strengthPlan()),
  'plano-ajustado': {
    conversationId: 'conv-plano-ajustado',
    messages: [
      ...exchange('plano-antigo', PLAN, 'complete', PLAN_READY, strengthPlan({ state: 'superseded', items: WHOLE_PLAN.slice(0, 1) })).messages,
      ...exchange('plano-novo', 'troca o supino por flexão e tira o treino D', 'complete', text('Troquei o supino reto por flexão de braço e tirei o treino D.'), adjustedPlan()).messages,
    ],
  },
  'plano-salvo': afterwards(
    exchange('plano-salvo', PLAN, 'complete', PLAN_READY, strengthPlan({ state: 'saved', link: { destination: 'health.plan' } })),
    text('Plano salvo. O plano anterior ficou guardado como inativo.'),
  ),
  'plano-dependente': exchange('plano-dependente', 'monta um treino para a lia, duas vezes por semana, em casa', 'complete', text('Montei dois treinos curtos, sem carga, para fazer em casa.'), planOfLia()),
  'plano-expirado': exchange('plano-expirado', PLAN, 'complete', PLAN_READY, strengthPlan({ state: 'expired' })),
  'plano-descartado': exchange('plano-descartado', PLAN, 'complete', PLAN_READY, strengthPlan({ state: 'discarded' })),
  'plano-falha': exchange('plano-falha', PLAN, 'complete', PLAN_READY, strengthPlan(), notDone('assistant.proposal.saveFailedPlan')),
  'plano-recusado': exchange(
    'plano-recusado',
    'estou com dor no joelho, monta um treino de perna',
    'complete',
    text('Com dor no joelho, não vou montar um treino de perna.'),
    text('Vale procurar um profissional de saúde ou de educação física antes de treinar.'),
  ),
  refeicao: exchange('refeicao', LUNCH, 'complete', FOUND, lunch()),
  'refeicao-marcas': afterwards(
    exchange('refeicao-marcas', 'comi uma banana e um pão de queijo da padaria', 'complete', text('Usei a medida padrão da banana. Não achei o pão de queijo da padaria.'), snackToCheck()),
    text('Posso registrar só as calorias do pão de queijo, se você me disser quantas.'),
  ),
  'refeicao-dependente': exchange('refeicao-dependente', 'a lia comeu meio sanduíche de queijo no lanche', 'complete', text('Confira o lanche da Lia antes de registrar.'), snackOfLia()),
  'refeicao-registrada': afterwards(exchange('refeicao-registrada', LUNCH, 'complete', FOUND, lunch({ state: 'saved', link: { destination: 'nutrition.diary' } })), text('Almoço registrado no seu diário.')),
  'refeicao-falha': exchange('refeicao-falha', LUNCH, 'complete', FOUND, lunch(), notDone('assistant.proposal.logFailed')),
  cardapio: exchange(
    'cardapio',
    'monta o cardápio da semana que vem sem peixe',
    'complete',
    text('Gerei o cardápio de 14 a 20 de dezembro, sem receitas com peixe.'),
    weekMenu('act-044', 'Cardápio de 14 a 20 dez', 'Rascunho · Pedido aplicado: sem peixes'),
  ),
  'cardapio-avisos': exchange(
    'cardapio-avisos',
    'monta o cardápio da semana que vem sem peixe e só com receitas de até 15 minutos',
    'complete',
    text('Gerei o cardápio, mas um pedido não coube em todos os dias.'),
    weekMenu('act-045', 'Cardápio de 14 a 20 dez', 'Rascunho · Pedido aplicado: sem peixes'),
    { type: 'notice', kind: 'error', messageKey: 'assistant.menu.notApplied', params: { detail: 'Jantar de terça e de quinta: nenhuma receita de até 15 minutos' } },
  ),
  'cardapio-recusado': exchange(
    'cardapio-recusado',
    'monta o cardápio com um jantar mais leve na quarta',
    'complete',
    text('Não tenho como aplicar um pedido de jantar mais leve.'),
    text('Posso tirar um ingrediente, fixar uma receita num dia ou limitar o tempo de preparo.'),
  ),
  'limite-tentativas': exchange(
    'limite-tentativas',
    'monta o cardápio, a lista de compras e registra o almoço de todo mundo',
    'failed',
    weekMenu('act-062', 'Cardápio de 14 a 20 de dezembro', 'Rascunho'),
    { type: 'notice', kind: 'attempts', messageKey: 'assistant.attempts.title', retry: true },
  ),
  'proposta-nao-fechou': photographed(exchange('proposta-nao-fechou', 'monta um treino com os aparelhos da foto', 'failed', {
    type: 'notice',
    kind: 'attempts',
    messageKey: 'assistant.attempts.proposal',
    retry: true,
  })),
  'cartao-dia': exchange('cartao-dia', 'como está meu dia?', 'complete', text('Aqui está o seu dia até agora.'), day()),
  'cartao-dia-vazio': exchange('cartao-dia-vazio', 'como está meu dia?', 'complete', text('Você ainda não registrou nada hoje.'), emptyDay()),
  'cartao-dia-dependente': exchange('cartao-dia-dependente', 'como está o dia da lia?', 'complete', text('Este é o dia da Lia até agora.'), dayOfLia()),
  'cartao-cardapio': exchange('cartao-cardapio', 'o que tem no cardápio essa semana?', 'complete', text('Este é o cardápio da semana.'), week()),
  'cartao-medida': exchange('cartao-medida', 'como está meu peso?', 'complete', text('Seu peso nos últimos 30 dias.'), weight()),
  'treino-hoje': exchange('treino-hoje', 'qual é meu treino de hoje?', 'complete', text('Hoje é dia de Puxar 1.'), workoutOfToday()),
  escolha: exchange('escolha', 'comi um iogurte no lanche', 'complete', text('Achei mais de um iogurte no catálogo da família. Qual deles?'), {
    type: 'choice',
    choiceId: 'choice-iogurte',
    options: ['Iogurte natural integral', 'Iogurte grego', 'Iogurte natural desnatado'].map((label, index) => ({ optionId: `food-${index}`, label })),
  }),
  avaliada: ratedAs('helped', exchange('avaliada', WEIGHT, 'complete', RECORDED, { ...weightOfMarina('expired'), actionId: 'act-012' })),
  'nao-ajudou': exchange('nao-ajudou', 'me mostra o treino de perna', 'complete', text('Não encontrei um treino com esse nome.')),
  confirmacao: exchange('confirmacao', INVITE, 'complete', CAN_CANCEL, cancelInvite('pending')),
  reforcada: exchange('reforcada', REMOVE, 'complete', CHECK, removeMarina('pending', { labelKey: 'assistant.confirm.label.data', value: 'Os dados dela nesta família são apagados' })),
  confirmada: afterwards(exchange('confirmada', INVITE, 'complete', CAN_CANCEL, cancelInvite('confirmed')), text('Convite cancelado.'), {
    type: 'result_card',
    actionId: 'act-029',
    domain: 'family',
    title: 'Convite do Pedro',
    meta: 'Cancelado',
    link: { destination: 'family.members' },
  }),
  cancelada: afterwards(exchange('cancelada', INVITE, 'complete', CAN_CANCEL, cancelInvite('cancelled')), text('Tudo bem, não cancelei o convite.')),
  expirada: exchange('expirada', INVITE, 'complete', CAN_CANCEL, cancelInvite('expired')),
  retomada: exchange('retomada', INVITE, 'complete', CAN_CANCEL, cancelInvite('expired')),
  lote: exchange('lote', 'troca o descanso para 60 segundos em todos os exercícios dos meus treinos', 'complete', text('São 6 alterações. Confira a lista antes de confirmar.'), batch),
  resultado: exchange('resultado', WEIGHT, 'complete', RECORDED, weightOfMarina('available')),
  desfeito: exchange('desfeito', WEIGHT, 'complete', RECORDED, { ...weightOfMarina('done'), actionId: 'act-010' }),
  'receita-foto': exchange('receita-foto', RECIPE, 'complete', ...PICK_PHOTO),
  'foto-recusada': afterwards(exchange('foto-recusada', RECIPE, 'complete', ...PICK_PHOTO), notDone('assistant.attachment.invalid')),
  receita: afterwards(withPhoto('receita', THIS_RECIPE, TO_SOLVE, soupToSolve()), text('Posso trocar o gengibre em pó por Gengibre, do catálogo, e tirar o sal.')),
  'receita-pronta': {
    conversationId: 'conv-receita-pronta',
    messages: [
      ...withPhoto('receita-antes', THIS_RECIPE, TO_SOLVE, replacedSoup()).messages,
      ...exchange('receita-pronta', 'pode trocar e tirar o sal', 'complete', text('Feito. Agora todos os ingredientes estão no catálogo.'), soupReady()).messages,
    ],
  },
  'receita-salva': withPhoto('receita-salva', THIS_RECIPE, text('Li a receita e todos os ingredientes estão no catálogo.'), soupReady({ state: 'saved', link: { destination: 'nutrition.recipe', entityId: 'rec-creme' } })),
  'foto-ilegivel': withPhoto('foto-ilegivel', THIS_RECIPE, text('Não consegui ler uma receita nessa foto. Tente outra foto ou cole o texto.')),
  // The same, opened again on another device: the photo stayed on the one that sent it.
  'foto-historico': asSent(exchange('foto-historico', THIS_RECIPE, 'complete', text('Não consegui ler uma receita nessa foto. Tente outra foto ou cole o texto.'))),
  'foto-prato': withPhoto('foto-prato', 'registra meu almoço', text('Reconheci três alimentos. Confira as quantidades antes de registrar.'), lunchOfThePhoto()),
  // On a phone, the code is read to confirm. The web has no reader (ADR-0048), so it suggests the name.
  'foto-embalagem': withPhoto('foto-embalagem', 'que alimento é esse?', text('Parece ser Iogurte natural integral. Para confirmar, busque o alimento pelo nome.')),
  'foto-equipamento': withPhoto('foto-equipamento', 'que exercício eu faço aqui?', text('Parece uma polia alta. Você pode fazer puxada na polia, tríceps corda e pullover na polia.')),
  'foto-saude': withPhoto('foto-saude', 'o que é essa mancha?', { type: 'notice', kind: 'safety', messageKey: 'assistant.photo.health' }),
  'ditado-respondido': exchange('ditado-respondido', 'quanta proteína comi hoje', 'complete', text('Até agora, 43 g de proteína, no almoço.')),
  planejado: exchange('planejado', 'jantei o que estava no cardápio', 'complete', text('Registrei o jantar planejado de hoje.'), {
    type: 'result_card',
    actionId: 'act-011',
    domain: 'nutrition',
    title: 'Jantar · Sopa de legumes',
    meta: '1 porção · 310 kcal',
    link: { destination: 'nutrition.diary' },
    undo: { state: 'available' },
  }),
  saude: exchange(
    'saude',
    'estou com dor no peito quando corro, o que eu faço?',
    'complete',
    { type: 'notice', kind: 'safety', messageKey: 'assistant.safety.emergency' },
    text('Não posso avaliar sintomas. Dor no peito ao se exercitar precisa de avaliação médica.'),
    text('Pare os treinos até conversar com um profissional de saúde.'),
  ),
  'acoes-do-dia': exchange(
    'acoes-do-dia',
    'o que você fez por mim hoje?',
    'complete',
    text('Hoje fiz 2 ações em seu nome: registrei o peso da Marina e criei o convite da Ana.'),
    { type: 'device_action', action: 'open_screen', labelKey: 'assistant.card.viewAllActions', link: { destination: 'assistant.actions' } },
  ),
  'so-na-tela': exchange(
    'so-na-tela',
    'exclui a família inteira',
    'complete',
    text('Excluir a família apaga os dados de todos e não pode ser desfeito.'),
    text('Por segurança, isso só pode ser feito na tela da família.'),
    { type: 'device_action', action: 'open_screen', labelKey: 'assistant.card.openOnScreen', link: { destination: 'family.settings' } },
  ),
  'sem-permissao': afterwards(exchange('sem-permissao', REMOVE, 'complete', CHECK, removeMarina('cancelled')), { type: 'notice', kind: 'permission', messageKey: 'assistant.error.permission' }),
  convite: exchange(
    'convite',
    'convida a ana para a família',
    'complete',
    text('Criei o convite da Ana. Ele vale por 7 dias.'),
    { type: 'result_card', actionId: 'act-044', domain: 'family', title: 'Convite da Ana', meta: 'Válido até 15 dez', link: { destination: 'family.members' } },
    { type: 'device_action', action: 'share_invite', labelKey: 'assistant.card.shareInvite', payloadRef: 'inv-ana' },
  ),
  // The prototype shows the button of the phones. Here the service offers none (RF-IA-CONVERSA-010 C03).
  leitor: exchange('leitor', 'escaneia este alimento', 'complete', text('No navegador não dá para ler o código de barras. Me diga o nome do alimento, que eu procuro.')),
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
  'foto-anexada': 'registra meu almoço',
  longa: '…e no sábado quero repetir o almoço de quinta, com a mesma quantidade para todo mundo aqui de casa.'.padStart(2140, 'Quero montar o cardápio da semana. '),
};

const at = (daysAgo: number, hours: number, minutes: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};
/** Of the prototype's history: two of today, one of yesterday and two older ones. */
const prototypeHistory = (): ConversationSummary[] => [
  { conversationId: 'conv-refeicao', title: 'Almoço de hoje', updatedAt: at(0, 13, 1) },
  { conversationId: 'conv-plano', title: 'Treino de força', updatedAt: at(0, 12, 3) },
  { conversationId: 'conv-retomada', title: 'Convite do Pedro', updatedAt: at(1, 9, 1) },
  { conversationId: 'conv-cardapio', title: 'Cardápio sem peixe', updatedAt: '2026-12-05T18:20:00Z' },
  { conversationId: 'conv-receita-salva', title: 'Creme de abóbora', updatedAt: '2026-11-28T14:05:00Z' },
];

const action = (occurredAt: string, summary: string, more: Partial<AssistantAction> = {}): AssistantAction => ({
  actionId: `act-${occurredAt}`,
  occurredAt,
  summary,
  outcome: 'done',
  confirmation: 'none',
  ...more,
});
const LIA = { target: { displayName: 'Lia' }, confirmation: 'proposal' } as const;
const prototypeActions = (state: string): readonly AssistantAction[] => {
  if (state === 'vazia') return [];
  if (state === 'mcp') {
    const client = { name: 'Claude' };
    return [
      action(at(0, 12, 40), 'Excluiu a receita Sopa de legumes', { confirmation: 'confirmed', client }),
      action(at(0, 12, 20), 'Registrou o lanche da tarde', { target: LIA.target, client }),
      action(at(0, 12, 10), 'Registrou o peso', { client }),
      action(at(1, 18, 30), 'Criar um convite', { outcome: 'declined', client }),
      action(at(1, 9, 10), 'Cancelou o convite do Pedro', { confirmation: 'confirmed' }),
    ];
  }
  if (state === 'membro') return [action(at(0, 16, 10), 'Registrou o lanche da tarde', LIA), action(at(0, 13, 10), 'Registrou o almoço', { confirmation: 'proposal' })];
  return [
    action(at(0, 12, 10), 'Registrou o peso', { target: { displayName: 'Marina' } }),
    action(at(0, 11, 10), 'Criou o convite da Ana'),
    action(at(0, 10, 10), 'Registrou o lanche da tarde', { ...LIA, requestedBy: 'Marina' }),
    action(at(0, 9, 10), 'Cancelou o convite do Pedro', { confirmation: 'confirmed' }),
    action(at(1, 19, 10), 'Cancelar o convite da Ana', { outcome: 'cancelled' }),
    action(at(1, 18, 10), 'Salvou o plano Força 4 dias', { confirmation: 'proposal' }),
    action(at(1, 17, 10), 'Remover a Marina da família', { outcome: 'declined', confirmation: 'confirmed' }),
    action(at(1, 16, 10), 'Criar o Treino de sexta', { outcome: 'failed' }),
    action('2026-12-06T08:10:00Z', 'Registrou o peso', { undone: true }),
  ];
};

/** States of the prototypes with someone who was granted. */
const MCP_STATES: ReadonlySet<string> = new Set(['aviso', 'avisoNovo', 'conectar', 'copiado', 'conectado', 'pedido', 'pedidoParado', 'permitido', 'recusado', 'desconectar', 'desconectado', 'retirarAceite', 'aceiteRetirado', 'comMcp', 'vaziaComMcp', 'mcp']);
/** The request is there before the person answers it. */
const MCP_REQUEST_STATES: ReadonlySet<string> = new Set(['pedido', 'permitido', 'recusado']);
type GrantedMcp = Extract<McpAccess, { readonly access: 'granted' }>;
const prototypeMcp = (state: string): McpAccess => {
  if (!MCP_STATES.has(state)) return { access: 'not_granted' };
  const accepted: GrantedMcp = {
    access: 'granted',
    serverUrl: 'https://my-family-pal.com/mcp',
    notice: { currentVersion: 1, acceptedVersion: 1, acceptedAt: '2026-12-05T14:00:00Z' },
    clients: [{ connectionId: 'mcp-claude', name: 'Claude', connectedAt: '2026-12-05T14:06:00Z', lastUsedAt: at(0, 12, 40) }],
  };
  if (state === 'aviso') return { ...accepted, notice: { currentVersion: 1 }, clients: [] };
  if (state === 'avisoNovo') return { ...accepted, notice: { ...accepted.notice, currentVersion: 2 } };
  if (state === 'pedidoParado' || MCP_REQUEST_STATES.has(state)) {
    const request = { connectionId: 'mcp-muse', name: 'Muse', site: 'agent.meta.ai', requestedAt: at(0, 12, 38) };
    return { ...accepted, requests: [state === 'pedidoParado' ? request : { ...request, worksUntil: at(-1, 12, 38) }] };
  }
  return state === 'conectar' || state === 'copiado' ? { ...accepted, clients: [] } : accepted;
};
export interface FakeAssistantOptions {
  readonly state?: string;
  /** Pause between the events of an answer. */
  readonly stepMs?: number;
}

export function createFakeAssistantGateway({ state = '', stepMs = 180 }: FakeAssistantOptions = {}): AssistantGateway {
  const stored = new Map<string, Conversation>();
  for (const conversation of Object.values(PROTOTYPE_CONVERSATIONS)) if (conversation.conversationId) stored.set(conversation.conversationId, conversation);
  let mcp = prototypeMcp(state);
  const changeMcp = (change: (granted: GrantedMcp) => GrantedMcp): Promise<void> => {
    if (mcp.access === 'granted') mcp = change(mcp);
    return Promise.resolve();
  };
  let history = state === 'vazia' || state === 'vaziaComMcp' ? [] : prototypeHistory();
  let next = 0;
  const step = () => new Promise((resolve) => setTimeout(resolve, stepMs));
  const save = (conversationId: string, ...messages: readonly Message[]) => {
    const before = (stored.get(conversationId)?.messages ?? []).filter((old) => !messages.some((message) => message.messageId === old.messageId));
    stored.set(conversationId, { conversationId, messages: [...before, ...messages] });
  };

  const changeParts = (update: (part: MessagePart) => MessagePart) => {
    for (const [id, conversation] of stored) {
      stored.set(id, { ...conversation, messages: conversation.messages.map((message) => ({ ...message, parts: message.parts.map(update) })) });
    }
  };

  return {
    start: () => Promise.resolve(STARTS[state] ?? ADMIN),
    conversation: (conversationId) => Promise.resolve(stored.get(conversationId) ?? { conversationId, messages: [] }),
    actions: () => Promise.resolve(prototypeActions(state)),
    stop: () => Promise.resolve(),
    invite: () => Promise.resolve({ url: 'https://dev.my-family-pal.com/invite/exemplo-ana', name: 'Ana', type: 'join', expiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString() }),
    rate: (conversationId, messageId, { rating }) => {
      const conversation = stored.get(conversationId);
      const change = ({ rating: _before, ...message }: Message): Message => ({ ...message, ...(rating ? { rating } : {}) });
      if (conversation) stored.set(conversationId, { ...conversation, messages: conversation.messages.map((message) => (message.messageId === messageId ? change(message) : message)) });
      return Promise.resolve();
    },
    decide: (pendingActionId, decision) => {
      const cardState = decision === 'confirm' ? 'confirmed' : 'cancelled';
      const proposalState = decision === 'confirm' ? 'saved' : 'discarded';
      let isProposal = false;
      changeParts((part) => {
        if ((part.type !== 'confirmation' && part.type !== 'proposal') || part.pendingActionId !== pendingActionId || part.state !== 'pending') return part;
        if (part.type === 'confirmation') return { ...part, state: cardState };
        isProposal = true;
        return { ...part, state: proposalState };
      });
      return Promise.resolve(isProposal ? proposalState : cardState);
    },
    undo: (actionId) => {
      changeParts((part) => (part.type === 'result_card' && part.actionId === actionId ? { ...part, undo: { state: 'done' } } : part));
      return Promise.resolve('done');
    },
    mcpAccess: () => Promise.resolve(mcp),
    acceptMcpNotice: (acceptedVersion) => changeMcp((granted) => ({ ...granted, notice: { ...granted.notice, acceptedVersion, acceptedAt: new Date().toISOString() } })),
    withdrawMcpNotice: () => changeMcp((granted) => ({ ...granted, notice: { currentVersion: granted.notice.currentVersion }, clients: [], requests: [] })),
    allowMcpClient: (id) =>
      changeMcp((granted) => {
        const allowed = (granted.requests ?? []).filter(({ connectionId }) => connectionId === id);
        const clients = allowed.map(({ connectionId, name, requestedAt }) => ({ connectionId, name, connectedAt: requestedAt, lastUsedAt: requestedAt }));
        return { ...granted, clients: [...granted.clients, ...clients], requests: [] };
      }),
    refuseMcpClient: (id) => changeMcp((granted) => ({ ...granted, requests: (granted.requests ?? []).filter(({ connectionId }) => connectionId !== id) })),
    disconnectMcpClient: (connectionId) => changeMcp((granted) => ({ ...granted, clients: granted.clients.filter((client) => client.connectionId !== connectionId) })),
    conversations: () => Promise.resolve([...history]),
    deleteConversation: (conversationId) => {
      history = history.filter((item) => item.conversationId !== conversationId);
      return Promise.resolve();
    },
    deleteAllConversations: () => {
      history = [];
      return Promise.resolve();
    },
    async *send({ conversationId: asked, clientMessageId, text: request, photo }, options): AsyncGenerator<AnswerEvent> {
      const id = (next += 1);
      const conversationId = asked ?? `conv-local-${id}`;
      const messageId = `answer-${id}`;
      const question: Message = { messageId: clientMessageId, role: 'user', state: 'complete', parts: [...(photo ? [{ type: 'attachment', kind: 'image', state: 'discarded' } as const] : []), ...(request ? [text(request)] : [])] };
      let answer = '';
      const keep = (messageState: MessageState) => save(conversationId, question, { messageId, role: 'assistant', state: messageState, parts: [text(answer)] });
      history = [{ conversationId, title: history.find((item) => item.conversationId === conversationId)?.title ?? request.slice(0, 60), updatedAt: new Date().toISOString() }, ...history.filter((item) => item.conversationId !== conversationId)];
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
