// The proposals of the approved prototype, for the assistant of the local build (`?state=`).
import type { ProposalItem, ProposalPart } from '../../domain/conversation.ts';

const inHalfAnHour = () => new Date(Date.now() + 30 * 60_000).toISOString();
const proposal = (part: Omit<ProposalPart, 'type' | 'saveEnabled' | 'state'>, more: Partial<ProposalPart>): ProposalPart => {
  const state = more.state ?? 'pending';
  return { type: 'proposal', saveEnabled: true, ...part, ...more, state, ...(state === 'pending' ? { expiresAt: inHalfAnHour() } : {}) };
};

const workout = (title: string, minutes: number, ...lines: readonly string[]): ProposalItem => ({ title, detail: `${lines.length} exercícios · ${minutes} min`, lines });
const CHEST_REST = ['Supino inclinado com halteres · 3 × 10 a 12 · 75 s', 'Crucifixo com halteres · 3 × 12 · 60 s', 'Tríceps na polia · 3 × 12 · 60 s'];
const A = workout('A · Peito e tríceps', 45, 'Supino reto com barra · 4 × 8 a 10 · 90 s', ...CHEST_REST);
const B = workout('B · Costas e bíceps', 45, 'Puxada na frente · 4 × 8 a 10 · 90 s', 'Remada curvada com barra · 3 × 10 · 75 s', 'Remada unilateral com halter · 3 × 12 · 60 s', 'Rosca direta com barra · 3 × 12 · 60 s');
const C = workout('C · Pernas', 50, 'Agachamento livre · 4 × 8 a 10 · 120 s', 'Leg press · 3 × 12 · 90 s', 'Cadeira extensora · 3 × 12 · 60 s', 'Panturrilha em pé · 4 × 15 · 45 s');
const D = workout('D · Ombros e core', 40, 'Desenvolvimento com halteres · 4 × 10 · 75 s', 'Elevação lateral · 3 × 12 · 60 s', 'Prancha · 3 × 40 s · 45 s', 'Abdominal infra · 3 × 15 · 45 s');

export const strengthPlan = (more: Partial<ProposalPart> = {}): ProposalPart =>
  proposal(
    {
      pendingActionId: 'pa-plano',
      kind: 'workout_plan',
      title: 'Força 4 dias',
      subtitle: 'Por estrutura · A B C D folga',
      items: [A, B],
      noticeKey: 'assistant.proposal.notice',
    },
    more,
  );
export const WHOLE_PLAN = [A, B, C, D];
export const adjustedPlan = (): ProposalPart =>
  strengthPlan({ pendingActionId: 'pa-plano-2', title: 'Força 3 dias', subtitle: 'Por estrutura · A B C folga', items: [workout('A · Peito e tríceps', 40, 'Flexão de braço · 4 × 10 a 12 · 75 s', ...CHEST_REST), B, C] });

const LIA = { memberId: 'lia', displayName: 'Lia' };
export const planOfLia = (): ProposalPart =>
  strengthPlan({
    pendingActionId: 'pa-plano-lia',
    title: 'Lia em casa',
    subtitle: 'Semanal · terça e quinta',
    target: LIA,
    noticeEmphasis: true,
    items: [
      workout('A · Corpo todo', 25, 'Agachamento sem carga · 3 × 12 · 60 s', 'Flexão com joelhos apoiados · 3 × 8 · 60 s', 'Prancha · 3 × 20 s · 45 s', 'Polichinelo · 3 × 30 s · 45 s'),
      workout('B · Corpo todo', 20, 'Afundo sem carga · 3 × 10 · 60 s', 'Remada com elástico · 3 × 12 · 60 s', 'Abdominal infra · 3 × 10 · 45 s'),
    ],
  });

const TODAY = 'Hoje, 8 de dezembro';
export const lunch = (more: Partial<ProposalPart> = {}): ProposalPart =>
  proposal(
    {
      pendingActionId: 'pa-almoco',
      kind: 'meal_log',
      title: 'Almoço',
      subtitle: TODAY,
      items: [
        { title: 'Arroz branco cozido', detail: '150 g · 195 kcal' },
        { title: 'Feijão carioca cozido', detail: '1 concha (140 g) · 106 kcal' },
        { title: 'Filé de frango grelhado', detail: '120 g · 191 kcal' },
      ],
      total: '492 kcal · 43 g de proteína',
    },
    more,
  );
/** From a photo, every amount is the usual one, to be checked (RN-IA-CONVERSA-019). */
export const lunchOfThePhoto = (): ProposalPart =>
  proposal({
    pendingActionId: 'pa-foto',
    kind: 'meal_log',
    title: 'Almoço · hoje',
    items: [
      { title: 'Arroz branco cozido', detail: '1 escumadeira (90 g) · 117 kcal', flag: 'default_measure' },
      { title: 'Feijão carioca cozido', detail: '1 concha (140 g) · 106 kcal', flag: 'default_measure' },
      { title: 'Filé de frango grelhado', detail: '1 filé (120 g) · 191 kcal', flag: 'default_measure' },
    ],
    total: '414 kcal · 36 g de proteína',
  }, {});
const PUMPKIN: readonly ProposalItem[] = [
  { title: 'Abóbora cabotiá', detail: '600 g' },
  { title: 'Cebola', detail: '1 unidade (110 g)' },
];
const SEASONING: readonly ProposalItem[] = [
  { title: 'Alho', detail: '2 dentes (6 g)' },
  { title: 'Azeite de oliva', detail: '1 colher de sopa (13 g)' },
];
const soup = (more: Partial<ProposalPart>): ProposalPart =>
  proposal({ pendingActionId: 'pa-receita', kind: 'recipe', title: 'Creme de abóbora', subtitle: '4 porções · 40 min · Almoço e jantar', items: PUMPKIN }, more);
/** Two ingredients have to be solved first (RN-IA-RECEITA-003). */
export const soupToSolve = (): ProposalPart =>
  soup({ saveEnabled: false, items: [...PUMPKIN, ...SEASONING, { title: 'Gengibre em pó', flag: 'not_found' }, { title: 'Sal', flag: 'no_quantity' }] });
export const replacedSoup = (): ProposalPart => soup({ state: 'superseded', saveEnabled: false });
export const soupReady = (more: Partial<ProposalPart> = {}): ProposalPart =>
  soup({ pendingActionId: 'pa-receita-2', items: [...PUMPKIN, ...SEASONING, { title: 'Gengibre', detail: '1 colher de chá (2 g)' }], total: '118 kcal por porção', ...more });
const snack = (more: Partial<ProposalPart>): ProposalPart => lunch({ pendingActionId: 'pa-lanche', title: 'Lanche da tarde', ...more });
export const snackToCheck = (): ProposalPart =>
  snack({
    items: [
      { title: 'Banana prata', detail: '1 unidade (86 g) · 79 kcal', flag: 'default_measure' },
      { title: 'Pão de queijo da padaria', flag: 'not_found' },
    ],
    total: '79 kcal · 1 g de proteína',
  });
export const snackOfLia = (): ProposalPart =>
  snack({
    target: LIA,
    items: [{ title: 'Sanduíche de queijo', detail: 'meia unidade (60 g) · 165 kcal', flag: 'restriction' }],
    total: '165 kcal · 8 g de proteína',
    noticeKey: 'assistant.proposal.restrictionNotice',
    noticeEmphasis: true,
  });
