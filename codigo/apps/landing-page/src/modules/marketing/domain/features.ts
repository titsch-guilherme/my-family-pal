// Features page (RF-LND-RECURSOS-001..006), from the approved LandingRecursos prototype. Anchors are stable and the
// same in both languages (RN-LND-RECURSOS-002). Meals and health say the app organizes and tracks, it does not
// prescribe (RN-LND-RECURSOS-004); the assistant section states its three limits (RN-LND-RECURSOS-005).

import type { Localized } from './locale.ts';
import type { ProgressSample } from './home.ts';

export type Item = readonly [term: string, description: string];

export interface FeaturesContent {
  readonly title: string;
  readonly lead: string;
  readonly tocLabel: string;
  readonly toc: Readonly<Record<'nutrition' | 'health-and-fitness' | 'assistant' | 'family', string>>;
  readonly food: {
    readonly title: string;
    readonly lead: string;
    readonly items: readonly Item[];
    readonly sample: { readonly time: string; readonly name: string; readonly kcal: string; readonly legend: readonly string[]; readonly servings: readonly (readonly [string, number, string])[] };
  };
  readonly health: { readonly title: string; readonly lead: string; readonly items: readonly Item[]; readonly sample: readonly ProgressSample[] };
  readonly assistant: { readonly title: string; readonly lead: string; readonly items: readonly Item[]; readonly examplesTitle: string; readonly examples: readonly (readonly [ask: string, result: string])[] };
  /** On the assistant's heading until it answers in production (RN-LND-INICIO-003, DIV-2882). */
  readonly assistantSoon: string;
  readonly family: {
    readonly title: string;
    readonly lead: string;
    readonly items: readonly Item[];
    readonly members: readonly (readonly [initial: string, tone: number, name: string, meta: string, badge: 'success' | 'warning' | 'info', status: string])[];
  };
  readonly platforms: { readonly title: string; readonly items: readonly Item[] };
}

