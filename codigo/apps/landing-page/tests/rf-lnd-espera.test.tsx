// @vitest-environment jsdom
// Waitlist (RF-LND-ESPERA-001..006).
import { createFetchHttpClient } from '@mfp/web-networking';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHttpWaitlistGateway } from '../src/modules/waitlist/index.ts';
import { createFakeWaitlistGateway } from '../src/modules/waitlist/local.ts';
import { CONSENT_TEXT_VERSION, isValidEmail, parseLinkToken } from '../src/modules/waitlist/domain/waitlist.ts';
import { createJoinWaitlist } from '../src/modules/waitlist/application/use-cases.ts';
import { decideLanguage } from '../src/app/language.ts';
import { PAGES } from '../src/app/pages.tsx';
import { renderSite } from './helpers.tsx';

const TOKEN = 'tok_ABCDEFGHIJKLMNOPQRSTUV';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
  window.sessionStorage.clear();
});

const finalForm = () => document.querySelector('#waitlist form') as HTMLFormElement;

async function submit(form: HTMLFormElement, email: string) {
  fireEvent.change(within(form).getByRole('textbox'), { target: { value: email } });
  await act(async () => {
    fireEvent.submit(form);
  });
}

async function openLink(path: string, options: Parameters<typeof renderSite>[1] = {}) {
  window.history.replaceState(null, '', `${path}#t=${TOKEN}`);
  return renderSite(path, options);
}

describe('RF-LND-ESPERA-001 modo lista de espera', () => {
  it('[RF-LND-ESPERA-001] Hero no modo lista de espera', async () => {
    await renderSite('/');
    const hero = document.getElementById('hero-cta')!;
    expect(within(hero).getByText('Coming soon to Android and iPhone')).toBeTruthy();
    expect(within(hero).getByRole('textbox', { name: 'Your email' })).toBeTruthy();
  });

  it('[RF-LND-ESPERA-001] Entrar continua disponível', async () => {
    await renderSite('/');
    expect(within(document.querySelector('header')!).getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe('/app/?lang=en-US');
  });

  it('[RF-LND-ESPERA-001] Troca de modo sem mudar o conteúdo', async () => {
    await renderSite('/');
    const waitlistSections = [...document.querySelectorAll('main section h2')].map((h) => h.textContent);
    cleanup();
    await renderSite('/', { settings: { mode: 'launch' } });
    const launchSections = [...document.querySelectorAll('main section h2')].map((h) => h.textContent);
    // Only the final call's title changes with the mode.
    expect(launchSections.slice(0, -1)).toEqual(waitlistSections.slice(0, -1));
  });
});

describe('RF-LND-ESPERA-002 sign-up', () => {
  it('[RF-LND-ESPERA-002] Inscrição enviada', async () => {
    const waitlist = createFakeWaitlistGateway();
    await renderSite('/pt-br/', { waitlist });
    await submit(finalForm(), '  Ana@Example.com ');
    expect(waitlist.joins).toEqual([{ email: 'ana@example.com', locale: 'pt-BR', consentTextVersion: CONSENT_TEXT_VERSION }]);
    expect(screen.getByText('Confira seu e-mail')).toBeTruthy();
    expect(screen.getByText(/ana@example.com/)).toBeTruthy();
    // cr01 LND-009: the form is gone, so focus moves to the answer's title (heard by screen readers).
    expect(document.activeElement?.textContent).toBe('Confira seu e-mail');
  });

  it('[RF-LND-ESPERA-002] E-mail inválido', async () => {
    const waitlist = createFakeWaitlistGateway();
    await renderSite('/', { waitlist });
    await submit(finalForm(), 'ana@');
    expect(waitlist.calls).toEqual([]);
    expect(within(finalForm()).getByRole('alert').textContent).toBe('Enter a valid email');
    expect(within(finalForm()).getByRole('textbox').getAttribute('aria-invalid')).toBe('true');
    expect(isValidEmail('ana@example.com')).toBe(true);
  });

  it('[RF-LND-ESPERA-002] E-mail já inscrito', async () => {
    // The service answers the same for a new or an existing email; so does the page.
    const waitlist = createFakeWaitlistGateway();
    const join = createJoinWaitlist(waitlist);
    expect(await join('ana@example.com', 'en-US')).toEqual(await join('ana@example.com', 'en-US'));
  });

  it('[RF-LND-ESPERA-002] Falha ao enviar', async () => {
    await renderSite('/', { waitlist: createFakeWaitlistGateway({ failWith: new Error('offline') }) });
    await submit(finalForm(), 'ana@example.com');
    expect(screen.getByText('We couldn’t sign you up right now.')).toBeTruthy();
    expect((within(finalForm()).getByRole('textbox') as HTMLInputElement).value).toBe('ana@example.com');
  });

  it('[RF-LND-ESPERA-002] Funciona sem consentimento de cookies', async () => {
    const waitlist = createFakeWaitlistGateway();
    const { analytics } = await renderSite('/', { waitlist });
    await submit(finalForm(), 'ana@example.com');
    expect(waitlist.joins).toHaveLength(1);
    expect(analytics.calls).toEqual([]);
  });

  it('[RF-LND-ESPERA-002] HTTP: JoinWaitlist sem Authorization e lista encerrada', async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 202 }));
    const gateway = createHttpWaitlistGateway(createFetchHttpClient({ baseUrl: '', fetch: fetchMock as unknown as typeof fetch }));
    expect(await gateway.join({ email: 'a@b.co', locale: 'en-US', consentTextVersion: CONSENT_TEXT_VERSION })).toBe('accepted');
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/waitlist/v1/commands/JoinWaitlist');
    expect(new Headers(init.headers).has('authorization')).toBe(false);
    const closed = vi.fn(async () => new Response(JSON.stringify({ type: 'https://my-family-pal.com/problems/waitlist-closed', title: 'closed', status: 422 }), { status: 422, headers: { 'content-type': 'application/problem+json' } }));
    const closedGateway = createHttpWaitlistGateway(createFetchHttpClient({ baseUrl: '', fetch: closed as unknown as typeof fetch }));
    expect(await closedGateway.join({ email: 'a@b.co', locale: 'en-US', consentTextVersion: CONSENT_TEXT_VERSION })).toBe('closed');
  });
});

