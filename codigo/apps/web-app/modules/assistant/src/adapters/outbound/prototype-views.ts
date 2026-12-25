// The cards of data of the approved prototype, for the assistant of the local build (`?state=`).
import type { ViewCardPart, ViewStat } from '../../domain/conversation.ts';

const view = (part: Omit<ViewCardPart, 'type'>): ViewCardPart => ({ type: 'view_card', ...part });

const stat = (tone: NonNullable<ViewStat['tone']>, value: string, goal: string, ratio: number): ViewStat => ({ labelKey: `assistant.view.stat.${tone}`, value, goal, ratio, tone });
const meal = (title: string, detail: string, trailing: string) => ({ title, detail, trailing, state: 'done' }) as const;
const notLogged = (title: string) => ({ title, state: 'pending' }) as const;
const TODAY = { kind: 'day_summary', title: 'Hoje', subtitle: 'terça, 8 de dezembro' } as const;

export const day = (): ViewCardPart =>
  view({
    ...TODAY,
    stats: [stat('energy', '1.420 kcal', '2.100 kcal', 0.68), stat('carbs', '150 g', '230 g', 0.65), stat('protein', '86 g', '140 g', 0.61), stat('fat', '48 g', '70 g', 0.69)],
    rows: [
      meal('Café da manhã', 'Pão integral, ovo mexido, café com leite', '420 kcal'),
      meal('Almoço', 'Arroz, feijão, filé de frango, salada', '640 kcal'),
      meal('Lanche da tarde', 'Iogurte natural, banana, aveia', '360 kcal'),
      notLogged('Jantar'),
    ],
    link: { destination: 'nutrition.diary' },
  });

export const emptyDay = (): ViewCardPart => view({ ...TODAY, emptyKey: 'assistant.view.empty.day', link: { destination: 'nutrition.diary' } });

export const dayOfLia = (): ViewCardPart =>
  view({
    ...TODAY,
    target: { memberId: 'lia', displayName: 'Lia' },
    stats: [stat('energy', '980 kcal', '1.600 kcal', 0.61), stat('carbs', '128 g', '210 g', 0.61), stat('protein', '38 g', '60 g', 0.63), stat('fat', '30 g', '52 g', 0.58)],
    rows: [meal('Café da manhã', 'Leite, pão com queijo, mamão', '380 kcal'), meal('Almoço', 'Arroz, feijão, carne moída, cenoura', '600 kcal'), notLogged('Lanche da tarde'), notLogged('Jantar')],
    link: { destination: 'nutrition.diary', entityId: 'lia' },
  });

export const week = (): ViewCardPart =>
  view({
    kind: 'week_menu',
    title: '14 a 20 de dezembro',
    subtitle: 'Almoço e jantar · 4 pessoas',
    rows: [
      { title: 'Seg 14', detail: 'Frango grelhado com arroz e brócolis · Sopa de legumes' },
      { title: 'Ter 15', detail: 'Macarrão à bolonhesa · Omelete com salada' },
      { title: 'Qua 16', detail: 'Carne de panela com purê · Creme de abóbora' },
      { title: 'Qui 17', detail: 'Strogonoff de frango · Sanduíche natural' },
      { title: 'Sex 18', detail: 'Feijoada leve com couve · Pizza caseira' },
      { title: 'Sáb 19', detail: 'Churrasco de frango com vinagrete · Caldo verde' },
      { title: 'Dom 20', detail: 'Lasanha de berinjela · Sobras do almoço' },
    ],
    link: { destination: 'nutrition.menu' },
  });

export const weight = (): ViewCardPart =>
  view({
    kind: 'measure_trend',
    title: 'Peso',
    subtitle: 'Últimos 30 dias',
    stats: [
      { labelKey: 'assistant.view.stat.latest', value: '82,4 kg' },
      { labelKey: 'assistant.view.stat.change', value: '−1,6 kg' },
    ],
    series: [
      { date: '2026-11-09', value: 84 },
      { date: '2026-11-13', value: 83.8 },
      { date: '2026-11-17', value: 83.9 },
      { date: '2026-11-21', value: 83.4 },
      { date: '2026-11-25', value: 83.1 },
      { date: '2026-11-29', value: 82.9 },
      { date: '2026-12-03', value: 82.7 },
      { date: '2026-12-08', value: 82.4 },
    ],
    link: { destination: 'health.progress', entityId: 'guilherme' },
  });

export const guide = (): ViewCardPart =>
  view({
    kind: 'exercise_guide',
    title: 'Puxada na polia',
    subtitle: 'Costas',
    tags: ['Dorsal', 'Bíceps', 'Polia alta'],
    steps: [
      'Sente com as coxas presas no apoio e segure a barra com as mãos afastadas.',
      'Puxe a barra até a altura do queixo, levando os cotovelos para baixo.',
      'Volte devagar até esticar os braços, sem soltar o peso.',
    ],
    link: { destination: 'health.exercise', entityId: 'puxada-na-polia' },
  });

export const finishedWorkout = (syncState: NonNullable<ViewCardPart['syncState']>): ViewCardPart =>
  view({
    kind: 'workout_summary',
    title: 'Puxar 1',
    subtitle: 'Hoje · 7 exercícios',
    syncState,
    stats: [
      { labelKey: 'assistant.view.stat.duration', value: '58 min' },
      { labelKey: 'assistant.view.stat.volume', value: '6.240 kg' },
      { labelKey: 'assistant.view.stat.sets', value: '24' },
      { labelKey: 'assistant.view.stat.records', value: '1', tone: 'record' },
    ],
    rows: [{ title: 'Puxada na polia', detail: 'Maior carga: 32 kg × 8', state: 'record' }],
    link: { destination: 'health.workoutSummary', entityId: 'ses-puxar-1' },
  });

export const workoutOfToday = (): ViewCardPart =>
  view({
    kind: 'todays_workout',
    title: 'Puxar 1',
    subtitle: 'Plano Força 4 dias · dia B',
    stats: [
      { labelKey: 'assistant.view.stat.exercises', value: '7' },
      { labelKey: 'assistant.view.stat.estimated', value: '55 min' },
    ],
    rows: [
      { title: 'Barra fixa', detail: '4 × 8' },
      { title: 'Remada curvada com barra', detail: '4 × 10 · 40 kg' },
      { title: 'Remada unilateral com halter', detail: '3 × 12 · 14 kg' },
      { title: 'Pullover com halter', detail: '3 × 12 · 12 kg' },
      { title: 'Puxada na polia', detail: '4 × 10 · 30 kg' },
      { title: 'Rosca direta', detail: '3 × 12 · 20 kg' },
      { title: 'Tríceps corda', detail: '3 × 12 · 18 kg' },
    ],
    link: { destination: 'health.workout', entityId: 'puxar-1' },
    action: { kind: 'start_workout', labelKey: 'assistant.view.startWorkout', entityId: 'puxar-1', state: 'available' },
  });
