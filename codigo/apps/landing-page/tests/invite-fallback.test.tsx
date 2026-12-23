// @vitest-environment jsdom
import { createFetchHttpClient } from '@mfp/web-networking';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { SiteLocale } from '@mfp/web-navigation';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGetInvitePreview } from '../src/modules/invite-fallback/application/get-invite-preview.ts';
import { detectInvitePlatform, planInvite } from '../src/modules/invite-fallback/domain/invite-plan.ts';
import { parseInviteToken } from '../src/modules/invite-fallback/domain/invite-token.ts';
import { InvitePage, InviteFallbackProvider, createHttpInvitePreviewGateway } from '../src/modules/invite-fallback/index.ts';
import { createFakeInvitePreviewGateway } from '../src/modules/invite-fallback/local.ts';

afterEach(cleanup);

const TOKEN = 'abcDEF1234567890_-xyz01';

describe('domain: formato do token', () => {
  it('aceita token opaco URL-safe e rejeita o resto', () => {
    expect(parseInviteToken(TOKEN)).toBe(TOKEN);
    expect(parseInviteToken('a'.repeat(22))).toBe('a'.repeat(22));
    expect(parseInviteToken('a'.repeat(128))).toBe('a'.repeat(128));
    for (const bad of [undefined, null, '', 'curto', 'a'.repeat(21), 'a'.repeat(129), 'tem espaço 1234567890', '../../etc/passwd/xx', 'abc?x=1234567890123']) {
      expect(parseInviteToken(bad as string)).toBeNull();
    }
  });
});

describe('caso de uso GetInvitePreview', () => {
  it('an invalid token does not even call the gateway', async () => {
    const gateway = createFakeInvitePreviewGateway();
    expect(await createGetInvitePreview(gateway)('lixo')).toEqual({ state: 'unavailable' });
    expect(gateway.calls).toEqual([]);
  });

  it('passes the preview on and turns a technical failure into `error`', async () => {
    const preview = { state: 'valid', type: 'join', familyName: 'Silva', inviterFirstName: 'Ana' } as const;
    expect(await createGetInvitePreview(createFakeInvitePreviewGateway({ preview }))(TOKEN)).toEqual(preview);
    expect(await createGetInvitePreview(createFakeInvitePreviewGateway({ failWith: new Error('x') }))(TOKEN)).toEqual({ state: 'error' });
  });
});

describe('adaptador HTTP', () => {
  it('GET GetInvitePreview sem Authorization e mapeia a resposta', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ state: 'valid', familyName: 'Silva', inviterFirstName: 'Ana', invitedName: 'Beto' }), { status: 200, headers: { 'content-type': 'application/json' } }));
    const http = createFetchHttpClient({ baseUrl: '', fetch: fetchMock as unknown as typeof fetch });
    const preview = await createHttpInvitePreviewGateway(http).getPreview(parseInviteToken(TOKEN)!);
    expect(preview).toEqual({ state: 'valid', type: 'join', familyName: 'Silva', inviterFirstName: 'Ana', invitedName: 'Beto' });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/api/family/v1/queries/GetInvitePreview?inviteToken=');
    expect(new Headers(init.headers).has('authorization')).toBe(false);
  });

  it('[RF-IDF-CONVITE-014] keeps the invite type: a link invite is not a join invite (cr01 IDF-008)', async () => {
    const http = { request: async () => ({ status: 200, headers: new Headers(), data: { state: 'valid', type: 'link', familyName: 'Silva', inviterFirstName: 'Ana', invitedName: 'Lia' }, correlationId: 'c' }) };
    expect(await createHttpInvitePreviewGateway(http as never).getPreview(parseInviteToken(TOKEN)!)).toMatchObject({ state: 'valid', type: 'link' });
  });

  it('resposta fora do contrato vira `unavailable`', async () => {
    const http = { request: async () => ({ status: 200, headers: new Headers(), data: { state: 'valid' }, correlationId: 'c' }) };
    vi.useFakeTimers();
    try {
      const result = createHttpInvitePreviewGateway(http as never).getPreview(parseInviteToken(TOKEN)!);
      await vi.runAllTimersAsync();
      expect(await result).toEqual({ state: 'unavailable' });
    } finally {
      vi.useRealTimers();
    }
  });

  it('[RF-IDF-CONVITE-009] C01 an invite opened right after it was created (not projected yet) is read again and shows as valid', async () => {
    const answers = [{ state: 'unavailable' }, { state: 'valid', type: 'join', familyName: 'Silva', inviterFirstName: 'Ana', invitedName: 'Rui' }];
    const request = vi.fn(async () => ({ status: 200, headers: new Headers(), data: answers.shift(), correlationId: 'c' }));
    vi.useFakeTimers();
    try {
      const result = createHttpInvitePreviewGateway({ request } as never).getPreview(parseInviteToken(TOKEN)!);
      await vi.runAllTimersAsync();
      expect(await result).toMatchObject({ state: 'valid', inviterFirstName: 'Ana', invitedName: 'Rui' });
      expect(request).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });
});

