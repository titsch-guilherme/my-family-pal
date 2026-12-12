// @vitest-environment jsdom
// RF-APP-NAV-006 (00-compartilhado, navegação principal): o módulo Família publica o selo de convites que falharam,
// que a navegação do shell mostra (o shell testa o desenho do selo em navegacao-principal.test.tsx).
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

  it('[RF-APP-NAV-006] C01 com mais de um convite que falhou, o texto vai para o plural', () => {
    const invites = [
      { inviteId: 'a', type: 'join', targetMemberId: 'm-a', invitedName: 'A', state: 'expired', expiresAt: '' },
      { inviteId: 'b', type: 'link', targetMemberId: 'm-b', invitedName: 'B', state: 'expired', expiresAt: '' },
      { inviteId: 'c', type: 'join', targetMemberId: 'm-c', invitedName: 'C', state: 'open', expiresAt: '' },
    ] as const;
    expect(failedInviteCount(invites, true)).toBe(2);
  });

  it('[RF-APP-NAV-006] C02 convite em aberto e quem não é administrador não levam selo', async () => {
    expect(failedInviteCount([{ inviteId: 'a', type: 'join', targetMemberId: 'm-a', invitedName: 'A', state: 'expired', expiresAt: '' }], false)).toBe(0);
    await renderFamily('/family', { as: 'u-marina' });
    await screen.findByRole('list', { name: 'Membros da família' });
    expect(getDestinationBadges().family).toBeUndefined();
  });

  it('[RF-APP-NAV-006] C03 o selo some quando o convite é resolvido', async () => {
    const state = createFakeState(() => NOW);
    for (const f of state.families.values()) f.invites = f.invites.filter((i) => i.inviteId !== 'i-ana');
    publishDestinationBadge('family', { count: 1, label: '1 convite falhou' });
    await renderFamily('/family', { state });
    await screen.findByRole('list', { name: 'Membros da família' });
    await waitFor(() => expect(getDestinationBadges().family).toBeUndefined());
  });
});
