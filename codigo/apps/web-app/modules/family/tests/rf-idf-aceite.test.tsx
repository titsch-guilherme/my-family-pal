// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import { NOW, button, dialog, member, renderFamily } from './harness.tsx';

afterEach(cleanup);
const TOKEN = 'token-pedro-0000000000000';

describe('RF-IDF-CONVITE-009/-010 Tela de aceite e aceitar', () => {
  it('[RF-IDF-CONVITE-009] C01 sem sessão mostra quem convidou, o nome e "Entrar com Google e aceitar"', async () => {
    await renderFamily(`/invite/${TOKEN}`, { signedIn: false });
    expect(await screen.findByRole('heading', { name: 'Entre na família de Guilherme' })).toBeTruthy();
    expect(screen.getByText('Pedro')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Entrar com Google e aceitar' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Termos de Uso' })).toBeTruthy();
  });

  it('[RF-IDF-CONVITE-010] C01 com sessão e sem família aceita e entra', async () => {
    const { state } = await renderFamily(`/invite/${TOKEN}`, { as: 'u-pedro' });
    fireEvent.click(await button('Aceitar convite'));
    expect(await screen.findByText('Início')).toBeTruthy();
    expect(member(state, 'm-pedro2')?.status).toBe('active');
  });

  it('[RF-IDF-CONVITE-010] C02 volta do login com ?accept=1 e aceita sem segundo clique', async () => {
    const { state } = await renderFamily(`/invite/${TOKEN}?accept=1`, { as: 'u-pedro' });
    expect(await screen.findByText('Início')).toBeTruthy();
    expect(member(state, 'm-pedro2')?.status).toBe('active');
  });

  it('[RF-IDF-AUTH-011] C01 pessoa nova aceita os termos ao aceitar o convite (conta criada antes)', async () => {
    const state = createFakeState(() => NOW);
    state.currentUserId = 'u-new';
    await renderFamily(`/invite/${TOKEN}`, { state });
    fireEvent.click(await button('Aceitar convite'));
    expect(await screen.findByText('Início')).toBeTruthy();
    expect(state.users.get('u-new')?.familyId).toBe('f-1');
  });
});

describe('RF-IDF-CONVITE-011 Convite indisponível', () => {
  it('[RF-IDF-CONVITE-011] C01 expirado e inexistente mostram a mesma tela', async () => {
    await renderFamily('/invite/token-ana-00000000000000000', { signedIn: false });
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
    cleanup();
    await renderFamily('/invite/nao-existe-000000000000000', { signedIn: false });
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
  });
});

describe('RF-IDF-CONVITE-012 Já é membro desta família', () => {
  it('[RF-IDF-CONVITE-012] C01 mostra "Você já faz parte desta família"', async () => {
    await renderFamily(`/invite/${TOKEN}`, { as: 'u-marina' });
    fireEvent.click(await button('Aceitar convite'));
    expect(await screen.findByText('Você já faz parte desta família')).toBeTruthy();
  });
});

describe('RF-IDF-CONVITE-013 Já é membro de outra família', () => {
  const withOtherFamily = () => {
    const state = createFakeState(() => NOW);
    state.users.get('u-pedro')!.familyId = 'f-2';
    state.families.set('f-2', {
      familyId: 'f-2',
      name: 'Família Alves',
      members: [
        { memberId: 'm-p', displayName: 'Pedro', kind: 'adult', role: 'admin', status: 'active', userId: 'u-pedro', joinedAt: NOW.toISOString() },
        { memberId: 'm-q', displayName: 'Quinn', kind: 'adult', role: 'member', status: 'active', userId: 'u-quinn', joinedAt: NOW.toISOString() },
      ],
      invites: [],
    });
    state.users.set('u-quinn', { userId: 'u-quinn', name: 'Quinn', email: 'quinn@example.test', familyId: 'f-2' });
    return state;
  };

  it('[RF-IDF-CONVITE-013] C03 único administrador com outros adultos é bloqueado', async () => {
    await renderFamily(`/invite/${TOKEN}`, { state: withOtherFamily(), as: 'u-pedro' });
    expect(await screen.findByText('Antes de sair, escolha outro administrador')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Abrir a lista de membros' })).toBeTruthy();
  });

  it('[RF-IDF-CONVITE-013] C01 sai da família atual e aceita após confirmação', async () => {
    const state = withOtherFamily();
    state.families.get('f-2')!.members[1]!.role = 'admin';
    await renderFamily(`/invite/${TOKEN}`, { state, as: 'u-pedro' });
    const leave = await button('Sair da família atual e aceitar');
    await waitFor(() => expect((leave as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(leave);
    const box = await dialog();
    expect(box.textContent).toContain('Sair da Família Alves e entrar na família de Guilherme?');
    fireEvent.click(within(box).getByRole('button', { name: 'Sair e aceitar' }));
    await waitFor(() => expect(state.users.get('u-pedro')?.familyId).toBe('f-1'));
  });
});

describe('RF-IDF-CONVITE-010 Convite expira entre a abertura e o aceite', () => {
  it('[RF-IDF-CONVITE-010] C03 Convite cancelado depois de aberto: ao concluir, mostra "convite indisponível" e não entra na família', async () => {
    const state = createFakeState(() => NOW);
    await renderFamily(`/invite/${TOKEN}`, { state, as: 'u-pedro' });
    const accept = await button('Aceitar convite');
    // Cancelled by the admin while the page was open.
    state.families.get('f-1')!.invites.find((i) => i.token === TOKEN)!.status = 'revoked';
    fireEvent.click(accept);
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
    expect(state.users.get('u-pedro')?.familyId).toBeUndefined();
    expect(member(state, 'm-pedro2')?.status).toBe('pending');
  });

  it('[RF-IDF-CONVITE-010] C03 Convite expirado antes de terminar o login: a volta com ?accept=1 mostra "convite indisponível"', async () => {
    const state = createFakeState(() => NOW);
    // Valid when opened (before the login) ...
    const opened = await (await import('../src/adapters/outbound/fake-family-gateway.ts')).createFakeFamilyGateway(state).getInvitePreview(TOKEN);
    expect(opened.state).toBe('valid');
    // ... expired when the login ends; the page still has the preview it showed.
    state.families.get('f-1')!.invites.find((i) => i.token === TOKEN)!.expiresAt = new Date(NOW.getTime() - 1000).toISOString();
    await renderFamily(`/invite/${TOKEN}?accept=1`, { state, as: 'u-pedro', gateway: { getInvitePreview: async () => opened } });
    expect(await screen.findByText('Este convite não está mais disponível')).toBeTruthy();
    expect(state.users.get('u-pedro')?.familyId).toBeUndefined();
  });
});
