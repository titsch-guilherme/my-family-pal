// Texts of the cookie notice and the preferences panel shared by the landing-page and the web-app (ConsentBanner,
// LandingInicio states `consentimento`, `preferencias`, `recusado`). The legal wording is a proposal pending
// approval (PQ-051).
export type ConsentLocale = 'en-US' | 'pt-BR';
type Locale = ConsentLocale;

export interface ConsentTexts {
  readonly region: string;
  readonly title: string;
  readonly body: string;
  readonly policy: string;
  readonly reject: string;
  readonly customize: string;
  readonly accept: string;
  readonly panelTitle: string;
  readonly close: string;
  readonly cancel: string;
  readonly save: string;
  readonly categories: string;
  readonly currentLabel: string;
  /** `{date}` is replaced by the decision date in the page language. */
  readonly current: { readonly accepted: string; readonly rejected: string; readonly none: string };
  readonly validity: string;
  readonly necessaryTitle: string;
  readonly necessaryBody: string;
  readonly analyticsTitle: string;
  readonly analyticsBody: string;
}

export const CONSENT_TEXTS: Readonly<Record<Locale, ConsentTexts>> = {
  'en-US': {
    region: 'Cookie consent',
    title: 'Cookies and usage analytics',
    body: 'We use Google Analytics to understand how the site is used and improve it. We only turn it on if you accept. Learn more in the',
    policy: 'Privacy Policy',
    reject: 'Decline',
    customize: 'Customize',
    accept: 'Accept',
    panelTitle: 'Cookie preferences',
    close: 'Close without saving',
    cancel: 'Cancel',
    save: 'Save choices',
    categories: 'Cookie categories',
    currentLabel: 'Your current choice:',
    current: { accepted: 'analytics accepted on {date}.', rejected: 'analytics declined on {date}.', none: 'no choice yet. Analytics stays off.' },
    validity:
      'We remember your choice for 12 months in this browser, here and in the web app at my-family-pal.com/app. Turning analytics off deletes its cookies. Learn more in the',
    necessaryTitle: 'Necessary',
    necessaryBody: 'Keep the site working and remember this choice. Always on.',
    analyticsTitle: 'Analytics (Google Analytics)',
    analyticsBody: 'Counts visits and pages anonymously. Off unless you turn it on.',
  },
  'pt-BR': {
    region: 'Consentimento de cookies',
    title: 'Cookies e análise de uso',
    body: 'Usamos o Google Analytics para entender como o site é usado e melhorá-lo. Só ativamos se você aceitar. Saiba mais na',
    policy: 'Política de privacidade',
    reject: 'Recusar',
    customize: 'Personalizar',
    accept: 'Aceitar',
    panelTitle: 'Preferências de cookies',
    close: 'Fechar sem salvar',
    cancel: 'Cancelar',
    save: 'Salvar escolhas',
    categories: 'Categorias de cookies',
    currentLabel: 'Sua escolha atual:',
    current: { accepted: 'análise aceita em {date}.', rejected: 'análise recusada em {date}.', none: 'nenhuma escolha ainda. A análise fica desligada.' },
    validity:
      'Guardamos sua escolha por 12 meses neste navegador, aqui e no app em my-family-pal.com/app. Desligar a análise apaga os cookies dela. Saiba mais na',
    necessaryTitle: 'Necessários',
    necessaryBody: 'Mantêm o site funcionando e guardam esta escolha. Sempre ativos.',
    analyticsTitle: 'Análise (Google Analytics)',
    analyticsBody: 'Conta visitas e páginas de forma anônima. Desligado, a menos que você ative.',
  },
};

export function formatDecisionDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso));
}
