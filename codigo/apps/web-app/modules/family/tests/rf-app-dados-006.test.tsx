// @vitest-environment jsdom
// RF-APP-DADOS-006 (00-compartilhado, dados-e-conexao; RN-APP-DADOS-008, FL-APP-DADOS-03; DadosEConexao `voltouDaCriacao`)
// on Família: the member just added is on the list on the way back, even while the read model still lacks it.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFamilyGateway, createFakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import type { FamilyGateway } from '../src/domain/family-gateway.ts';
import { NOW, button, renderFamily } from './harness.tsx';

afterEach(cleanup);

/** A member list whose projection can lag: while `behind`, reads leave out the members added after it started. */
function laggingMembers() {
  const state = createFakeState(() => NOW);
  const base = createFakeFamilyGateway(state);
  let known: ReadonlySet<string> | null = null;
  let reads = 0;
  const gateway: Partial<FamilyGateway> = {
    listMembers: async (familyId, call) => {
      reads++;
      const all = await base.listMembers(familyId, call);
      return known ? all.filter((m) => known!.has(m.memberId)) : all;
    },
  };
  return {
    state,
    gateway,
    reads: () => reads,
    behind: () => (known = new Set(state.families.get('f-1')!.members.map((m) => m.memberId))),
    catchUp: () => (known = null),
  };
}

const names = (list: HTMLElement) => within(list).getAllByRole('listitem').map((item) => item.textContent ?? '');

describe('RF-APP-DADOS-006 Voltar de uma criação atualiza a tela de origem', () => {
  it('[RF-APP-DADOS-006] C02 A lista já tinha itens: Bia is on the list in her place on the way back, without a flash', async () => {
    const lag = laggingMembers();
    await renderFamily('/family', { state: lag.state, gateway: lag.gateway });
    const list = await screen.findByRole('list', { name: 'Membros da família' });
    await waitFor(() => expect(names(list).length).toBe(5));
    lag.behind();
    fireEvent.click(screen.getByRole('link', { name: 'Adicionar membro' }));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Bia' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /É dependente/ }));
    fireEvent.click(await button('Adicionar à família'));
    await screen.findByText('Você controla tudo');
    // The read model still lacks Bia, and the list of Família already has her, last, with no skeleton in between.
    const after = screen.getByRole('list', { name: 'Membros da família' });
    expect(names(after)).toHaveLength(6);
    expect(names(after)[5]).toContain('Bia');
    expect(screen.queryByRole('status', { name: 'Carregando membros' })).toBeNull();
    // The read catches up: Bia stays once.
    lag.catchUp();
    const before = lag.reads();
    await waitFor(() => expect(lag.reads()).toBeGreaterThan(before), { timeout: 4000 });
    await waitFor(() => expect(names(screen.getByRole('list', { name: 'Membros da família' })).filter((n) => n.includes('Bia'))).toHaveLength(1));
  });

  it('[RF-APP-DADOS-006] C02 A lista já tinha itens: an adult invited by link is on the list as pending on the way back', async () => {
    const lag = laggingMembers();
    await renderFamily('/family', { state: lag.state, gateway: lag.gateway });
    const list = await screen.findByRole('list', { name: 'Membros da família' });
    await waitFor(() => expect(names(list).length).toBe(5));
    lag.behind();
    fireEvent.click(screen.getByRole('link', { name: 'Adicionar membro' }));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Bia' } });
    fireEvent.click(await button('Compartilhar convite'));
    fireEvent.click(await button('Fechar'));
    await waitFor(() => expect(names(screen.getByRole('list', { name: 'Membros da família' }))).toHaveLength(6));
    expect(names(screen.getByRole('list', { name: 'Membros da família' }))[5]).toContain('Bia');
  });
});