type Fake = ReturnType<typeof createFakeInvitePreviewGateway>;
const LISTINGS = { googlePlay: 'https://play.google.com/store/apps/details?id=com.myfamilypal.app', appStore: 'https://apps.apple.com/app/id000' };

function renderInvite(gateway: Fake, path: string, opts: { locale?: SiteLocale; listings?: typeof LISTINGS | {} } = {}) {
  return render(
    <InviteFallbackProvider gateway={gateway} storeListings={opts.listings ?? LISTINGS} resolveLocale={() => opts.locale ?? 'en-US'}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/invite/:token?" element={<InvitePage />} />
        </Routes>
      </MemoryRouter>
    </InviteFallbackProvider>,
  );
}

const VALID = { state: 'valid', type: 'join', familyName: 'Silva', inviterFirstName: 'Ana', invitedName: 'Pedro' } as const;
const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148';

function withUserAgent(ua: string) {
  vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(ua);
}

describe('domain: plan per device (RN-IDF-CONVITE-018)', () => {
  const token = parseInviteToken(TOKEN)!;
  it('[RF-IDF-CONVITE-004] C03 phone with a published store: that store badge (Play with the token referrer, so the app recovers the invite after installing) and a secondary browser', () => {
    const android = planInvite('android', LISTINGS, token);
    expect(android.store?.id).toBe('google-play');
    expect(new URL(android.store!.href).searchParams.get('referrer')).toBe(`invite_token=${TOKEN}`);
    expect(new URL(android.store!.href).searchParams.get('id')).toBe('com.myfamilypal.app');
    expect(android.webIsPrimary).toBe(false);
    expect(planInvite('ios', LISTINGS, token).store).toEqual({ id: 'app-store', href: LISTINGS.appStore });
  });

  it('no published store or on a computer: only the browser, as primary; on a computer, the instruction to open on the phone', () => {
    expect(planInvite('android', {}, token)).toEqual({ store: null, webIsPrimary: true, openOnPhoneHint: false });
    expect(planInvite('other', LISTINGS, token)).toEqual({ store: null, webIsPrimary: true, openOnPhoneHint: true });
  });

  it('detecta Android, iPhone e o resto como computador', () => {
    expect(detectInvitePlatform(ANDROID_UA)).toBe('android');
    expect(detectInvitePlatform(IPHONE_UA)).toBe('ios');
    expect(detectInvitePlatform('Mozilla/5.0 (Windows NT 10.0)')).toBe('other');
    expect(detectInvitePlatform(undefined)).toBe('other');
  });
});

