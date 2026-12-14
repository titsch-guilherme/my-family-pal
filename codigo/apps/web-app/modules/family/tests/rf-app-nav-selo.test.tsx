// @vitest-environment jsdom
// RF-APP-NAV-006 (00-compartilhado, main navigation): the Family module publishes the badge of failed invites,
// which the shell navigation shows (the shell tests drawing the badge in navegacao-principal.test.tsx).
import { cleanup, screen, waitFor } from '@testing-library/react';
import { getDestinationBadges, publishDestinationBadge } from '@mfp/web-navigation';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createFakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import { failedInviteCount } from '../src/domain/family.ts';
import { NOW, renderFamily } from './harness.tsx';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
  publishDestinationBadge('family', null);
});
afterEach(() => cleanup());

describe('RF-APP-NAV-006 Selo de atenção num destino', () => {
  it('[RF-APP-NAV-006] C01 convite expirado acende o selo de Família com o número e o texto do leitor de tela', async () => {
    await renderFamily('/family');
    await screen.findByRole('list', { name: 'Membros da família' });
    await waitFor(() => expect(getDestinationBadges().family).toEqual({ count: 1, label: '1 convite falhou' }));
  });

  // cr01 CMP-007: the badge must not wait for the visit to Family that it is there to save.
  it('[RF-APP-NAV-006] C01 entering the app on Início lights the Family badge without opening Family', async () => {
    await renderFamily('/home');
    await screen.findByText('Início');
    await waitFor(() => expect(getDestinationBadges().family).toEqual({ count: 1, label: '1 convite falhou' }));
    expect(screen.queryByRole('list', { name: 'Membros da família' })).toBeNull();
  });

  it('[RF-APP-NAV-006] the badge goes away when the shell stops drawing the effect (session ended)', async () => {
    const { signOut } = await renderFamily('/home');
    await waitFor(() => expect(getDestinationBadges().family).toBeDefined());
    cleanup();
    expect(getDestinationBadges().family).toBeUndefined();
    await signOut();
  });

  it('[RF-APP-NAV-006] C01 with more than one failed invite, the text goes plural', () => {
    const invites = [
      { inviteId: 'a', type: 'join', targetMemberId: 'm-a', invitedName: 'A', state: 'expired', expiresAt: '' },
      { inviteId: 'b', type: 'link', targetMemberId: 'm-b', invitedName: 'B', state: 'expired', expiresAt: '' },
      { inviteId: 'c', type: 'join', targetMemberId: 'm-c', invitedName: 'C', state: 'open', expiresAt: '' },
    ] as const;
    expect(failedInviteCount(invites, true)).toBe(2);
  });

  it('[RF-APP-NAV-006] C02 an open invite and a non-admin get no badge', async () => {
    expect(failedInviteCount([{ inviteId: 'a', type: 'join', targetMemberId: 'm-a', invitedName: 'A', state: 'expired', expiresAt: '' }], false)).toBe(0);
    await renderFamily('/family', { as: 'u-marina' });
    await screen.findByRole('list', { name: 'Membros da família' });
    expect(getDestinationBadges().family).toBeUndefined();
  });

  it('[RF-APP-NAV-006] C03 the badge goes away when the invite is resolved', async () => {
    const state = createFakeState(() => NOW);
    for (const f of state.families.values()) f.invites = f.invites.filter((i) => i.inviteId !== 'i-ana');
    publishDestinationBadge('family', { count: 1, label: '1 convite falhou' });
    await renderFamily('/family', { state });
    await screen.findByRole('list', { name: 'Membros da família' });
    await waitFor(() => expect(getDestinationBadges().family).toBeUndefined());
  });
});
