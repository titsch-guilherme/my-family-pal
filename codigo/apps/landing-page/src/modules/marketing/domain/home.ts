// Home page content (RF-LND-INICIO-002..010), from the approved LandingInicio prototype.
// Only what is live or decided is shown as available; future modules are "coming next", without date or order
// (RN-LND-INICIO-003). No price (RN-LND-INICIO-009), no fictitious social proof (RN-LND-INICIO-008).

import type { Localized } from './locale.ts';

export type FactIcon = 'lock' | 'pulse' | 'user' | 'eye-off' | 'trash';
export type SoonIcon = 'calendar' | 'pill' | 'book' | 'wallet';

export interface HomeContent {
  readonly hero: { readonly title: string; readonly lead: string; readonly waitlistBadge: string; readonly artLabel: string; readonly notifyMe: string };
  readonly meal: { readonly time: string; readonly name: string; readonly kcal: string; readonly servings: readonly (readonly [initial: string, tone: number, label: string])[] };
  readonly steps: { readonly title: string; readonly items: readonly (readonly [title: string, body: string])[] };
  readonly modules: {
    readonly title: string;
    readonly lead: string;
    readonly food: ModuleCard & { readonly week: readonly (readonly [when: string, name: string, tag: string])[] };
    readonly health: ModuleCard & { readonly bars: readonly ProgressSample[] };
    readonly assistant: ModuleCard & { readonly chips: readonly string[]; readonly placeholder: string };
  };
  /** On the two headings of the assistant until it answers in production (RN-LND-INICIO-003, DIV-2882). */
  readonly assistantSoon: string;
  readonly assistant: {
    readonly title: string;
    readonly lead: string;
    readonly points: readonly string[];
    readonly caption: string;
    readonly user: string;
    readonly reply: string;
    readonly resultTitle: string;
    readonly resultMeta: string;
    readonly confirmHeader: string;
    readonly confirmTitle: string;
    readonly confirmDetails: readonly (readonly [label: string, value: string])[];
    readonly confirmActor: string;
    readonly confirmOk: string;
    readonly confirmNo: string;
  };
  readonly privacy: {
    readonly title: string;
    readonly lead: string;
    readonly minorMeta: string;
    readonly minorBadge: string;
    readonly minorNote: string;
    readonly policyLink: string;
    readonly facts: readonly { readonly icon: FactIcon; readonly title: string; readonly body: string; readonly deleteLink?: string }[];
  };
  readonly soon: { readonly title: string; readonly lead: string; readonly items: readonly { readonly icon: SoonIcon; readonly title: string; readonly body: string }[] };
  readonly faq: { readonly title: string; readonly side: string; readonly items: readonly FaqItem[] };
  readonly final: { readonly launchTitle: string; readonly launchLead: string; readonly waitlistTitle: string; readonly waitlistLead: string };
}

export interface FaqItem {
  readonly id: string;
  readonly q: string;
  readonly a: string;
  /** Answer once the apps are in the stores; `a` is the one of the waitlist mode (DIV-182). */
  readonly launchA?: string;
  readonly deleteLink?: string;
}

export interface ModuleCard {
  readonly title: string;
  readonly body: string;
  readonly points: readonly string[];
  readonly more: string;
}

export interface ProgressSample {
  readonly label: string;
  readonly percent: number;
  readonly left: string;
  readonly right: string;
}

