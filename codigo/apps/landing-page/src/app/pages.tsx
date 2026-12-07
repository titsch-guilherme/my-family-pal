import type { ReactElement } from 'react';
import { InvitePage } from '../modules/invite-fallback/index.ts';
import { FeaturesPage, HomePage, NotFoundPage, PrivacyPage, TermsPage } from '../modules/marketing/index.ts';

export interface PageDefinition {
  /** Padrão de rota do React Router. */
  readonly route: string;
  /** Caminho pré-renderizado (arquivo `<prerender>/index.html`); `null` = `404.html`. */
  readonly prerender: string | null;
  /** Localização usada na renderização estática. */
  readonly staticLocation: string;
  readonly title: string;
  readonly description: string;
  /** Fora do sitemap e com `noindex` (páginas sem conteúdo próprio). */
  readonly noindex?: boolean;
  readonly element: ReactElement;
}

const SITE_NAME = 'My Family Pal';

export const PAGES: readonly PageDefinition[] = [
  {
    route: '/',
    prerender: '/',
    staticLocation: '/',
    title: `${SITE_NAME} — A rotina da família, num só lugar`,
    description: 'O lugar único onde a família planeja e acompanha tudo o que a casa precisa, com um assistente que opera por conversa.',
    element: <HomePage />,
  },
  {
    route: '/recursos/',
    prerender: '/recursos/',
    staticLocation: '/recursos/',
    title: `Recursos — ${SITE_NAME}`,
    description: 'Família, alimentação, saúde e exercícios e um assistente que faz por você o que você faria nas telas.',
    element: <FeaturesPage />,
  },
  {
    route: '/privacidade/',
    prerender: '/privacidade/',
    staticLocation: '/privacidade/',
    title: `Política de privacidade — ${SITE_NAME}`,
    description: 'Como o My Family Pal trata os dados da família (versão provisória).',
    element: <PrivacyPage />,
  },
  {
    route: '/termos/',
    prerender: '/termos/',
    staticLocation: '/termos/',
    title: `Termos de uso — ${SITE_NAME}`,
    description: 'Termos de uso do My Family Pal (versão provisória).',
    element: <TermsPage />,
  },
  {
    // Shell único para qualquer token (ADR-0023): a CloudFront reescreve /invite/<token> para /invite/index.html.
    route: '/invite/:token?',
    prerender: '/invite/',
    staticLocation: '/invite/',
    title: `Convite — ${SITE_NAME}`,
    description: 'Você recebeu um convite para entrar numa família no My Family Pal.',
    noindex: true,
    element: <InvitePage />,
  },
  {
    route: '*',
    prerender: null,
    staticLocation: '/404',
    title: `Página não encontrada — ${SITE_NAME}`,
    description: 'Página não encontrada.',
    noindex: true,
    element: <NotFoundPage />,
  },
];