describe('RF-LND-ESPERA-003 sign-up consent', () => {
  it('[RF-LND-ESPERA-003] Texto junto ao campo', async () => {
    await renderSite('/');
    const form = finalForm();
    const input = within(form).getByRole('textbox');
    const help = document.getElementById(input.getAttribute('aria-describedby')!)!;
    expect(help.textContent).toContain('We’ll only use your email to tell you when we launch.');
    expect(within(help).getByRole('link').getAttribute('href')).toBe('/privacy/#waitlist');
  });

  it('[RF-LND-ESPERA-003] Público adulto', async () => {
    await renderSite('/pt-br/');
    expect(finalForm().textContent).toContain('Inscrição para pessoas adultas.');
  });

  it('[RF-LND-ESPERA-003] Registro do consentimento', async () => {
    const waitlist = createFakeWaitlistGateway();
    await renderSite('/', { waitlist });
    await submit(finalForm(), 'ana@example.com');
    expect(waitlist.joins[0]?.consentTextVersion).toBe(CONSENT_TEXT_VERSION);
  });
});

describe('RF-LND-ESPERA-004 confirmation', () => {
  it('[RF-LND-ESPERA-004] Confirmar pelo link', async () => {
    await openLink('/waitlist/confirm/', { waitlist: createFakeWaitlistGateway({ validTokens: [TOKEN] }) });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Done! We’ll let you know when the app launches.');
    // The token leaves the address bar once read.
    expect(window.location.hash).toBe('');
  });

  it('[RF-LND-ESPERA-004] Link vencido', async () => {
    await openLink('/pt-br/waitlist/confirm/', { waitlist: createFakeWaitlistGateway() });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Este link venceu.');
    expect(screen.getByRole('form', { name: 'Inscrever de novo na lista de espera' })).toBeTruthy();
  });

  it('[RF-LND-ESPERA-004] Sem confirmação', async () => {
    // No valid token in the address: same as an expired link, nothing is sent.
    expect(parseLinkToken('')).toBeNull();
    expect(parseLinkToken('#t=short')).toBeNull();
    const waitlist = createFakeWaitlistGateway();
    await renderSite('/waitlist/confirm/', { waitlist });
    expect(waitlist.calls).toEqual([]);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('This link has expired.');
  });
});

describe('RF-LND-ESPERA-005 sair da lista', () => {
  it('[RF-LND-ESPERA-005] Sair pelo link', async () => {
    const waitlist = createFakeWaitlistGateway();
    await openLink('/waitlist/leave/', { waitlist });
    expect(waitlist.calls).toEqual(['leave']);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('You left the list and your email was deleted.');
  });

  it('[RF-LND-ESPERA-005] Link usado de novo', async () => {
    await openLink('/pt-br/waitlist/leave/');
    cleanup();
    await openLink('/pt-br/waitlist/leave/');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Você saiu da lista e seu e-mail foi apagado.');
  });
});

