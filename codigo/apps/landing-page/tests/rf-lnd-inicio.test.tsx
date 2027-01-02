// @vitest-environment jsdom
// Home page (RF-LND-INICIO-001..011): header, sections, final call and footer.
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET_APP, detectPlatform, planGetApp } from '../src/modules/marketing/domain/get-app.ts';
import { HOME } from '../src/modules/marketing/domain/home.ts';
import { CONTACT_EMAIL } from '../src/modules/marketing/domain/site.ts';
import { renderSite, stubNavigator, UA } from './helpers.tsx';

const LISTINGS = { 'google-play': 'https://play.google.com/store/apps/details?id=com.myfamilypal.app', 'app-store': 'https://apps.apple.com/app/id0000000000' };
const t = HOME['en-US'];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const header = () => document.querySelector('header.mfp-site-header') as HTMLElement;
const main = () => document.getElementById('content')!;

describe('RF-LND-INICIO-001 header', () => {
  it('[RF-LND-INICIO-001] Itens do cabeçalho', async () => {
    await renderSite('/');
    const nav = within(header()).getAllByRole('navigation', { name: 'Main' })[0]!;
    expect(within(nav).getAllByRole('link').map((a) => a.textContent)).toEqual(['Features', 'How it works', 'Privacy', 'FAQ']);
    expect(within(nav).getByRole('link', { name: 'How it works' }).getAttribute('href')).toBe('/#how-it-works');
    expect(within(header()).getByRole('link', { name: 'Sign in' })).toBeTruthy();
    expect(within(header()).getAllByRole('link', { name: 'Ver o site em português' }).length).toBeGreaterThan(0);
  });

  it('[RF-LND-INICIO-001] Logotipo leva à página inicial', async () => {
    await renderSite('/features/');
    const logo = within(header()).getByRole('link', { name: 'My Family Pal, home' });
    expect(logo.getAttribute('href')).toBe('/');
    expect(logo.querySelector('img')?.getAttribute('src')).toMatch(/logotipo-horizontal\.svg$/);
  });

  it('[RF-LND-INICIO-001] Entrar leva ao web-app', async () => {
    await renderSite('/pt-br/');
    expect(within(header()).getByRole('link', { name: 'Entrar' }).getAttribute('href')).toBe('/app/?lang=pt-BR');
  });

  it('[RF-LND-INICIO-001] Entrar no ambiente dev', async () => {
    // Same-origin relative link: in dev.my-family-pal.com it stays in dev (ADR-0003).
    await renderSite('/');
    expect(within(header()).getByRole('link', { name: 'Sign in' }).getAttribute('href')).toMatch(/^\/app\//);
  });

  it('[RF-LND-INICIO-001] Atalho de seção', async () => {
    await renderSite('/');
    expect(header().querySelector('.mfp-site-header__skip')?.getAttribute('href')).toBe('#content');
    expect(main().tagName).toBe('MAIN');
    expect(within(header()).getAllByRole('link', { name: 'FAQ' })[0]!.getAttribute('href')).toBe('/#faq');
    for (const id of ['how-it-works', 'modules', 'assistant', 'privacy', 'faq']) expect(document.getElementById(id), id).not.toBeNull();
  });

  it('[RF-LND-INICIO-001] Tela pequena', async () => {
    await renderSite('/');
    const menu = within(header()).getByRole('button', { name: 'Open menu' });
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    const panel = document.getElementById(menu.getAttribute('aria-controls')!)!;
    expect(panel.hidden).toBe(true);
    fireEvent.click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    expect(within(panel).getByRole('link', { name: 'Features' })).toBeTruthy();
  });
});

describe('RF-LND-INICIO-002 hero', () => {
  it('[RF-LND-INICIO-002] Conteúdo do hero', async () => {
    await renderSite('/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t.hero.title);
    expect(screen.getByText(t.hero.lead)).toBeTruthy();
    expect(screen.getByRole('img', { name: t.hero.artLabel })).toBeTruthy();
  });

  it('[RF-LND-INICIO-002] Ação primária', async () => {
    await renderSite('/', { settings: { mode: 'launch' } });
    const hero = document.getElementById('hero-cta')!;
    expect(within(hero).getByRole('link', { name: GET_APP['en-US'].web }).className).toContain('mfp-button--primary');
  });
});

describe('RF-LND-INICIO-003 baixar o app por dispositivo', () => {
  it('[RF-LND-INICIO-003] Celular Android', () => {
    expect(planGetApp(detectPlatform(UA.android), LISTINGS)).toEqual({ stores: [{ id: 'google-play', href: LISTINGS['google-play'] }], webIsPrimary: false });
  });

  it('[RF-LND-INICIO-003] iPhone ou iPad', () => {
    expect(planGetApp(detectPlatform(UA.iphone), LISTINGS).stores.map((s) => s.id)).toEqual(['app-store']);
    expect(detectPlatform('Mozilla/5.0 (iPad; CPU OS 19_0 like Mac OS X)')).toBe('ios');
    // cr01 LND-011: Safari on iPadOS 13+ sends a Mac user agent; the touch screen tells it apart from a Mac.
    expect(detectPlatform(UA.desktop, 5)).toBe('ios');
    expect(detectPlatform(UA.desktop, 0)).toBe('other');
    expect(detectPlatform(UA.desktop)).toBe('other');
  });

  it('[RF-LND-INICIO-003] Computador', async () => {
    stubNavigator({ userAgent: UA.desktop });
    await renderSite('/', { settings: { mode: 'launch', storeListings: LISTINGS } });
    const hero = document.getElementById('hero-cta')!;
    expect(within(hero).getByRole('link', { name: 'Use in your browser' }).className).toContain('mfp-button--primary');
    expect(within(hero).getAllByRole('link', { name: /Google Play|App Store/ })).toHaveLength(2);
  });

  it('[RF-LND-INICIO-003] Selo leva à ficha da loja', async () => {
    stubNavigator({ userAgent: UA.android });
    await renderSite('/', { settings: { mode: 'launch', storeListings: LISTINGS } });
    const hero = document.getElementById('hero-cta')!;
    expect(within(hero).getByRole('link', { name: GET_APP['en-US'].store['google-play'].ariaLabel }).getAttribute('href')).toBe(LISTINGS['google-play']);
    expect(within(hero).getByRole('link', { name: 'Use in your browser' }).className).toContain('mfp-button--secondary');
  });

  it('[RF-LND-INICIO-003] Usar no navegador', async () => {
    await renderSite('/pt-br/', { settings: { mode: 'launch' } });
    expect(within(document.getElementById('hero-cta')!).getByRole('link', { name: 'Usar no navegador' }).getAttribute('href')).toBe('/app/?lang=pt-BR');
  });

  it('[RF-LND-INICIO-003] Dispositivo não identificado', () => {
    expect(detectPlatform(undefined)).toBe('other');
    expect(detectPlatform('curl/8.0')).toBe('other');
    expect(planGetApp('other', {})).toEqual({ stores: [], webIsPrimary: true });
  });

  it('[RF-LND-INICIO-003] Modo lista de espera', async () => {
    await renderSite('/', { settings: { mode: 'waitlist', storeListings: LISTINGS } });
    const hero = document.getElementById('hero-cta')!;
    expect(within(hero).queryByRole('link', { name: /Google Play|App Store/ })).toBeNull();
    expect(within(hero).getByRole('button', { name: 'Notify me' })).toBeTruthy();
  });
});

describe('RF-LND-INICIO-004..009 sections', () => {
  it('[RF-LND-INICIO-004] Os três passos', async () => {
    await renderSite('/');
    const steps = document.querySelectorAll('#how-it-works .lp-step');
    expect(steps).toHaveLength(3);
    expect([...steps].map((s) => s.querySelector('h3')?.textContent)).toEqual(t.steps.items.map(([title]) => title));
  });

  it('[RF-LND-INICIO-005] Cartões dos módulos', async () => {
    await renderSite('/');
    const section = document.getElementById('modules')!;
    expect(within(section).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([t.modules.food.title, t.modules.health.title, `${t.modules.assistant.title} Coming soon`]);
  });

  it('[RF-LND-INICIO-005] Saiba mais', async () => {
    await renderSite('/pt-br/');
    const links = [...document.querySelectorAll('#modules .lp-more')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/pt-br/features/#nutrition', '/pt-br/features/#health-and-fitness', '/pt-br/features/#assistant']);
  });

  it('[RF-LND-INICIO-005] Módulo ainda não lançado', async () => {
    // Examples are figures (aria-hidden) and nothing promises a date: the card describes, it offers no action in the app.
    await renderSite('/');
    for (const sample of document.querySelectorAll('#modules .lp-module__sample')) {
      expect(sample.getAttribute('aria-hidden')).toBe('true');
      expect(sample.querySelector('button, a, input')).toBeNull();
    }
  });

  it('[RF-LND-INICIO-006] Conteúdo da seção', async () => {
    await renderSite('/');
    const section = document.getElementById('assistant')!;
    expect(within(section).getByRole('heading', { level: 2 }).textContent).toBe(`${t.assistant.title} Coming soon`);
    expect(within(section).getByText(t.assistant.user)).toBeTruthy();
    expect(within(section).getByText(t.assistant.confirmTitle)).toBeTruthy();
  });

  it('[RF-LND-INICIO-006] Exemplos fiéis à fase', async () => {
    // The confirmation card is a figure: the buttons are not interactive (nothing is done on the landing).
    await renderSite('/');
    const actions = document.querySelector('#assistant .mfp-confirm-card__actions')!;
    expect(actions.getAttribute('aria-hidden')).toBe('true');
    expect(actions.querySelector('button')).toBeNull();
  });

  it('[RF-LND-INICIO-007] Conteúdo da seção', async () => {
    await renderSite('/');
    const section = document.getElementById('privacy')!;
    expect(within(section).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(t.privacy.facts.map((f) => f.title));
    expect(within(section).getByRole('link', { name: t.privacy.policyLink }).getAttribute('href')).toBe('/privacy/#dependents');
  });

  it('[RF-LND-INICIO-008] Lista de módulos futuros', async () => {
    await renderSite('/');
    expect([...document.querySelectorAll('.lp-soon__item h3')].map((h) => h.textContent)).toEqual(t.soon.items.map((i) => i.title));
  });

  it('[RF-LND-INICIO-008] Sem promessa', () => {
    for (const locale of ['en-US', 'pt-BR'] as const) {
      const text = JSON.stringify(HOME[locale].soon);
      expect(text).not.toMatch(/\b20\d\d\b|Q[1-4]|janeiro|january|em breve dia|next month|próximo mês/i);
    }
  });

  it('[RF-LND-INICIO-009] Perguntas e respostas', async () => {
    await renderSite('/');
    const faq = document.getElementById('faq')!;
    for (const item of t.faq.items) expect(within(faq).getByText(item.q)).toBeTruthy();
    expect(within(faq).getByRole('link', { name: CONTACT_EMAIL }).getAttribute('href')).toBe(`mailto:${CONTACT_EMAIL}`);
  });

  it('[RF-LND-INICIO-009] Onde funciona segue o modo da página (DIV-182)', async () => {
    // The apps are only promised as available once they are in the stores.
    await renderSite('/');
    expect(document.getElementById('faq')!.textContent).toContain('The Android and iPhone apps are coming soon.');
    cleanup();
    await renderSite('/', { settings: { mode: 'launch' } });
    expect(document.getElementById('faq')!.textContent).toContain('On Android, on iPhone and in the browser');
    expect(document.getElementById('faq')!.textContent).not.toContain('apps are coming soon');
  });
});

describe('RF-LND-INICIO-010 chamada final', () => {
  it('[RF-LND-INICIO-010] Chamada final no modo lançamento', async () => {
    await renderSite('/', { settings: { mode: 'launch' } });
    const final = document.getElementById('get-the-app')!;
    expect(within(final).getByRole('heading', { level: 2 }).textContent).toBe(t.final.launchTitle);
    expect(within(final).getByRole('link', { name: 'Use in your browser' })).toBeTruthy();
  });

  it('[RF-LND-INICIO-010] Chamada final no modo lista de espera', async () => {
    await renderSite('/');
    const final = document.getElementById('waitlist')!;
    expect(within(final).getByRole('heading', { level: 2 }).textContent).toBe(t.final.waitlistTitle);
    expect(within(final).getByRole('textbox', { name: 'Your email' })).toBeTruthy();
  });
});

describe('RF-LND-INICIO-011 rodapé', () => {
  const footer = () => document.querySelector('footer.mfp-site-footer') as HTMLElement;

  it('[RF-LND-INICIO-011] Itens do rodapé', async () => {
    await renderSite('/');
    expect(within(footer()).getByRole('link', { name: 'Open the web app' }).getAttribute('href')).toBe('/app/?lang=en-US');
    expect(within(footer()).getByRole('button', { name: 'Cookie preferences' })).toBeTruthy();
    expect(within(footer()).getByRole('link', { name: 'Português (Brasil)' }).getAttribute('href')).toBe('/pt-br/');
    expect(footer().querySelector('img')?.getAttribute('src')).toMatch(/logotipo-horizontal-escuro\.svg$/);
  });

  it('[RF-LND-INICIO-011] O ano do rodapé vem do relógio, não do texto (DIV-2884)', async () => {
    vi.useFakeTimers({ now: new Date('2031-06-15T12:00:00Z'), toFake: ['Date'] });
    try {
      await renderSite('/');
      expect(footer().textContent).toContain('© 2031 My Family Pal');
    } finally {
      vi.useRealTimers();
    }
  });

  it('[RF-LND-INICIO-011] Contato', async () => {
    await renderSite('/pt-br/terms/');
    expect(within(footer()).getByRole('link', { name: CONTACT_EMAIL }).getAttribute('href')).toBe(`mailto:${CONTACT_EMAIL}`);
  });

  it('[RF-LND-INICIO-011] Links legais', async () => {
    await renderSite('/pt-br/');
    const legal = within(footer()).getByRole('navigation', { name: 'Legal' });
    expect(within(legal).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/pt-br/privacy/', '/pt-br/terms/', '/pt-br/delete-account/']);
  });
});
