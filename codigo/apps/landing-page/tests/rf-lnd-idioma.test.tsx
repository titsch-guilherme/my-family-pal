// @vitest-environment jsdom
// Language and region (RF-LND-IDIOMA-001..006).
import { LANGUAGE_COOKIE } from '@mfp/web-navigation';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildHead, buildSitemap } from '../scripts/seo.ts';
import { decideLanguage, savedLanguage } from '../src/app/language.ts';
import { PAGES } from '../src/app/pages.tsx';
import { GET_APP } from '../src/modules/marketing/domain/get-app.ts';
import { formatLongDate } from '../src/modules/marketing/domain/locale.ts';
import { clearCookies, renderSite, stubNavigator } from './helpers.tsx';

afterEach(() => {
  cleanup();
  clearCookies();
  vi.restoreAllMocks();
});

const home = { 'en-US': '/', 'pt-BR': '/pt-br/' } as const;
const base = { locale: 'en-US', alternates: home, saved: null, hintDismissed: false } as const;

describe('RF-LND-IDIOMA-001 páginas nos dois idiomas', () => {
  it('[RF-LND-IDIOMA-001] Páginas nos dois idiomas', () => {
    for (const id of ['home', 'features', 'privacy', 'terms', 'delete-account', 'not-found'] as const) {
      expect(PAGES.filter((p) => p.id === id).map((p) => p.locale), id).toEqual(['en-US', 'pt-BR']);
    }
  });

  it('[RF-LND-IDIOMA-001] Atributo de idioma', async () => {
    await renderSite('/pt-br/features/');
    expect(document.documentElement.lang).toBe('pt-BR');
    cleanup();
    await renderSite('/features/');
    expect(document.documentElement.lang).toBe('en-US');
  });

  it('[RF-LND-IDIOMA-001] Páginas nos dois idiomas: no convite, o aviso de cookies e o título da aba seguem o idioma da página (DIV-184)', async () => {
    stubNavigator({ languages: ['pt-BR', 'pt'] });
    const onPageView = vi.fn();
    await renderSite('/invite/abc', { onPageView });
    // The language is known after the load, and it is still one visit.
    expect(onPageView).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { name: 'Este convite não está mais disponível' })).toBeTruthy();
    expect(screen.getByText('Cookies e análise de uso')).toBeTruthy();
    expect(screen.queryByText('Cookies and usage analytics')).toBeNull();
    expect(document.title).toBe('Convite para o My Family Pal');
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('[RF-LND-IDIOMA-001] Nome e logotipo', async () => {
    await renderSite('/pt-br/');
    const logo = document.querySelector('header .mfp-brand-logo') as HTMLElement;
    expect(logo.getAttribute('aria-label')).toMatch(/^My Family Pal/);
    expect(logo.querySelector('img')?.getAttribute('src')).toMatch(/logotipo-horizontal\.svg$/);
  });
});

