// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, dialog, member, renderFamily } from './harness.tsx';

afterEach(cleanup);

describe('RF-IDF-MEMBRO-001 Adicionar dependente', () => {
  it('[RF-IDF-MEMBRO-001] C01 marcar "É dependente" mostra o aviso e cria o perfil', async () => {
    const { state } = await renderFamily('/family/add');
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Theo' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /É dependente/ }));
    expect(screen.getByText('Dados de dependentes')).toBeTruthy();
    fireEvent.click(await button('Adicionar à família'));
    await screen.findByText('Você controla tudo');
    const theo = [...state.families.get('f-1')!.members].find((m) => m.displayName === 'Theo');
    expect(theo?.kind).toBe('dependent');
  });
});

describe('RF-LND-LEGAL-001 Política de privacidade', () => {
  it('[RF-LND-LEGAL-001] C02 o aviso de dependente leva à seção #dependents da política', async () => {
    await renderFamily('/family/add');
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Theo' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /É dependente/ }));
    expect(screen.getByRole('link', { name: 'Política de privacidade' }).getAttribute('href')).toBe('/pt-br/privacy/#dependents');
  });
});

describe('RF-IDF-MEMBRO-002 Perfil do dependente', () => {
  it('[RF-IDF-MEMBRO-002] C01 responsável vê o que gerencia e a conta opcional', async () => {
    await renderFamily('/family/members/m-lia1');
    expect(await screen.findByText('Você controla tudo')).toBeTruthy();
    expect(screen.getByText('Sem conta')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Compartilhar convite de vínculo/ })).toBeTruthy();
  });

  it('[RF-IDF-MEMBRO-002] C02 adulto sem papel de administrador não vê ações do dependente', async () => {
    await renderFamily('/family/members/m-lia1', { as: 'u-marina' });
    await screen.findAllByText('Menor de idade');
    expect(screen.queryByRole('button', { name: 'Remover da família' })).toBeNull();
  });
});

describe('RF-IDF-MEMBRO-006/-007 Conta do dependente', () => {
  const linked = async () => {
    const harness = await renderFamily('/family/members/m-lia1');
    return harness;
  };

  it('[RF-IDF-MEMBRO-006] C01 desvincula a conta Google', async () => {
    const { createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const state = createFakeState(() => new Date('2026-12-09T12:00:00Z'));
    state.users.set('u-lia', { userId: 'u-lia', name: 'Lia', email: 'lia@example.test', familyId: 'f-1' });
    state.families.get('f-1')!.members.find((m) => m.memberId === 'm-lia1')!.userId = 'u-lia';
    await renderFamily('/family/members/m-lia1', { state });
    fireEvent.click(await button('Desvincular'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Desvincular' }));
    await waitFor(() => expect(member(state, 'm-lia1')?.userId).toBeUndefined());
    void linked;
  });

  it('[RF-IDF-MEMBRO-007] C02 sem conta vinculada não dá para converter em adulto', async () => {
    await renderFamily('/family/members/m-lia1');
    await screen.findByText('Você controla tudo');
    expect(screen.queryByRole('button', { name: 'Converter em perfil adulto' })).toBeNull();
    expect(screen.getByText(/vincule uma conta Google antes/)).toBeTruthy();
  });

  it('[RF-IDF-MEMBRO-007] C01 converte dependente com conta em adulto', async () => {
    const { createFakeState } = await import('../src/adapters/outbound/fake-family-gateway.ts');
    const state = createFakeState(() => new Date('2026-12-09T12:00:00Z'));
    state.users.set('u-lia', { userId: 'u-lia', name: 'Lia', email: 'lia@example.test', familyId: 'f-1' });
    state.families.get('f-1')!.members.find((m) => m.memberId === 'm-lia1')!.userId = 'u-lia';
    await renderFamily('/family/members/m-lia1', { state });
    fireEvent.click(await button('Converter em perfil adulto'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Converter em adulto' }));
    await waitFor(() => expect(member(state, 'm-lia1')?.kind).toBe('adult'));
  });
});

describe('RF-IDF-FAMILIA-007 Remover dependente', () => {
  it('[RF-IDF-FAMILIA-007] C01 remove e exclui o perfil do dependente', async () => {
    const { state } = await renderFamily('/family/members/m-lia1');
    fireEvent.click(await button('Remover da família'));
    fireEvent.click(within(await dialog()).getByRole('button', { name: 'Remover e excluir' }));
    await waitFor(() => expect(member(state, 'm-lia1')).toBeUndefined());
  });
});

describe('RF-IDF-MEMBRO-008 Perfil de membro adulto', () => {
  it('[RF-IDF-MEMBRO-008] C01 o próprio perfil mostra e-mail, papel, status e família', async () => {
    await renderFamily('/family/members/m-guilherme');
    expect(await screen.findByText('Seu perfil')).toBeTruthy();
    expect(screen.getByText('guilherme@exemplo.com')).toBeTruthy();
    expect(screen.getAllByText('Família de Guilherme').length).toBeGreaterThan(0);
  });

  it('[RF-IDF-MEMBRO-008] C02 perfil de outro adulto não mostra o e-mail', async () => {
    await renderFamily('/family/members/m-marina1');
    await screen.findByText(/Os adultos da família veem/);
    expect(screen.queryByText('marina@example.test')).toBeNull();
  });
});

describe('RF-IDF-MEMBRO-009 Editar nome de exibição', () => {
  it('[RF-IDF-MEMBRO-009] C01 edita o próprio nome', async () => {
    const { state } = await renderFamily('/family/members/m-guilherme');
    fireEvent.click(await button('Editar nome'));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Gui' } });
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(member(state, 'm-guilherme')?.displayName).toBe('Gui'));
  });
});

describe('RF-IDF-MEMBRO-010 Ações conforme papel', () => {
  it('[RF-IDF-MEMBRO-010] C01 membro sem papel de administrador não vê ações sobre outros adultos', async () => {
    await renderFamily('/family/members/m-guilherme', { as: 'u-marina' });
    await screen.findByText(/Os adultos da família veem/);
    expect(screen.queryByRole('button', { name: /administrador/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Remover da família' })).toBeNull();
  });
});
