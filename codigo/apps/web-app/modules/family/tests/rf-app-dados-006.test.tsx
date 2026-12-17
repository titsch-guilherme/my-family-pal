// @vitest-environment jsdom
// RF-APP-DADOS-006 (00-compartilhado, dados-e-conexao; RN-APP-DADOS-008, FL-APP-DADOS-03; DadosEConexao `voltouDaCriacao`)
// on Família: the member just added is on the list on the way back, even while the read model still lacks it.
import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFamilyGateway, createFakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import { familyKeys, writeNewMember } from '../src/adapters/inbound/ui/state.ts';
import type { MemberItem } from '../src/domain/family.ts';
import type { FamilyGateway } from '../src/domain/family-gateway.ts';
import { NOW, button, member, renderFamily } from './harness.tsx';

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

  // E2E journey 00 of the web against dev (2026-12-17) failed now and then: the "De quem são" picker of Saúde kept the family read
  // before the dependent was added, or read it while the projection still lacked her.
  it('a query of another module that holds the members (meta.household) gets the new member after the person leaves Família', async () => {
    const lag = laggingMembers();
    const { queryClient } = await renderFamily('/family', { state: lag.state, gateway: lag.gateway });
    const members = { ...createFakeFamilyGateway(lag.state), ...lag.gateway };
    const picker = new QueryObserver(queryClient, {
      queryKey: ['health', 'household'],
      queryFn: async () => (await members.listMembers('f-1')).map((m) => m.displayName),
      staleTime: 60_000,
      meta: { household: true },
    });
    picker.subscribe(() => {})(); // Saúde visited before: the family is kept
    await waitFor(() => expect(queryClient.getQueryData(['health', 'household'])).toHaveLength(5));
    lag.behind();
    fireEvent.click(await screen.findByRole('link', { name: 'Adicionar membro' }));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Bia' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /É dependente/ }));
    fireEvent.click(await button('Adicionar à família'));
    await screen.findByText('Você controla tudo');
    cleanup(); // the person goes to Saúde, and the read model still lacks Bia for a while
    const leave = picker.subscribe(() => {});
    expect(picker.getCurrentResult().data).not.toContain('Bia');
    await new Promise((resolve) => setTimeout(resolve, 1500));
    expect(picker.getCurrentResult().data).not.toContain('Bia');
    lag.catchUp();
    await waitFor(() => expect(picker.getCurrentResult().data).toContain('Bia'), { timeout: 4000 });
    leave();
  }, 15_000);

  // Review of PR 264, finding 15: the reads go on for Saúde after Família caught up, and each one wrote the first name again.
  it('a change undone while the reads go on for Saúde does not come back', async () => {
    const state = createFakeState(() => NOW);
    const { queryClient } = await renderFamily('/family/members/m-guilherme', { state });
    const rename = async (name: string) => {
      fireEvent.click(await button('Editar nome'));
      fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: name } });
      fireEvent.click(await button('Salvar'));
      await waitFor(() => expect(member(state, 'm-guilherme')?.displayName).toBe(name));
      expect((await screen.findAllByText(`${name} (você)`)).length).toBeGreaterThan(0);
    };
    await rename('Gui');
    // Saúde opened for the first time in the session: its read already has the new name, so it never "changes".
    const leave = new QueryObserver(queryClient, { queryKey: ['health', 'household'], queryFn: async () => state.families.get('f-1')!.members.map((m) => m.memberId), staleTime: 60_000, meta: { household: true } }).subscribe(() => {});
    await new Promise((resolve) => setTimeout(resolve, 1500)); // the first read: Família caught up
    await rename('Guilherme');
    for (let i = 0; i < 24; i++) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      expect(screen.queryAllByText('Gui (você)')).toHaveLength(0);
    }
    leave();
  }, 20_000);

  it('[RF-APP-DADOS-006] C02 A lista já tinha itens: writeNewMember adds the member at the end of the cached list, once', () => {
    const client = new QueryClient();
    const item = (memberId: string, displayName: string): MemberItem => ({ memberId, displayName, kind: 'adult', role: 'member', status: 'active', hasLinkedAccount: true, isGuardianOf: false });
    const four = ['Guilherme', 'Marina', 'Pedro', 'Lia'].map((name, i) => item(`m-${i}`, name));
    client.setQueryData(familyKeys.members('f-1'), four);
    const bia: MemberItem = { memberId: 'm-bia', displayName: 'Bia', kind: 'dependent', role: null, status: 'active', hasLinkedAccount: false, isGuardianOf: true };
    writeNewMember(client, 'f-1', bia);
    writeNewMember(client, 'f-1', bia);
    expect(client.getQueryData<MemberItem[]>(familyKeys.members('f-1'))!.map((m) => m.displayName)).toEqual(['Guilherme', 'Marina', 'Pedro', 'Lia', 'Bia']);
    // A list never read stays unread: the screen reads it when it opens.
    writeNewMember(client, 'f-2', bia);
    expect(client.getQueryData(familyKeys.members('f-2'))).toBeUndefined();
  });
});
