// Pages, addresses and the texts shared by every page (header, footer, page titles).
// Slugs and anchors are English and identical in both languages (RN-LND-IDIOMA-002, RN-LND-LEGAL-006).

import type { Localized } from './locale.ts';

export const SITE_NAME = 'My Family Pal';
export const CONTACT_EMAIL = 'support@my-family-pal.com';

export type PageId = 'home' | 'features' | 'privacy' | 'terms' | 'delete-account' | 'waitlist-confirm' | 'waitlist-leave' | 'not-found';

/** Address of each page in en-US; pt-BR adds `/pt-br` in front. `not-found` has no address (404.html). */
export const PAGE_PATHS: Readonly<Record<Exclude<PageId, 'not-found'>, string>> = {
  home: '/',
  features: '/features/',
  privacy: '/privacy/',
  terms: '/terms/',
  'delete-account': '/delete-account/',
  'waitlist-confirm': '/waitlist/confirm/',
  'waitlist-leave': '/waitlist/leave/',
};

/** Stable anchors (RN-LND-INICIO-015, RN-LND-RECURSOS-002, RN-LND-LEGAL-007). */
export const HOME_ANCHORS = ['how-it-works', 'modules', 'assistant', 'privacy', 'faq'] as const;
export const FEATURE_ANCHORS = ['nutrition', 'health-and-fitness', 'assistant', 'family'] as const;

export interface PageMeta {
  readonly title: string;
  readonly description: string;
}

export const PAGE_META: Localized<Readonly<Record<PageId, PageMeta>>> = {
  'en-US': {
    home: {
      title: `${SITE_NAME} | The family routine, all in one place`,
      description: 'Plan one weekly menu for everyone, track each person’s workouts and goals, and ask the assistant to do it for you. Made for families with kids.',
    },
    features: { title: `Features | ${SITE_NAME}`, description: 'Meals, health and fitness, the assistant, and family invites: what My Family Pal does today, module by module.' },
    privacy: { title: `Privacy Policy | ${SITE_NAME}`, description: 'What My Family Pal collects, why, who can see it inside your family, and how to change your mind.' },
    terms: { title: `Terms of Use | ${SITE_NAME}`, description: 'How you can use My Family Pal and what you can expect from us.' },
    'delete-account': { title: `Delete your account | ${SITE_NAME}`, description: 'How to delete your My Family Pal account, in the app or in your browser, and what is deleted.' },
    'waitlist-confirm': { title: `Waitlist | ${SITE_NAME}`, description: 'Confirm your email on the My Family Pal waitlist.' },
    'waitlist-leave': { title: `Leave the waitlist | ${SITE_NAME}`, description: 'Leave the My Family Pal waitlist.' },
    'not-found': { title: `Page not found | ${SITE_NAME}`, description: 'This page isn’t here.' },
  },
  'pt-BR': {
    home: {
      title: `${SITE_NAME} | A rotina da família, num só lugar`,
      description: 'Planeje um cardápio da semana que sirva para todos, acompanhe os treinos e objetivos de cada um e peça ao assistente. Feito para famílias com crianças.',
    },
    features: { title: `Recursos | ${SITE_NAME}`, description: 'Alimentação, saúde e exercícios, o assistente e os convites da família: o que o My Family Pal faz hoje, módulo por módulo.' },
    privacy: { title: `Política de privacidade | ${SITE_NAME}`, description: 'O que o My Family Pal coleta, para quê, quem vê cada dado dentro da família e como mudar suas escolhas.' },
    terms: { title: `Termos de uso | ${SITE_NAME}`, description: 'Como você pode usar o My Family Pal e o que esperar de nós.' },
    'delete-account': { title: `Excluir sua conta | ${SITE_NAME}`, description: 'Como excluir sua conta do My Family Pal, pelo app ou pelo navegador, e o que é excluído.' },
    'waitlist-confirm': { title: `Lista de espera | ${SITE_NAME}`, description: 'Confirme seu e-mail na lista de espera do My Family Pal.' },
    'waitlist-leave': { title: `Sair da lista de espera | ${SITE_NAME}`, description: 'Sair da lista de espera do My Family Pal.' },
    'not-found': { title: `Página não encontrada | ${SITE_NAME}`, description: 'Esta página não está aqui.' },
  },
};

export interface ChromeTexts {
  readonly skip: string;
  readonly homeLabel: string;
  readonly navLabel: string;
  readonly nav: { readonly features: string; readonly howItWorks: string; readonly privacy: string; readonly faq: string };
  readonly signIn: string;
  readonly openMenu: string;
  readonly closeMenu: string;
  /** Header switch: the OTHER language, written in that language. */
  readonly switchTo: { readonly label: string; readonly ariaLabel: string };
  readonly tagline: string;
  readonly footer: {
    readonly product: string;
    readonly home: string;
    readonly features: string;
    readonly openWebApp: string;
    readonly legal: string;
    readonly privacy: string;
    readonly terms: string;
    readonly deleteAccount: string;
    readonly cookies: string;
    readonly language: string;
    readonly contact: string;
    /** The year comes from the clock, never from the text (RF-LND-INICIO-011 C01, DIV-2884). */
    readonly legalLine: (year: number) => string;
  };
}

/** Each language named in itself (RF-LND-IDIOMA-003). */
export const LANGUAGE_NAMES: Localized<string> = { 'en-US': 'English (US)', 'pt-BR': 'Português (Brasil)' };

export const CHROME: Localized<ChromeTexts> = {
  'en-US': {
    skip: 'Skip to content',
    homeLabel: 'My Family Pal, home',
    navLabel: 'Main',
    nav: { features: 'Features', howItWorks: 'How it works', privacy: 'Privacy', faq: 'FAQ' },
    signIn: 'Sign in',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    switchTo: { label: 'Português', ariaLabel: 'Ver o site em português' },
    tagline: 'The family routine, all in one place.',
    footer: {
      product: 'Product',
      home: 'Home',
      features: 'Features',
      openWebApp: 'Open the web app',
      legal: 'Legal',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
      deleteAccount: 'Delete your account',
      cookies: 'Cookie preferences',
      language: 'Language',
      contact: 'Contact',
      legalLine: (year) => `© ${year} My Family Pal. My Family Pal helps families organize; it does not give medical or nutrition advice.`,
    },
  },
  'pt-BR': {
    skip: 'Pular para o conteúdo',
    homeLabel: 'My Family Pal, início',
    navLabel: 'Principal',
    nav: { features: 'Recursos', howItWorks: 'Como funciona', privacy: 'Privacidade', faq: 'Perguntas' },
    signIn: 'Entrar',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    switchTo: { label: 'English', ariaLabel: 'View the site in English' },
    tagline: 'A rotina da família, num só lugar.',
    footer: {
      product: 'Produto',
      home: 'Início',
      features: 'Recursos',
      openWebApp: 'Abrir no navegador',
      legal: 'Legal',
      privacy: 'Política de privacidade',
      terms: 'Termos de uso',
      deleteAccount: 'Excluir sua conta',
      cookies: 'Preferências de cookies',
      language: 'Idioma',
      contact: 'Contato',
      legalLine: (year) => `© ${year} My Family Pal. O My Family Pal ajuda a família a se organizar; não faz orientação médica nem nutricional.`,
    },
  },
};

/** Language suggestion strip (RF-LND-IDIOMA-002): always written in Portuguese, shown on en-US pages only. */
export const LANGUAGE_HINT = {
  region: 'Sugestão de idioma',
  question: 'Ver em português?',
  accept: 'Ver em português',
  dismiss: 'Continuar em inglês',
} as const;
