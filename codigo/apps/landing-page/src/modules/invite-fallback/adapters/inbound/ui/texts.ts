// Texts of the invite page in both site languages (en-US primary, pt-BR). Same wording as the web-app accept screen.

import type { SiteLocale } from '@mfp/web-navigation';

export interface InviteTexts {
  readonly pageTitle: string;
  readonly loading: string;
  readonly overline: (inviter: string) => string;
  readonly title: (inviter: string) => string;
  readonly leadNamed: (name: string) => readonly [string, string, string];
  /** Link invite (RF-IDF-CONVITE-014): the same wording as the web-app accept screen. */
  readonly linkOverline: (inviter: string) => string;
  readonly linkTitle: (name: string) => string;
  readonly linkLeadNamed: (inviter: string, name: string) => readonly [string, string, string];
  readonly lead: string;
  readonly web: string;
  readonly installedHint: string;
  readonly openOnPhone: string;
  readonly store: Readonly<Record<'google-play' | 'app-store', { readonly small: string; readonly ariaLabel: string }>>;
  readonly unavailableTitle: string;
  readonly unavailableBody: string;
  readonly discover: string;
  readonly errorTitle: string;
  readonly errorBody: string;
  readonly retry: string;
  readonly terms: string;
  readonly privacy: string;
}

export const INVITE_TEXTS: Readonly<Record<SiteLocale, InviteTexts>> = {
  'en-US': {
    pageTitle: 'Invite to My Family Pal',
    loading: 'Loading the invite',
    overline: (inviter) => `Invite from ${inviter}`,
    title: (inviter) => `Join ${inviter}'s family`,
    leadNamed: (name) => ["You'll appear as ", name, '. To accept, install the app or continue here in the browser.'],
    linkOverline: (inviter) => `Link invite from ${inviter}`,
    linkTitle: (name) => `Link your Google account to ${name}'s profile`,
    linkLeadNamed: (inviter, name) => [`In ${inviter}'s family, you appear as `, name, '. To link your account, install the app or continue here in the browser.'],
    lead: 'To accept, install the app or continue here in the browser.',
    web: 'Continue in the browser',
    installedHint: "After installing, if the app doesn't open the invite by itself, tap the link again.",
    openOnPhone: 'To use the app, open this link on your phone. You can also accept the invite here in the browser.',
    store: {
      'google-play': { small: 'Get it on', ariaLabel: 'Get My Family Pal on Google Play' },
      'app-store': { small: 'Download on the', ariaLabel: 'Download My Family Pal on the App Store' },
    },
    unavailableTitle: 'This invite is no longer available',
    unavailableBody: 'It expired or was already used. Ask the person who sent the link to share a new invite.',
    discover: 'Discover My Family Pal',
    errorTitle: "Couldn't load the invite",
    errorBody: 'Check your connection and try again.',
    retry: 'Try again',
    terms: 'Terms of Use',
    privacy: 'Privacy Policy',
  },
  'pt-BR': {
    pageTitle: 'Convite para o My Family Pal',
    loading: 'Carregando o convite',
    overline: (inviter) => `Convite de ${inviter}`,
    title: (inviter) => `Entre na família de ${inviter}`,
    leadNamed: (name) => ['Você aparecerá como ', name, '. Para aceitar, instale o app ou continue aqui no navegador.'],
    linkOverline: (inviter) => `Convite de vínculo de ${inviter}`,
    linkTitle: (name) => `Vincular sua conta Google ao perfil de ${name}`,
    linkLeadNamed: (inviter, name) => [`Na família de ${inviter}, você aparece como `, name, '. Para vincular sua conta, instale o app ou continue aqui no navegador.'],
    lead: 'Para aceitar, instale o app ou continue aqui no navegador.',
    web: 'Continuar no navegador',
    installedHint: 'Depois de instalar, se o app não abrir o convite sozinho, toque no link de novo.',
    openOnPhone: 'Para usar o app, abra este link no celular. Você também pode aceitar o convite aqui no navegador.',
    store: {
      'google-play': { small: 'Disponível no', ariaLabel: 'Baixar o My Family Pal no Google Play' },
      'app-store': { small: 'Baixar na', ariaLabel: 'Baixar o My Family Pal na App Store' },
    },
    unavailableTitle: 'Este convite não está mais disponível',
    unavailableBody: 'Ele expirou ou já foi usado. Peça a quem enviou o link para compartilhar um novo convite.',
    discover: 'Conhecer o My Family Pal',
    errorTitle: 'Não foi possível carregar o convite',
    errorBody: 'Verifique a conexão e tente de novo.',
    retry: 'Tentar de novo',
    terms: 'Termos de Uso',
    privacy: 'Política de Privacidade',
  },
};