describe('RF-LND-IDIOMA-002 idioma de entrada', () => {
  it('[RF-LND-IDIOMA-002] Endereço sem idioma, navegador em inglês', () => {
    expect(decideLanguage({ ...base, browserLanguages: ['en-US', 'en'] })).toEqual({ kind: 'stay', hint: false });
  });

  it('[RF-LND-IDIOMA-002] Endereço sem idioma, navegador em português', async () => {
    expect(decideLanguage({ ...base, browserLanguages: ['pt-BR', 'en'] })).toEqual({ kind: 'stay', hint: true });
    stubNavigator({ languages: ['pt-BR', 'pt'] });
    await renderSite('/');
    expect(screen.getByRole('region', { name: 'Sugestão de idioma' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('The family routine, all in one place.');
  });

  it('[RF-LND-IDIOMA-002] Escolha anterior', () => {
    expect(decideLanguage({ ...base, saved: 'pt-BR', browserLanguages: ['en-US'] })).toEqual({ kind: 'redirect', to: '/pt-br/' });
    expect(decideLanguage({ ...base, saved: 'en-US', browserLanguages: ['pt-BR'] })).toEqual({ kind: 'stay', hint: false });
  });

  it('[RF-LND-IDIOMA-002] Endereço com idioma explícito', () => {
    expect(decideLanguage({ ...base, locale: 'pt-BR', saved: 'en-US', browserLanguages: ['en-US'] })).toEqual({ kind: 'stay', hint: false });
  });

  it('[RF-LND-IDIOMA-002] Outro idioma no navegador', () => {
    expect(decideLanguage({ ...base, browserLanguages: ['es-ES', 'pt-BR'] })).toEqual({ kind: 'stay', hint: false });
    expect(decideLanguage({ ...base, browserLanguages: ['fr'] })).toEqual({ kind: 'stay', hint: false });
  });
});

describe('RF-LND-IDIOMA-003 troca de idioma', () => {
  it('[RF-LND-IDIOMA-003] Trocar na página de recursos', async () => {
    await renderSite('/features/');
    const switchLink = within(document.querySelector('header')!).getAllByRole('link', { name: 'Ver o site em português' })[0]!;
    expect(switchLink.getAttribute('href')).toBe('/pt-br/features/');
  });

  it('[RF-LND-IDIOMA-003] Nome dos idiomas', async () => {
    await renderSite('/pt-br/');
    const languages = within(document.querySelector('footer')!).getByRole('navigation', { name: 'Idioma' });
    expect(within(languages).getAllByRole('link').map((a) => [a.textContent, a.getAttribute('lang')])).toEqual([
      ['English (US)', 'en-US'],
      ['Português (Brasil)', 'pt-BR'],
    ]);
  });

  it('[RF-LND-IDIOMA-003] Escolha lembrada', async () => {
    await renderSite('/');
    const link = within(document.querySelector('footer')!).getByRole('link', { name: 'Português (Brasil)' });
    link.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(link);
    expect(document.cookie).toContain(`${LANGUAGE_COOKIE}=pt-BR`);
    expect(savedLanguage(document)).toBe('pt-BR');
  });
});

describe('RF-LND-IDIOMA-004 addresses and indexing', () => {
  it('[RF-LND-IDIOMA-004] Um endereço por idioma', () => {
    const indexable = PAGES.filter((p) => p.prerender && !p.noindex).map((p) => p.prerender);
    expect(new Set(indexable).size).toBe(indexable.length);
  });

  it('[RF-LND-IDIOMA-004] Indicação das versões', () => {
    const page = PAGES.find((p) => p.id === 'features' && p.locale === 'pt-BR')!;
    const head = buildHead(page);
    expect(head).toContain('<link rel="canonical" href="https://my-family-pal.com/pt-br/features/" />');
    expect(head).toContain('<link rel="alternate" hreflang="en-US" href="https://my-family-pal.com/features/" />');
    expect(head).toContain('<link rel="alternate" hreflang="pt-BR" href="https://my-family-pal.com/pt-br/features/" />');
    expect(head).toContain('<link rel="alternate" hreflang="x-default" href="https://my-family-pal.com/features/" />');
  });

  it('[RF-LND-IDIOMA-004] Endereços que não têm idioma', () => {
    const invite = PAGES.find((p) => p.id === 'invite')!;
    expect(invite.alternates).toBeNull();
    expect(PAGES.some((p) => p.route.startsWith('/pt-br/invite'))).toBe(false);
  });

  it('[RF-LND-IDIOMA-004] Sitemap', () => {
    const sitemap = buildSitemap(PAGES);
    expect(sitemap).toContain('<loc>https://my-family-pal.com/pt-br/terms/</loc>');
    expect(sitemap).toContain('<xhtml:link rel="alternate" hreflang="pt-BR" href="https://my-family-pal.com/pt-br/terms/" />');
    expect(sitemap).not.toContain('/waitlist/');
    expect(sitemap).not.toContain('/invite/');
  });
});

describe('RF-LND-IDIOMA-005/-006', () => {
  it('[RF-LND-IDIOMA-005] Usar no navegador em pt-BR', async () => {
    await renderSite('/pt-br/', { settings: { mode: 'launch' } });
    for (const link of screen.getAllByRole('link', { name: 'Usar no navegador' })) expect(link.getAttribute('href')).toBe('/app/?lang=pt-BR');
  });

  it('[RF-LND-IDIOMA-006] Selos localizados', () => {
    expect(GET_APP['pt-BR'].store['google-play'].small).toBe('Disponível no');
    expect(GET_APP['pt-BR'].store['app-store'].small).toBe('Baixar na');
    expect(GET_APP['en-US'].store['app-store'].small).toBe('Download on the');
  });

  it('[RF-LND-IDIOMA-006] Data de vigência', () => {
    expect(formatLongDate('2026-12-08', 'en-US')).toBe('December 8, 2026');
    expect(formatLongDate('2026-12-08', 'pt-BR')).toBe('8 de dezembro de 2026');
  });
});