export const FEATURES: Localized<FeaturesContent> = {
  'en-US': {
    title: 'Everything your family uses, in one place.',
    lead: 'Here’s what My Family Pal does today, module by module. Everything you do on screen, you can also ask the assistant to do.',
    tocLabel: 'On this page',
    toc: { nutrition: 'Meals', 'health-and-fitness': 'Health and fitness', assistant: 'Assistant', family: 'Family and invites' },
    food: {
      title: 'Meals',
      lead: 'One weekly menu for the whole family that aims to meet each person’s macro goals, made from the recipes you already cook.',
      items: [
        ['Weekly family menu', 'Breakfast, lunch, dinner and snacks for the week, with each person’s serving size.'],
        ['Family recipes', 'Save the recipes you cook. The menu uses them first.'],
        ['Food catalog', 'Search foods or scan a barcode. The base catalog starts with US foods.'],
        ['Macro goals per person', 'Protein, carbs and fat goals for each person, set by an adult for the kids.'],
        ['Organizes, doesn’t prescribe', 'My Family Pal helps you plan and track. It doesn’t prescribe diets or replace a nutrition professional.'],
      ],
      sample: { time: 'Thursday dinner', name: 'Chicken curry with brown rice', kcal: '620 kcal per serving', legend: ['Protein 34%', 'Carbs 38%', 'Fat 28%'], servings: [['G', 1, 'Guilherme 1.5'], ['M', 2, 'Marina 1'], ['L', 4, 'Lia 0.5']] },
    },
    health: {
      title: 'Health and fitness',
      lead: 'A place for each adult’s workouts and goals, tied to the family routine.',
      items: [
        ['Workouts', 'Build workouts for yourself or for another adult in the family.'],
        ['Goals', 'Set a target, like a weight or a measurement, and a date if you want one.'],
        ['Progress', 'Log weight and measurements in seconds, on screen or by chat. No guilt, no pressure.'],
        ['Tracks, doesn’t diagnose', 'The app doesn’t diagnose, prescribe medication or replace health professionals.'],
      ],
      sample: [
        { label: 'Marina’s goal', percent: 62, left: '62% done', right: '2.4 lb to go' },
        { label: 'Workouts this week', percent: 75, left: '3 of 4', right: 'Workout A next' },
      ],
    },
    assistantSoon: 'Coming soon',
    assistant: {
      title: 'Assistant',
      lead: 'Ask in your own words. The assistant knows your family’s data and can do what you’d do on screen.',
      items: [
        ['Same permissions as you', 'It can only do what you’re allowed to do in the family. Never more.'],
        ['Confirms what matters', 'Deleting or replacing something, or changing someone’s access, needs a tap on Confirm.'],
        ['Shows its work', 'Every answer says what changed and where, so you can open it and check.'],
        ['Never messages anyone for you', 'It doesn’t send emails or messages on any channel by itself.'],
      ],
      examplesTitle: 'What you can ask',
      examples: [
        ['Add milk and eggs to the shopping list', 'Done. Milk and eggs are on the family’s list.'],
        ['Log Workout A for me today', 'Workout A is logged for today. Open it to check.'],
        ['Use last week’s menu again this week', 'This replaces the current menu. Tap Confirm to replace it.'],
        ['Invite Pedro to the family', 'The link is ready and lasts 7 days. Tap Share and send it however you like.'],
      ],
    },
    family: {
      title: 'Family and invites',
      lead: 'Bring everyone in with a link. Kids don’t need an account.',
      items: [
        ['Sign in with Google', 'Each adult signs in with their own Google account: no form and no new password.'],
        ['Invite with a link', 'Share it in any messaging app. It works once and expires after 7 days.'],
        ['Kids without accounts', 'Add a child with just a name. Administrators manage their profile; linking a Google account later is optional.'],
        ['Roles', 'Administrators invite and manage members. Adults see and edit each other’s information.'],
      ],
      members: [
        ['G', 1, 'Guilherme (you)', 'Administrator', 'success', 'Active'],
        ['M', 2, 'Marina', 'Member', 'success', 'Active'],
        ['P', 3, 'Pedro', 'Invite shared', 'warning', 'Pending'],
        ['L', 4, 'Lia', 'Managed by you', 'info', 'Dependent'],
      ],
    },
    platforms: {
      title: 'On every screen you use',
      items: [
        ['Android and iPhone', 'Native apps, with the same features on both.'],
        ['In your browser', 'Everything at my-family-pal.com/app, on any computer.'],
        ['English and Portuguese', 'Imperial or metric units, light or dark theme.'],
      ],
    },
  },
  'pt-BR': {
    title: 'Tudo o que a família usa, num lugar só.',
    lead: 'O que o My Family Pal faz hoje, módulo por módulo. Tudo o que você faz nas telas, também pode pedir ao assistente.',
    tocLabel: 'Nesta página',
    toc: { nutrition: 'Alimentação', 'health-and-fitness': 'Saúde e exercícios', assistant: 'Assistente', family: 'Família e convites' },
    food: {
      title: 'Alimentação',
      lead: 'Um cardápio semanal único para a família, que busca atender as metas de macros de cada pessoa com as receitas que vocês já fazem.',
      items: [
        ['Cardápio semanal da família', 'Café, almoço, jantar e lanches da semana, com a porção de cada pessoa.'],
        ['Receitas da família', 'Guarde as receitas que vocês fazem. O cardápio usa essas primeiro.'],
        ['Catálogo de alimentos', 'Busque alimentos ou leia o código de barras. O catálogo base começa com alimentos dos EUA.'],
        ['Metas de macros por pessoa', 'Proteína, carboidrato e gordura de cada um; as das crianças são definidas por um adulto.'],
        ['Organiza, não prescreve', 'O My Family Pal ajuda a planejar e acompanhar. Não prescreve dieta nem substitui um profissional de nutrição.'],
      ],
      sample: { time: 'Jantar de quinta', name: 'Frango ao curry com arroz integral', kcal: '620 kcal por porção', legend: ['Proteína 34%', 'Carboidrato 38%', 'Gordura 28%'], servings: [['G', 1, 'Guilherme 1,5'], ['M', 2, 'Marina 1'], ['L', 4, 'Lia 0,5']] },
    },
    health: {
      title: 'Saúde e exercícios',
      lead: 'Um lugar para os treinos e objetivos de cada adulto, ligado à rotina da casa.',
      items: [
        ['Treinos', 'Monte treinos para você ou para outro adulto da família.'],
        ['Objetivos', 'Defina um alvo, como um peso ou uma medida, e uma data se quiser.'],
        ['Progresso', 'Registre peso e medidas em segundos, na tela ou por conversa. Sem culpa e sem pressão.'],
        ['Acompanha, não diagnostica', 'O app não diagnostica, não prescreve remédio e não substitui profissionais de saúde.'],
      ],
      sample: [
        { label: 'Objetivo de Marina', percent: 62, left: '62% concluído', right: 'faltam 1,1 kg' },
        { label: 'Treinos da semana', percent: 75, left: '3 de 4', right: 'próximo: Treino A' },
      ],
    },
    assistantSoon: 'Em breve',
    assistant: {
      title: 'Assistente',
      lead: 'Peça com suas palavras. O assistente conhece os dados da família e faz o que você faria nas telas.',
      items: [
        ['As mesmas permissões que você', 'Ele só faz o que você pode fazer na família. Nunca mais do que isso.'],
        ['Confirma o que é sensível', 'Apagar, substituir ou mudar o acesso de alguém pede um toque em Confirmar.'],
        ['Mostra o que fez', 'Cada resposta diz o que mudou e onde, para você abrir e conferir.'],
        ['Não manda mensagens por você', 'Ele não envia e-mails nem mensagens por canal nenhum por conta própria.'],
      ],
      examplesTitle: 'O que dá para pedir',
      examples: [
        ['Coloque leite e ovos na lista de compras', 'Pronto. Leite e ovos estão na lista da família.'],
        ['Registre o Treino A de hoje para mim', 'O Treino A de hoje está registrado. Abra para conferir.'],
        ['Repita nesta semana o cardápio da semana passada', 'Isso substitui o cardápio atual. Toque em Confirmar para trocar.'],
        ['Convide o Pedro para a família', 'O link está pronto e vale por 7 dias. Toque em Compartilhar e envie por onde preferir.'],
      ],
    },
    family: {
      title: 'Família e convites',
      lead: 'Traga todo mundo com um link. Crianças não precisam de conta.',
      items: [
        ['Entrada com Google', 'Cada adulto entra com a própria conta Google, sem formulário e sem senha nova.'],
        ['Convite por link', 'Compartilhe por qualquer app de mensagens. Vale uma vez e expira em 7 dias.'],
        ['Crianças sem conta', 'Adicione uma criança só com o nome. Os administradores cuidam do perfil; vincular uma conta Google depois é opcional.'],
        ['Papéis', 'Administradores convidam e gerenciam membros. Os adultos veem e editam as informações uns dos outros.'],
      ],
      members: [
        ['G', 1, 'Guilherme (você)', 'Administrador', 'success', 'Ativo'],
        ['M', 2, 'Marina', 'Membro', 'success', 'Ativo'],
        ['P', 3, 'Pedro', 'Convite compartilhado', 'warning', 'Pendente'],
        ['L', 4, 'Lia', 'Gerenciada por você', 'info', 'Dependente'],
      ],
    },
    platforms: {
      title: 'Em todas as telas que você usa',
      items: [
        ['Android e iPhone', 'Apps nativos, com os mesmos recursos nos dois.'],
        ['No navegador', 'Tudo em my-family-pal.com/app, em qualquer computador.'],
        ['Português e inglês', 'Unidades métricas ou imperiais, tema claro ou escuro.'],
      ],
    },
  },
};