export const HOME: Localized<HomeContent> = {
  'en-US': {
    hero: {
      title: 'The family routine, all in one place.',
      lead: 'Plan one weekly menu that works for everyone, keep track of each person’s workouts and goals, and ask the assistant to do what you’d do on screen. Made for families with kids.',
      waitlistBadge: 'Coming soon to Android and iPhone',
      artLabel: 'Example from the menu: chicken curry for Thursday dinner, with a serving size for each person in the family.',
      notifyMe: 'Notify me',
    },
    meal: { time: 'Thursday dinner', name: 'Chicken curry with brown rice', kcal: '620 kcal per serving', servings: [['G', 1, 'Guilherme 1.5'], ['M', 2, 'Marina 1'], ['L', 4, 'Lia 0.5']] },
    steps: {
      title: 'Get started in three steps',
      items: [
        ['Sign in with Google', 'No sign-up form and no new password. Create your family and give it a name.'],
        ['Invite with a link', 'Share the invite in the messaging app you already use. For kids, a name is enough: you manage their profile.'],
        ['Plan the week', 'Build the menu from your family’s recipes, or ask the assistant. Everyone sees their own serving.'],
      ],
    },
    modules: {
      title: 'One place for what the house needs',
      lead: 'We start with food and health, the things that change every day. Everything connects, and the assistant can do all of it.',
      food: {
        title: 'Meals',
        body: 'One weekly menu that aims to meet each person’s goals, using the recipes you already cook.',
        points: ['Family recipes and a food catalog', 'Macro goals for each person, kids included', 'Tonight’s dinner becomes tomorrow’s lunch'],
        more: 'More about meals',
        week: [['Monday dinner', 'Chicken curry with rice', ''], ['Tuesday lunch', 'Leftover chicken curry', 'Leftovers'], ['Tuesday dinner', 'Vegetable soup', '']],
      },
      health: {
        title: 'Health and fitness',
        body: 'Workouts, goals, and weight and measurement logs for each adult, tied to the family routine.',
        points: ['Workouts planned by you or another adult', 'Goals with a target and progress', 'Quick logging, including by chat'],
        more: 'More about health and fitness',
        bars: [
          { label: 'Marina’s goal', percent: 62, left: '62% done', right: '2.4 lb to go' },
          { label: 'Workouts this week', percent: 75, left: '3 of 4', right: 'Workout A next' },
        ],
      },
      assistant: {
        title: 'Assistant',
        body: 'Ask in plain words for what you’d do on screen: plan the menu, log a workout, add someone to the family.',
        points: ['Works across the whole app', 'Knows your family’s recipes, goals and workouts', 'Speaks English and Portuguese'],
        more: 'More about the assistant',
        chips: ['Make the shopping list', 'Log today’s workout'],
        placeholder: 'Ask the assistant…',
      },
    },
    assistantSoon: 'Coming soon',
    assistant: {
      title: 'An assistant that does things, not just answers.',
      lead: 'My Family Pal is built to be used by chat. Anything you can do on screen, you can ask the assistant to do.',
      points: ['It acts with your permissions, never more.', 'It asks you to confirm before it deletes or replaces something, or changes someone’s access.', 'It shows what it did and where, so you can check.'],
      caption: 'Example conversation',
      user: 'Plan this week’s menu. I want dinners that work as lunch the next day, and nothing fried for Lia.',
      reply: 'Done. I planned 7 dinners from 12 of your family’s recipes, and each one’s leftovers become the next day’s lunch. It meets Guilherme’s and Marina’s goals, with nothing fried for Lia.',
      resultTitle: 'Menu for December 14 to 20',
      resultMeta: 'Draft, 14 meals',
      confirmHeader: 'Confirmation needed',
      confirmTitle: 'Save this week’s menu',
      confirmDetails: [['Where', 'Menu for December 14 to 20'], ['Replaces', 'The current draft']],
      confirmActor: 'On behalf of: Guilherme (you)',
      confirmOk: 'Save menu',
      confirmNo: 'Not now',
    },
    privacy: {
      title: 'Family data stays in the family',
      lead: 'Health data and kids need care. We say plainly who sees what.',
      minorMeta: 'Dependent, no Google account',
      minorBadge: 'Dependent',
      minorNote: 'Only you and the administrators can see Lia’s data.',
      policyLink: 'How we handle kids’ data',
      facts: [
        { icon: 'lock', title: 'No public profiles', body: 'My Family Pal is not a social network. Nothing your family records is visible outside the family.' },
        { icon: 'pulse', title: 'Extra care with health data', body: 'Goals, weight, measurements and workouts are sensitive data: only your family sees them. Kids’ data stays with the administrators.' },
        { icon: 'user', title: 'Kids without accounts', body: 'A dependent’s profile is managed by the family’s administrators. A Google account for them is optional.' },
        { icon: 'eye-off', title: 'Analytics only if you agree', body: 'The site only uses Google Analytics if you accept. Change your choice anytime.' },
        { icon: 'trash', title: 'Your account, your call', body: 'Delete your account in the app or in your browser, and your data in the family goes with it.', deleteLink: 'How to delete your account' },
      ],
    },
    soon: {
      title: 'What comes next',
      lead: 'A home runs on more than meals and workouts. The next modules use the same family, the same roles and the same assistant. The order is still being decided.',
      items: [
        { icon: 'calendar', title: 'Calendar, tasks and reminders', body: 'The family’s plans and chores, shared among everyone. Already in the browser; the apps come later.' },
        { icon: 'pill', title: 'Medication', body: 'Schedules and reminders for medicine, including the kids’. The app doesn’t prescribe.' },
        { icon: 'book', title: 'Study plans', body: 'Subjects, goals and study sessions for each person.' },
        { icon: 'wallet', title: 'Finances', body: 'The household budget: what you plan to spend and what you spent.' },
      ],
    },
    faq: {
      title: 'Questions',
      side: 'Didn’t find your question? Write to',
      items: [
        { id: 'faq-sign-in', q: 'How do I sign in?', a: 'With your Google account: no form and no new password. Sign in and create your family, or open the invite link you received.' },
        { id: 'faq-invite', q: 'How do I invite my family?', a: 'An administrator creates the invite and shares the link in any messaging app. It works once and expires after 7 days.' },
        { id: 'faq-kids', q: 'Do kids need an account?', a: 'No. You add a child with just a name, and the family’s administrators manage their profile.' },
        {
          id: 'faq-where',
          q: 'Where does it work?',
          a: 'In the browser, on a computer or a phone, at my-family-pal.com/app. The Android and iPhone apps are coming soon.',
          launchA: 'On Android, on iPhone and in the browser, at my-family-pal.com/app.',
        },
        { id: 'faq-health-data', q: 'Who in my family sees my health data?', a: 'Adults in the family can see and edit each other’s information, like goals, workouts and measurements. Kids’ data stays with the administrators.' },
        { id: 'faq-assistant', q: 'Can the assistant change something without asking?', a: 'No. It only acts when you ask, with your permissions. Before it deletes or replaces something, or changes someone’s access, it asks you to tap Confirm.' },
        { id: 'faq-languages', q: 'Is it available in Portuguese?', a: 'Yes, in US English and Brazilian Portuguese. Units can be imperial or metric, whichever you prefer.' },
        { id: 'faq-delete-account', q: 'How do I delete my account?', a: 'In the app, go to Profile, then Delete account. Step-by-step instructions, including without the app, are on our account deletion page.', deleteLink: 'How to delete your account' },
      ],
    },
    final: {
      launchTitle: 'Start with next week.',
      launchLead: 'Create your family, invite the people you live with, and have the menu ready before Sunday.',
      waitlistTitle: 'Hear from us at launch.',
      waitlistLead: 'We’re finishing the apps. Leave your email and we’ll let you know when My Family Pal is in the stores.',
    },
  },
  'pt-BR': {
    hero: {
      title: 'A rotina da família, num só lugar.',
      lead: 'Planeje um cardápio da semana que sirva para todos, acompanhe os treinos e objetivos de cada um e peça ao assistente o que você faria nas telas. Feito para famílias com crianças.',
      waitlistBadge: 'Em breve para Android e iPhone',
      artLabel: 'Exemplo do cardápio: frango ao curry no jantar de quinta, com a porção de cada pessoa da família.',
      notifyMe: 'Quero ser avisado',
    },
    meal: { time: 'Jantar de quinta', name: 'Frango ao curry com arroz integral', kcal: '620 kcal por porção', servings: [['G', 1, 'Guilherme 1,5'], ['M', 2, 'Marina 1'], ['L', 4, 'Lia 0,5']] },
    steps: {
      title: 'Comece em três passos',
      items: [
        ['Entre com o Google', 'Sem formulário de cadastro e sem senha nova. Você cria a família e dá um nome a ela.'],
        ['Convide pelo link', 'Compartilhe o convite pelo app de mensagens que vocês já usam. Para as crianças, basta o nome: o perfil fica com você.'],
        ['Planeje a semana', 'Monte o cardápio com as receitas da família, ou peça ao assistente. Cada pessoa vê a própria porção.'],
      ],
    },
    modules: {
      title: 'Um lugar para o que a casa precisa',
      lead: 'Começamos pela comida e pela saúde, que mudam todo dia. Tudo se conecta, e o assistente faz tudo isso por conversa.',
      food: {
        title: 'Alimentação',
        body: 'Um cardápio semanal único que busca atender a meta de cada pessoa, com as receitas que vocês já fazem.',
        points: ['Receitas da família e catálogo de alimentos', 'Metas de macros por pessoa, inclusive das crianças', 'A janta de hoje vira o almoço de amanhã'],
        more: 'Saiba mais sobre Alimentação',
        week: [['Segunda, jantar', 'Frango ao curry com arroz', ''], ['Terça, almoço', 'Sobra do frango ao curry', 'Sobra'], ['Terça, jantar', 'Sopa de legumes', '']],
      },
      health: {
        title: 'Saúde e exercícios',
        body: 'Treinos, objetivos e registros de peso e medidas de cada adulto, ligados à rotina da casa.',
        points: ['Treinos montados por você ou por outro adulto', 'Objetivos com valor-alvo e progresso', 'Registro rápido, inclusive por conversa'],
        more: 'Saiba mais sobre Saúde e exercícios',
        bars: [
          { label: 'Objetivo de Marina', percent: 62, left: '62% concluído', right: 'faltam 1,1 kg' },
          { label: 'Treinos da semana', percent: 75, left: '3 de 4', right: 'próximo: Treino A' },
        ],
      },
      assistant: {
        title: 'Assistente',
        body: 'Peça com suas palavras o que você faria nas telas: montar o cardápio, registrar um treino, adicionar alguém à família.',
        points: ['Funciona no app inteiro', 'Conhece receitas, metas e treinos da família', 'Fala português e inglês'],
        more: 'Saiba mais sobre o Assistente',
        chips: ['Gerar lista de compras', 'Registrar o treino de hoje'],
        placeholder: 'Peça algo ao assistente…',
      },
    },
    assistantSoon: 'Em breve',
    assistant: {
      title: 'Um assistente que faz, não só responde.',
      lead: 'O My Family Pal foi pensado para ser usado por conversa. Tudo o que dá para fazer nas telas, dá para pedir ao assistente.',
      points: ['Age com as suas permissões, nunca mais do que isso.', 'Pede sua confirmação antes de apagar, substituir ou mudar o acesso de alguém.', 'Mostra o que fez e onde, para você conferir.'],
      caption: 'Exemplo de conversa',
      user: 'Monte o cardápio da semana. Quero janta que sirva de almoço no dia seguinte, e nada frito para a Lia.',
      reply: 'Pronto. Montei 7 jantares com 12 receitas da família, e a sobra de cada um vira o almoço do dia seguinte. Atende as metas do Guilherme e da Marina, sem fritura para a Lia.',
      resultTitle: 'Cardápio de 14 a 20 de dezembro',
      resultMeta: 'Rascunho, 14 refeições',
      confirmHeader: 'Confirmação necessária',
      confirmTitle: 'Salvar o cardápio da semana',
      confirmDetails: [['Onde', 'Cardápio de 14 a 20 de dezembro'], ['Substitui', 'O rascunho atual']],
      confirmActor: 'Em nome de: Guilherme (você)',
      confirmOk: 'Salvar cardápio',
      confirmNo: 'Agora não',
    },
    privacy: {
      title: 'Os dados da família ficam na família',
      lead: 'Saúde e crianças pedem cuidado. Dizemos com clareza quem vê o quê.',
      minorMeta: 'Dependente, sem conta Google',
      minorBadge: 'Dependente',
      minorNote: 'Só você e os administradores veem os dados da Lia.',
      policyLink: 'Como tratamos os dados das crianças',
      facts: [
        { icon: 'lock', title: 'Sem perfil público', body: 'O My Family Pal não é rede social. Nada do que a família registra aparece para quem está fora dela.' },
        { icon: 'pulse', title: 'Cuidado extra com a saúde', body: 'Metas, peso, medidas e treinos são dados sensíveis: só a família vê. Os das crianças ficam com os administradores.' },
        { icon: 'user', title: 'Crianças sem conta', body: 'O perfil de um dependente é cuidado pelos administradores da família. Conta Google para ele é opcional.' },
        { icon: 'eye-off', title: 'Análise só se você aceitar', body: 'O site só usa o Google Analytics com o seu consentimento. Você muda a escolha quando quiser.' },
        { icon: 'trash', title: 'Sua conta, sua decisão', body: 'Você exclui a conta pelo app ou pelo navegador, e os seus dados na família vão junto.', deleteLink: 'Como excluir a conta' },
      ],
    },
    soon: {
      title: 'O que vem depois',
      lead: 'A casa tem mais do que comida e treino. Os próximos módulos usam a mesma família, os mesmos papéis e o mesmo assistente. A ordem ainda está em definição.',
      items: [
        { icon: 'calendar', title: 'Calendário, tarefas e lembretes', body: 'Os compromissos e as tarefas domésticas da casa, divididos entre todos. Já dá para usar no navegador; nos apps, chega depois.' },
        { icon: 'pill', title: 'Medicação', body: 'Horários e lembretes de remédios, inclusive das crianças. O app não prescreve.' },
        { icon: 'book', title: 'Plano de estudo', body: 'Matérias, metas e sessões de estudo de cada um.' },
        { icon: 'wallet', title: 'Finanças', body: 'O orçamento da casa: quanto se planeja e quanto se gastou.' },
      ],
    },
    faq: {
      title: 'Perguntas frequentes',
      side: 'Não achou sua dúvida? Escreva para',
      items: [
        { id: 'faq-sign-in', q: 'Como eu entro?', a: 'Com a sua conta Google, sem formulário e sem senha nova. Entre e crie a família, ou abra o link do convite que você recebeu.' },
        { id: 'faq-invite', q: 'Como convido a família?', a: 'Um administrador cria o convite e compartilha o link pelo app de mensagens que preferir. O link vale uma vez e expira em 7 dias.' },
        { id: 'faq-kids', q: 'Crianças precisam de conta?', a: 'Não. Você adiciona a criança só com o nome, e os administradores da família cuidam do perfil dela.' },
        {
          id: 'faq-where',
          q: 'Onde funciona?',
          a: 'No navegador, no computador ou no celular, em my-family-pal.com/app. Os apps para Android e iPhone chegam em breve.',
          launchA: 'No Android, no iPhone e no navegador, em my-family-pal.com/app.',
        },
        { id: 'faq-health-data', q: 'Quem da família vê os meus dados de saúde?', a: 'Os adultos da família veem e editam as informações uns dos outros, como metas, treinos e medidas. Os dados das crianças ficam com os administradores.' },
        { id: 'faq-assistant', q: 'O assistente pode mudar algo sem eu pedir?', a: 'Não. Ele só age quando você pede, com as suas permissões. Antes de apagar, substituir ou mudar o acesso de alguém, pede um toque em Confirmar.' },
        { id: 'faq-languages', q: 'Está em inglês também?', a: 'Sim, em português do Brasil e em inglês dos EUA. As unidades podem ser métricas ou imperiais, como você preferir.' },
        { id: 'faq-delete-account', q: 'Como excluo minha conta?', a: 'No app, em Perfil, Excluir conta. O passo a passo, inclusive sem o app, está na página de exclusão de conta.', deleteLink: 'Como excluir a conta' },
      ],
    },
    final: {
      launchTitle: 'Comece pela semana que vem.',
      launchLead: 'Crie a família, convide quem mora com você e deixe o cardápio pronto antes de domingo.',
      waitlistTitle: 'Saiba quando lançarmos.',
      waitlistLead: 'Estamos terminando os apps. Deixe seu e-mail e avisamos quando o My Family Pal chegar às lojas.',
    },
  },
};
