// @vitest-environment jsdom
// RF-APP-NAV-008 (00-compartilhado) C02 com RF-IDF-MEMBRO-005: a Lia, com a conta vinculada de dependente, vê em
// Família só os nomes dos membros e nenhuma ação, como no protótipo aprovado InicioDependente (estado `familia`).
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createFakeStateFor } from '../src/adapters/outbound/fake-family-gateway.ts';
import { dialog, NOW, renderFamily } from './harness.tsx';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => cleanup());

describe('RF-APP-NAV-008 Mesma navegação para o dependente', () => {
  it('[RF-APP-NAV-008] C02 a Lia vê só os nomes, sem convites pendentes nem ações de família', async () => {
    const state = createFakeStateFor('dependente', () => NOW);
    await renderFamily('/family', { state, as: state.currentUserId });
    const list = await screen.findByRole('list', { name: 'Membros da família' });
    expect(screen.getByText('Os adultos da família cuidam do seu perfil. Você vê só os nomes dos membros.')).toBeTruthy();
    const rows = await within(list).findAllByRole('listitem');
    expect(rows.map((r) => r.textContent)).toEqual([
      expect.stringContaining('GuilhermeAdministrador · seu responsável'),
      expect.stringContaining('MarinaMembro · seu responsável'),
      expect.stringContaining('Lia (você)Dependente · conta vinculada'),
    ]);
    // Só a própria Lia leva o Badge "Dependente"; os outros não têm selo de situação.
    expect(rows[0]!.querySelector('.mfp-badge')).toBeNull();
    expect(rows[1]!.querySelector('.mfp-badge')).toBeNull();
    expect(rows[2]!.querySelector('.mfp-badge')).not.toBeNull();
    expect(within(list).queryByText(/Pedro|Ana/)).toBeNull();
    expect(screen.queryByRole('link', { name: /Adicionar membro/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Renomear a família' })).toBeNull();
  });
});

describe('RF-IDF-AUTH-008 Sair da conta, para o dependente', () => {
  it('[RF-IDF-AUTH-008] C01 a Lia sai da conta pelo próprio perfil, sem excluir a conta nem sair da família', async () => {
    // RN-IDF-AUTH-010: dependente com conta vinculada não exclui a conta; RN-IDF-MEMBRO-007: não sai da família sozinho.
    const state = createFakeStateFor('dependente', () => NOW);
    const harness = await renderFamily('/family/members/m-lia1', { state, as: state.currentUserId });
    fireEvent.click(await screen.findByRole('button', { name: 'Sair da conta' }));
    const confirmDialog = await dialog();
    expect(screen.queryByRole('button', { name: /Excluir conta/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Sair da família/ })).toBeNull();
    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'Sair da conta' }));
    await waitFor(() => expect(harness.session.getSnapshot().status).toBe('anonymous'));
  });
});
