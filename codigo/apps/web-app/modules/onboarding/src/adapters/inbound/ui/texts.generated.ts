// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de
// 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão: mude o catálogo e rode `gerar`.

export const PT_BR = {
  onboarding: {
    dialogLabel: 'Conheça o app',
    continue: 'Continuar',
    start: 'Começar',
    skip: 'Pular',
    back: 'Voltar',
    gotIt: 'Entendi',
    progress: (position: number, total: number) => `${position} de ${total}`,
    progressLabel: 'Progresso da apresentação',
    progressValue: (position: number, total: number) => `Página ${position} de ${total}`,
    newsIn: (module: string) => `Novidade em ${module}`,
    manyNewsIn: (module: string) => `Novidades em ${module}`,
    newsTitle: 'O que mudou por aqui',
    newBadge: 'Novo',
    welcome: {
      title: 'A casa inteira num lugar só',
      body: 'Conheça em um minuto o que o app faz pela sua família.',
    },
    family: {
      name: 'Família',
      title: 'Cada um tem o seu lugar',
      body: 'Adultos entram com a própria conta. As crianças têm um perfil cuidado pelos adultos.',
    },
    nutrition: {
      name: 'Alimentação',
      title: 'O jantar já está resolvido',
      body: 'Monte o cardápio da semana com as receitas da casa e registre o que cada um comeu.',
    },
    health: {
      name: 'Saúde',
      title: 'Treine sem perder a conta',
      body: 'Siga o treino série por série e veja seus objetivos avançarem.',
    },
    tasksCalendar: {
      name: 'Tarefas e calendário',
      title: 'A semana à vista de todos',
      body: 'Rotinas, tarefas da casa e compromissos ficam juntos, e ninguém precisa lembrar de tudo sozinho.',
    },
    assistant: {
      name: 'Assistente',
      title: 'É só pedir',
      body: 'Escreva o que precisa, do seu jeito. O assistente faz e confirma antes das mudanças importantes.',
    },
  },
};

export type Texts = typeof PT_BR;

export const EN_US: Texts = {
  onboarding: {
    dialogLabel: 'Get to know the app',
    continue: 'Continue',
    start: 'Get started',
    skip: 'Skip',
    back: 'Back',
    gotIt: 'Got it',
    progress: (position: number, total: number) => `${position} of ${total}`,
    progressLabel: 'Tour progress',
    progressValue: (position: number, total: number) => `Page ${position} of ${total}`,
    newsIn: (module: string) => `New in ${module}`,
    manyNewsIn: (module: string) => `New in ${module}`,
    newsTitle: 'What changed here',
    newBadge: 'New',
    welcome: {
      title: 'Your whole home in one place',
      body: 'Take a minute to see what the app does for your family.',
    },
    family: {
      name: 'Family',
      title: 'Everyone has a place',
      body: 'Adults sign in with their own account. Kids have a profile that the adults look after.',
    },
    nutrition: {
      name: 'Food',
      title: 'Dinner is already sorted',
      body: "Plan the week's menu with your own recipes and log what each person ate.",
    },
    health: {
      name: 'Health',
      title: 'Train without losing count',
      body: 'Follow your workout set by set and watch your goals move forward.',
    },
    tasksCalendar: {
      name: 'Tasks and calendar',
      title: 'The week, where everyone can see it',
      body: 'Routines, chores and events live together, so nobody has to remember it all alone.',
    },
    assistant: {
      name: 'Assistant',
      title: 'Just ask',
      body: 'Say what you need in your own words. The assistant does it, and checks with you before important changes.',
    },
  },
};
