// @vitest-environment jsdom
import { createFetchHttpClient } from '@mfp/web-networking';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGetInvitePreview } from '../src/modules/invite-fallback/application/get-invite-preview.ts';
import { parseInviteToken } from '../src/modules/invite-fallback/domain/invite-token.ts';
import { InvitePage, InviteFallbackProvider, createFakeInvitePreviewGateway, createHttpInvitePreviewGateway } from '../src/modules/invite-fallback/index.ts';

afterEach(cleanup);

const TOKEN = 'abcDEF1234567890_-xyz';

describe('domain: formato do token', () => {
  it('aceita token opaco URL-safe e rejeita o resto', () => {
    expect(parseInviteToken(TOKEN)).toBe(TOKEN);
    for (const bad of [undefined, null, '', 'curto', 'a'.repeat(129), 'tem espaço 1234567890', '../../etc/passwd/xx', 'abc?x=1234567890123']) {
      expect(parseInviteToken(bad as string)).toBeNull();
    }
  });
});

describe('caso de uso GetInvitePreview', () => {
  it('token inválido nem chama o gateway', async () => {
    const gateway = createFakeInvitePreviewGateway();
    expect(await createGetInvitePreview(gateway)('lixo')).toEqual({ state: 'unavailable' });
    expect(gateway.calls).toEqual([]);
  });

  it('repassa a prévia e converte falha técnica em `error`', async () => {
    const preview = { state: 'valid', familyName: 'Silva', inviterFirstName: 'Ana' } as const;
    expect(await createGetInvitePreview(createFakeInvitePreviewGateway({ preview }))(TOKEN)).toEqual(preview);
    expect(await createGetInvitePreview(createFakeInvitePreviewGateway({ failWith: new Error('x') }))(TOKEN)).toEqual({ state: 'error' });
  });
});

describe('adaptador HTTP', () => {
  it('GET GetInvitePreview sem Authorization e mapeia a resposta', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ state: 'valid', familyName: 'Silva', inviterFirstName: 'Ana', invitedName: 'Beto' }), { status: 200, headers: { 'content-type': 'application/json' } }));
    const http = createFetchHttpClient({ baseUrl: '', fetch: fetchMock as unknown as typeof fetch });
    const preview = await createHttpInvitePreviewGateway(http).getPreview(parseInviteToken(TOKEN)!);
    expect(preview).toEqual({ state: 'valid', familyName: 'Silva', inviterFirstName: 'Ana', invitedName: 'Beto' });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/api/family/v1/queries/GetInvitePreview?token=');
    expect(new Headers(init.headers).has('authorization')).toBe(false);
  });

  it('resposta fora do contrato vira `unavailable`', async () => {
    const http = { request: async () => ({ status: 200, headers: new Headers(), data: { state: 'valid' }, correlationId: 'c' }) };
    expect(await createHttpInvitePreviewGateway(http as never).getPreview(parseInviteToken(TOKEN)!)).toEqual({ state: 'unavailable' });
  });
});

function renderInvite(gateway: ReturnType<typeof createFakeInvitePreviewGateway>, path: string) {
  return render(
    <InviteFallbackProvider gateway={gateway}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/invite/:token?" element={<InvitePage />} />
        </Routes>
      </MemoryRouter>
    </InviteFallbackProvider>,
  );
}

describe('InvitePage', () => {
  it('convite válido: prévia e as três saídas (loja, abrir no app, web)', async () => {
    const gateway = createFakeInvitePreviewGateway({ preview: { state: 'valid', familyName: 'Silva', inviterFirstName: 'Ana' } });
    renderInvite(gateway, `/invite/${TOKEN}`);
    expect(await screen.findByText('Silva')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Instalar no Android' }).getAttribute('href')).toContain(`referrer=invite_token%3D${TOKEN}`);
    expect(screen.getByRole('link', { name: 'Aceitar pela web' }).getAttribute('href')).toBe(`/app/invite/${TOKEN}`);
    expect(screen.getByRole('link', { name: /abrir convite no app/ }).getAttribute('href')).toBe(`${window.location.origin}/invite/${TOKEN}`);
  });

  it('indisponível (inclusive token malformado) e erro técnico', async () => {
    renderInvite(createFakeInvitePreviewGateway(), '/invite/lixo');
    expect(await screen.findByText('Este convite não está disponível')).toBeTruthy();
    cleanup();
    renderInvite(createFakeInvitePreviewGateway({ failWith: new Error('boom') }), `/invite/${TOKEN}`);
    expect(await screen.findByText('Não foi possível verificar o convite agora')).toBeTruthy();
  });
});