describe('InvitePage (tela ConviteWeb)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('[RF-IDF-CONVITE-014] a link invite asks to link the account to the dependent profile, in both languages (cr01 IDF-008)', async () => {
    withUserAgent(ANDROID_UA);
    const link = { ...VALID, type: 'link', invitedName: 'Lia' } as const;
    const first = renderInvite(createFakeInvitePreviewGateway({ preview: link }), `/invite/${TOKEN}`);
    expect(await screen.findByRole('heading', { name: "Link your Google account to Lia's profile" })).toBeTruthy();
    expect(screen.getByText('Link invite from Ana')).toBeTruthy();
    expect(screen.queryByText("Join Ana's family")).toBeNull();
    first.unmount();
    renderInvite(createFakeInvitePreviewGateway({ preview: link }), `/invite/${TOKEN}`, { locale: 'pt-BR' });
    expect(await screen.findByRole('heading', { name: 'Vincular sua conta Google ao perfil de Lia' })).toBeTruthy();
  });

  it('[RF-IDF-CONVITE-004] C02 Android without the app: invite, Google Play badge with the token and "Continue in the browser"', async () => {
    withUserAgent(ANDROID_UA);
    renderInvite(createFakeInvitePreviewGateway({ preview: VALID }), `/invite/${TOKEN}`);
    expect(await screen.findByRole('heading', { name: "Join Ana's family" })).toBeTruthy();
    expect(screen.getByText('Invite from Ana')).toBeTruthy();
    expect(screen.getByText('Pedro')).toBeTruthy();
    const badge = screen.getByRole('link', { name: 'Get My Family Pal on Google Play' });
    expect(badge.getAttribute('href')).toContain(`referrer=invite_token%3D${TOKEN}`);
    expect(screen.queryByRole('link', { name: /App Store/ })).toBeNull();
    const web = screen.getByRole('link', { name: 'Continue in the browser' });
    expect(web.getAttribute('href')).toBe(`/app/invite/${TOKEN}`);
    expect(web.className).toContain('mfp-button--outline');
    expect(screen.getByText(/tap the link again/)).toBeTruthy();
  });

  it('[RF-IDF-CONVITE-004] C02 iPhone in pt-BR: App Store badge and texts in Portuguese', async () => {
    withUserAgent(IPHONE_UA);
    renderInvite(createFakeInvitePreviewGateway({ preview: VALID }), `/invite/${TOKEN}`, { locale: 'pt-BR' });
    expect(await screen.findByRole('heading', { name: 'Entre na família de Ana' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Baixar o My Family Pal na App Store' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Continuar no navegador' })).toBeTruthy();
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('[RF-IDF-CONVITE-004] C06 computador: navegador primário que leva ao aceite do web-app e instrução para abrir no celular, sem selo', async () => {
    withUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
    renderInvite(createFakeInvitePreviewGateway({ preview: VALID }), `/invite/${TOKEN}`);
    const web = await screen.findByRole('link', { name: 'Continue in the browser' });
    expect(web.className).toContain('mfp-button--primary');
    expect(web.getAttribute('href')).toBe(`/app/invite/${TOKEN}`);
    expect(screen.queryByRole('link', { name: /Google Play|App Store/ })).toBeNull();
    expect(screen.getByText(/open this link on your phone/)).toBeTruthy();
  });

  it('unavailable (including a malformed token): empty state with a link to learn about the product', async () => {
    renderInvite(createFakeInvitePreviewGateway(), '/invite/lixo');
    expect(await screen.findByRole('heading', { name: 'This invite is no longer available' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Discover My Family Pal' }).getAttribute('href')).toBe('/');
  });

  it('technical error: "Try again" fetches again without reloading the page', async () => {
    const gateway = createFakeInvitePreviewGateway({ failWith: new Error('boom') });
    renderInvite(gateway, `/invite/${TOKEN}`);
    const retry = await screen.findByRole('button', { name: 'Try again' });
    const before = gateway.calls.length;
    fireEvent.click(retry);
    await screen.findByRole('button', { name: 'Try again' });
    expect(gateway.calls.length).toBeGreaterThan(before);
  });

  // The landing is the first step of the accept flow (ConviteWeb): the "Entrar com Google e aceitar" screen is the web-app's
  // (AceitarConvite), reached by "Continuar no navegador". Here: what the landing shows of a valid or unavailable invite.
  it('[RF-IDF-CONVITE-009] C01 convite válido: quem convidou, como vai aparecer, termos, nenhum outro dado da família; segue ao aceite do web-app', async () => {
    withUserAgent(ANDROID_UA);
    renderInvite(createFakeInvitePreviewGateway({ preview: VALID }), `/invite/${TOKEN}`, { locale: 'pt-BR' });
    expect(await screen.findByRole('heading', { name: 'Entre na família de Ana' })).toBeTruthy();
    expect(screen.getByText('Convite de Ana')).toBeTruthy();
    expect(screen.getByText(/Você aparecerá como/).textContent).toContain('Pedro');
    expect(screen.getByRole('link', { name: 'Termos de Uso' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Política de Privacidade' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Continuar no navegador' }).getAttribute('href')).toBe(`/app/invite/${TOKEN}`);
    // Only the preview of the contract: no family name, members, menu or health data.
    expect(document.body.textContent).not.toContain('Silva');
  });

  it('[RF-IDF-CONVITE-009] C02 sem recusa explícita: não há botão "Recusar"', async () => {
    renderInvite(createFakeInvitePreviewGateway({ preview: VALID }), `/invite/${TOKEN}`, { locale: 'pt-BR' });
    await screen.findByRole('heading', { name: 'Entre na família de Ana' });
    expect(screen.queryByRole('button', { name: /Recusar/ })).toBeNull();
    expect(screen.queryByRole('link', { name: /Recusar/ })).toBeNull();
  });

  it('[RF-IDF-CONVITE-011] C01 expired, used, cancelled or unknown: the same message, with no person or family name', async () => {
    const texts: string[] = [];
    for (const path of [`/invite/${TOKEN}`, '/invite/lixo']) {
      renderInvite(createFakeInvitePreviewGateway(), path, { locale: 'pt-BR' });
      expect(await screen.findByRole('heading', { name: 'Este convite não está mais disponível' })).toBeTruthy();
      expect(screen.getByText('Ele expirou ou já foi usado. Peça a quem enviou o link para compartilhar um novo convite.')).toBeTruthy();
      expect(screen.getByRole('link', { name: 'Conhecer o My Family Pal' })).toBeTruthy();
      texts.push(document.body.textContent ?? '');
      cleanup();
    }
    expect(texts[0]).toBe(texts[1]);
  });

  it('[RF-IDF-CONVITE-011] C01 a token shorter than the contract minimum is an unavailable invite, not a connection error (DIV-183)', async () => {
    // The service refuses it with 400, which used to reach the page as a technical failure.
    const gateway = createFakeInvitePreviewGateway({ failWith: new Error('400') });
    renderInvite(gateway, '/invite/nao-existe-e2e-01', { locale: 'pt-BR' });
    expect(await screen.findByRole('heading', { name: 'Este convite não está mais disponível' })).toBeTruthy();
    expect(gateway.calls).toEqual([]);
  });

  it('[RF-IDF-CONVITE-011] C02 token inexistente não revela nada', async () => {
    const gateway = createFakeInvitePreviewGateway();
    renderInvite(gateway, `/invite/${TOKEN}`, { locale: 'pt-BR' });
    await screen.findByRole('heading', { name: 'Este convite não está mais disponível' });
    expect(gateway.calls).toEqual([TOKEN]);
    for (const name of ['Ana', 'Pedro', 'Silva', 'Guilherme']) expect(document.body.textContent).not.toContain(name);
  });

  it('links legais no idioma da página', async () => {
    renderInvite(createFakeInvitePreviewGateway({ preview: VALID }), `/invite/${TOKEN}`, { locale: 'pt-BR' });
    expect((await screen.findByRole('link', { name: 'Termos de Uso' })).getAttribute('href')).toBe('/pt-br/terms/');
  });
});
