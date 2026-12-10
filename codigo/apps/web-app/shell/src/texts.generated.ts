// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de
// 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão: mude o catálogo e rode `gerar`.

export const PT_BR = {
  common: {
    retry: 'Tentar de novo',
  },
  nav: {
    home: 'Início',
    menu: 'Cardápio',
    workouts: 'Treinos',
    assistant: 'Assistente',
    family: 'Família',
    account: 'Conta',
    foods: 'Alimentos',
    recipes: 'Receitas',
    goals: 'Objetivos',
  },
  shell: {
    mainNavigation: 'Navegação principal',
    notFoundTitle: 'Página não encontrada',
    notFoundBody: 'Confira o endereço ou volte ao início.',
    checkingSession: 'Verificando sua sessão…',
    finishingSignIn: 'Concluindo login…',
    signInFailedTitle: 'Não foi possível concluir o login',
    loadingModule: (module: string) => `Carregando ${module}…`,
    moduleUnavailable: (module: string) => `${module} indisponível no momento`,
    moduleUnavailableBody: 'O restante do app continua funcionando. Tente de novo em instantes.',
  },
  intro: {
    continue: 'Continuar com Google',
    signingIn: 'Entrando…',
    inviteHint: 'Tem um convite? Abra o link recebido.',
    failed: 'Não foi possível entrar. Tente de novo.',
    expired: 'Sua sessão terminou. Entre de novo.',
    restrictedTitle: 'Ambiente restrito',
    restrictedBody: 'Esta conta não foi convidada para o ambiente de desenvolvimento.',
  },
};

export type Texts = typeof PT_BR;

export const EN_US: Texts = {
  common: {
    retry: 'Try again',
  },
  nav: {
    home: 'Home',
    menu: 'Menu',
    workouts: 'Workouts',
    assistant: 'Assistant',
    family: 'Family',
    account: 'Account',
    foods: 'Foods',
    recipes: 'Recipes',
    goals: 'Goals',
  },
  shell: {
    mainNavigation: 'Main navigation',
    notFoundTitle: 'Page not found',
    notFoundBody: 'Check the address or go back to the start.',
    checkingSession: 'Checking your session…',
    finishingSignIn: 'Finishing sign-in…',
    signInFailedTitle: "Couldn't finish signing in",
    loadingModule: (module: string) => `Loading ${module}…`,
    moduleUnavailable: (module: string) => `${module} is unavailable right now`,
    moduleUnavailableBody: 'The rest of the app keeps working. Try again in a moment.',
  },
  intro: {
    continue: 'Continue with Google',
    signingIn: 'Signing in…',
    inviteHint: 'Have an invite? Open the link you received.',
    failed: "Couldn't sign in. Try again.",
    expired: 'Your session ended. Sign in again.',
    restrictedTitle: 'Restricted environment',
    restrictedBody: "This account wasn't invited to the development environment.",
  },
};
