// @vitest-environment jsdom
// Cookie consent on the landing (RF-LND-COOKIES-001..006). The cookie and GA4 adapter themselves are
// covered in pacotes/web-consent/tests.
import { decide } from '@mfp/web-consent';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { act } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderSite } from './helpers.tsx';

afterEach(cleanup);

const notice = () => screen.queryByRole('region', { name: 'Cookie consent' });
const ACCEPTED = decide('accepted', new Date('2026-11-01T10:00:00Z'));
const REJECTED = decide('rejected', new Date('2026-11-01T10:00:00Z'));

describe('RF-LND-COOKIES-001 aviso', () => {
  it('[RF-LND-COOKIES-001] Primeira visita', async () => {
    const { analytics } = await renderSite('/');
    expect(notice()).not.toBeNull();
    expect(analytics.calls).toEqual([]);
  });

  it('[RF-LND-COOKIES-001] Aviso não bloqueia a página', async () => {
    await renderSite('/');
    // Not a modal: the page stays reachable and the notice sits outside <main>.
    expect(document.querySelector('[aria-modal="true"]')).toBeNull();
    expect(document.getElementById('content')!.contains(notice())).toBe(false);
    // First in the page: below 840 px it opens the flow above the header instead of covering the hero (DEC-1040).
    const header = screen.getByRole('banner');
    expect(notice()!.compareDocumentPosition(header) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(notice()!.parentElement!.className).toContain('lp-consent--notice');
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
  });

  it('[RF-LND-COOKIES-001] Visita com escolha já feita', async () => {
    await renderSite('/', { consent: REJECTED });
    expect(notice()).toBeNull();
  });
});

describe('RF-LND-COOKIES-002 escolha', () => {
  it('[RF-LND-COOKIES-002] Opções do aviso', async () => {
    await renderSite('/pt-br/');
    const region = notice() ?? screen.getByRole('region', { name: 'Consentimento de cookies' });
    expect(within(region).getAllByRole('button').map((b) => b.textContent)).toEqual(['Recusar', 'Personalizar', 'Aceitar']);
    const [reject, , accept] = within(region).getAllByRole('button');
    expect(reject!.className).toBe(accept!.className);
    expect(within(region).getByRole('link', { name: 'Política de privacidade' }).getAttribute('href')).toBe('/pt-br/privacy/#cookies');
  });

  it('[RF-LND-COOKIES-002] Recusar', async () => {
    const { analytics, consentStore } = await renderSite('/');
    fireEvent.click(within(notice()!).getByRole('button', { name: 'Decline' }));
    expect(notice()).toBeNull();
    expect(consentStore.read()?.status).toBe('rejected');
    expect(analytics.enabled).toBe(false);
  });

  it('[RF-LND-COOKIES-002] Aceitar', async () => {
    const { analytics, consentStore } = await renderSite('/');
    fireEvent.click(within(notice()!).getByRole('button', { name: 'Accept' }));
    expect(consentStore.read()?.status).toBe('accepted');
    expect(analytics.calls).toEqual(['enable', 'page_view /']);
  });

  it('[RF-LND-COOKIES-002] Fechar sem escolher', async () => {
    // Navigating without choosing keeps analytics off and the notice on the next page.
    const { analytics, consentStore } = await renderSite('/');
    cleanup();
    await renderSite('/features/', { analytics });
    expect(notice()).not.toBeNull();
    expect(consentStore.read()).toBeNull();
    expect(analytics.enabled).toBe(false);
  });
});

describe('RF-LND-COOKIES-003 measurement', () => {
  it('[RF-LND-COOKIES-003] Antes da escolha', async () => {
    const { analytics } = await renderSite('/', { settings: { mode: 'launch' } });
    fireEvent.click(screen.getAllByRole('link', { name: 'Use in your browser' })[0]!);
    expect(analytics.calls).toEqual([]);
  });

  it('[RF-LND-COOKIES-003] Depois de aceitar', async () => {
    const { analytics } = await renderSite('/pt-br/features/', { consent: ACCEPTED, settings: { mode: 'launch' } });
    fireEvent.click(screen.getAllByRole('link', { name: 'Usar no navegador' })[0]!);
    expect(analytics.calls).toEqual(['enable', 'page_view /pt-br/features/', 'cta_click {"target":"web-app"}']);
  });

  it('[RF-LND-COOKIES-003] Página de convite', async () => {
    const { analytics } = await renderSite('/invite/abcDEF1234567890_-xyz01', { consent: ACCEPTED });
    expect(analytics.calls).toContain('page_view /invite/:token');
    expect(analytics.calls.join(' ')).not.toContain('abcDEF');
  });
});

describe('RF-LND-COOKIES-004 preferences', () => {
  const openPanel = async () => {
    fireEvent.click(within(document.querySelector('footer')!).getByRole('button', { name: 'Cookie preferences' }));
    return screen.getByRole('dialog', { name: 'Cookie preferences' });
  };

  it('[RF-LND-COOKIES-004] cr01 LND-002: Esc closes the panel and focus returns to the footer link', async () => {
    await renderSite('/', { consent: ACCEPTED });
    const opener = within(document.querySelector('footer')!).getByRole('button', { name: 'Cookie preferences' });
    opener.focus();
    await act(async () => {
      fireEvent.click(opener);
    });
    const panel = screen.getByRole('dialog', { name: 'Cookie preferences' });
    expect(document.activeElement?.textContent).toBe('Cookie preferences');
    expect(panel.contains(document.activeElement)).toBe(true);
    await act(async () => {
      fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
    // Cancel gives the focus back too.
    await act(async () => {
      fireEvent.click(opener);
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    });
    expect(document.activeElement).toBe(opener);
  });

  it('[RF-LND-COOKIES-004] Abrir as preferências', async () => {
    await renderSite('/', { consent: ACCEPTED });
    const panel = await openPanel();
    expect(panel.textContent).toContain('analytics accepted on November 1, 2026.');
    expect(panel.textContent).toContain('12 months');
    expect((within(panel).getByRole('checkbox', { name: /Necessary/ }) as HTMLInputElement).disabled).toBe(true);
  });

  it('[RF-LND-COOKIES-004] Retirar o consentimento', async () => {
    const { analytics, consentStore } = await renderSite('/', { consent: ACCEPTED });
    const panel = await openPanel();
    fireEvent.click(within(panel).getByRole('checkbox', { name: /Analytics/ }));
    fireEvent.click(within(panel).getByRole('button', { name: 'Save choices' }));
    expect(consentStore.read()?.status).toBe('rejected');
    expect(analytics.calls.at(-1)).toBe('disable');
  });

  it('[RF-LND-COOKIES-004] Dar o consentimento depois', async () => {
    const { analytics, consentStore } = await renderSite('/', { consent: REJECTED });
    const panel = await openPanel();
    const box = within(panel).getByRole('checkbox', { name: /Analytics/ }) as HTMLInputElement;
    expect(box.checked).toBe(false);
    fireEvent.click(box);
    fireEvent.click(within(panel).getByRole('button', { name: 'Save choices' }));
    expect(consentStore.read()?.status).toBe('accepted');
    expect(analytics.calls).toEqual(['enable', 'page_view /']);
  });
});

describe('RF-LND-COOKIES-005/-006', () => {
  it('[RF-LND-COOKIES-005] Escolha lembrada', async () => {
    const first = await renderSite('/');
    fireEvent.click(within(notice()!).getByRole('button', { name: 'Accept' }));
    const saved = first.consentStore.read();
    cleanup();
    await renderSite('/terms/', { consent: saved });
    expect(notice()).toBeNull();
  });

  it('[RF-LND-COOKIES-006] Tudo funciona após recusar', async () => {
    const { waitlist } = await renderSite('/', { consent: REJECTED });
    const form = document.querySelector('#waitlist form')!;
    fireEvent.change(within(form as HTMLElement).getByRole('textbox'), { target: { value: 'ana@example.com' } });
    await act(async () => {
      fireEvent.submit(form);
    });
    expect((waitlist as unknown as { joins: unknown[] }).joins).toHaveLength(1);
    expect(screen.getByText('Check your email')).toBeTruthy();
  });
});