describe('RF-LND-ESPERA-006 after confirmation', () => {
  it('[RF-LND-ESPERA-006] Inscrição confirmada sem data de vencimento', async () => {
    await openLink('/waitlist/confirm/', { waitlist: createFakeWaitlistGateway({ validTokens: [TOKEN] }) });
    expect(screen.getByText(/Your sign-up doesn’t expire/)).toBeTruthy();
  });

  it('[RF-LND-ESPERA-006] Aviso de lançamento fora deste requisito', async () => {
    // The landing only collects and confirms; it has no "send launch email" action.
    const gateway = createFakeWaitlistGateway();
    expect(Object.keys(gateway).sort()).toEqual(['calls', 'confirm', 'join', 'joins', 'leave']);
  });

  it('[RF-LND-ESPERA-006] Lista preservada na troca de modo', async () => {
    // In launch mode, confirming an old link shows "launched" instead of a re-signup form.
    await openLink('/waitlist/confirm/', { settings: { mode: 'launch' }, waitlist: createFakeWaitlistGateway() });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('My Family Pal has launched.');
    expect(screen.getByRole('link', { name: 'Use in your browser' })).toBeTruthy();
  });

  it('[RF-LND-ESPERA-006] Inscrição depois do lançamento', async () => {
    await renderSite('/', { waitlist: createFakeWaitlistGateway({ closed: true }) });
    await submit(finalForm() ?? (document.querySelector('form[data-waitlist-form]') as HTMLFormElement), 'ana@example.com');
    expect(screen.getAllByText('My Family Pal has launched.').length).toBeGreaterThan(0);
  });
});

describe('cr01 LND-004/-005 email links keep their token', () => {
  afterEach(() => {
    document.cookie = 'mfp_lang=; Max-Age=0; Path=/';
  });

  it('[RF-LND-ESPERA-004] a saved pt-BR choice never redirects a personal link', () => {
    const links = PAGES.filter((page) => page.id === 'waitlist-confirm' || page.id === 'waitlist-leave');
    expect(links).toHaveLength(4);
    for (const page of links) {
      expect(page.personalLink).toBe(true);
      expect(decideLanguage({ locale: page.locale, alternates: page.alternates, saved: 'pt-BR', browserLanguages: ['pt-BR'], hintDismissed: false, personalLink: true })).toEqual({ kind: 'stay', hint: false });
    }
  });

  it('[RF-LND-ESPERA-004] confirming with the pt-BR cookie sends the token and shows the result', async () => {
    document.cookie = 'mfp_lang=pt-BR; Path=/';
    const waitlist = createFakeWaitlistGateway({ validTokens: [TOKEN] });
    await openLink('/waitlist/confirm/', { waitlist });
    expect(waitlist.calls).toEqual(['confirm']);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Done! We’ll let you know when the app launches.');
  });

  it('[RF-LND-ESPERA-005] a leave link without a token never claims the email was deleted', async () => {
    const waitlist = createFakeWaitlistGateway();
    await renderSite('/waitlist/leave/', { waitlist });
    expect(waitlist.calls).toEqual([]);
    expect(screen.queryByText('You left the list and your email was deleted.')).toBeNull();
    expect(screen.getByRole('alert').textContent).toContain('We couldn’t check your link right now.');
  });

  it('[RF-LND-ESPERA-006] the mode arriving after the answer does not run the command again', async () => {
    const waitlist = createFakeWaitlistGateway();
    await openLink('/waitlist/confirm/', { settings: { mode: 'launch' }, waitlist });
    expect(waitlist.calls).toEqual(['confirm']);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('My Family Pal has launched.');
  });

  it('[RF-LND-ESPERA-004] "Try again" repeats the confirmation with the same token', async () => {
    let failing = true;
    const inner = createFakeWaitlistGateway({ validTokens: [TOKEN] });
    const seen: string[] = [];
    const waitlist = {
      ...inner,
      async confirm(token: string) {
        seen.push(token);
        if (failing) throw new Error('offline');
        return inner.confirm(token);
      },
    };
    await openLink('/waitlist/confirm/', { waitlist });
    failing = false;
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    });
    expect(seen).toEqual([TOKEN, TOKEN]);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Done! We’ll let you know when the app launches.');
  });

  it('[RF-LND-ESPERA-004] switching language after confirming shows the result, not an expired link', async () => {
    await openLink('/waitlist/confirm/', { waitlist: createFakeWaitlistGateway({ validTokens: [TOKEN] }) });
    cleanup();
    const waitlist = createFakeWaitlistGateway();
    window.history.replaceState(null, '', '/pt-br/waitlist/confirm/');
    await renderSite('/pt-br/waitlist/confirm/', { waitlist });
    expect(waitlist.calls).toEqual([]);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Pronto! Vamos avisar você quando o app for lançado.');
  });
});
