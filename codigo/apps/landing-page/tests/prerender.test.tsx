import { describe, expect, it } from 'vitest';
import { PAGES, renderPage } from '../src/entry-server.tsx';

const H1: Record<string, string> = {
  '/': 'The family routine, all in one place',
  '/pt-br/': 'A rotina da família, num só lugar',
  '/features/': 'Everything your family uses, in one place.',
  '/pt-br/features/': 'Tudo o que a família usa, num lugar só.',
  '/privacy/': 'Privacy Policy',
  '/pt-br/privacy/': 'Política de privacidade',
  '/terms/': 'Terms of Use',
  '/pt-br/terms/': 'Termos de uso',
  '/delete-account/': 'How to delete your account',
  '/pt-br/delete-account/': 'Como excluir sua conta',
  '/waitlist/confirm/': 'Checking your link',
  '/pt-br/waitlist/confirm/': 'Verificando o link',
  '/waitlist/leave/': 'Checking your link',
  '/pt-br/waitlist/leave/': 'Verificando o link',
  '/invite/': 'Invite to My Family Pal',
};

describe('static rendering of the pages', () => {
  it('each page has content in the HTML without running JS', () => {
    for (const page of PAGES) {
      const html = renderPage(page);
      if (page.prerender === null) expect(html).toContain(page.locale === 'pt-BR' ? 'Esta página não está aqui.' : 'This page isn’t here.');
      else expect(html, page.prerender).toContain(H1[page.prerender]);
    }
  });

  it('[RF-LND-COOKIES-001] the notice is in the HTML, pending until the browser choice is read, so it does not push the page later', () => {
    for (const page of PAGES) expect(renderPage(page).match(/lp-consent--pending/g), String(page.prerender)).toHaveLength(1);
  });

  it('the invite shell is the loading state, with no token or API call', () => {
    const html = renderPage(PAGES.find((page) => page.prerender === '/invite/')!);
    expect(html).toContain('Loading the invite');
  });

  it('routes and slugs are in English (RNF-I18N-010): pt-BR only adds the /pt-br prefix', () => {
    const routes = PAGES.map((page) => page.prerender).filter((route): route is string => route !== null);
    for (const route of routes) expect(route).not.toMatch(/recursos|privacidade|termos|excluir-conta|convite|lista-de-espera/);
    const en = PAGES.filter((p) => p.locale === 'en-US' && p.prerender && p.id !== 'invite').map((p) => p.prerender!);
    const pt = PAGES.filter((p) => p.locale === 'pt-BR' && p.prerender && p.id !== 'invite').map((p) => p.prerender!);
    expect(pt).toEqual(en.map((route) => `/pt-br${route}`));
  });

  it('unique titles per language and one file per page', () => {
    for (const locale of ['en-US', 'pt-BR'] as const) {
      const titles = PAGES.filter((p) => p.locale === locale && p.id !== 'invite').map((p) => p.title);
      expect(new Set(titles).size).toBe(titles.length);
    }
    const files = PAGES.map((p) => `${p.locale}:${p.prerender}`);
    expect(new Set(files).size).toBe(PAGES.length);
  });
});
