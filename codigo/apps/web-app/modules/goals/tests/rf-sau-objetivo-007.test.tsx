// @vitest-environment jsdom
// RF-SAU-OBJETIVO-007 Gerenciar os objetivos de um dependente, on the web-app over the fake health gateway.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME, THEO } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click, type } from './steps.ts';

afterEach(cleanup);

const NOTICE = 'Antes de criar um objetivo para o Theo';

describe('RF-SAU-OBJETIVO-007 Gerenciar os objetivos de um dependente', () => {
  it('[RF-SAU-OBJETIVO-007] C01 Responsável cria o objetivo', async () => {
    const { state } = await renderGoals('/goals?member=m-theo');
    await click('Novo objetivo para o Theo');
    await click('Entendi');
    await click('Continuar');
    type('Valor de partida', '50');
    type('Alvo', '56');
    type('Nome do objetivo', 'Ganhar massa: 56 kg');
    await click('Criar objetivo');
    await waitFor(() => expect(state.goals.find((g) => g.title === 'Ganhar massa: 56 kg')).toMatchObject({ memberId: THEO, status: 'active' }));
    expect(state.entries.find((e) => e.memberId === THEO && e.value === 50)?.createdBy).toBe(GUILHERME);
  });

  it('[RF-SAU-OBJETIVO-007] C02 Aviso de saúde', async () => {
    await renderGoals('/goals?member=m-theo');
    expect(await screen.findByText(/Você é responsável por ele/)).toBeTruthy();
    await click('Novo objetivo para o Theo');
    const dialog = await screen.findByRole('dialog', { name: 'Antes de criar um objetivo para o Theo' });
    expect(within(dialog).getByText(/não substitui a orientação/)).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-007] C02 o aviso aparece ao editar e não se repete depois de "Entendi"', async () => {
    const { state } = await renderGoals('/goals/g-theo-swim?member=m-theo');
    await click('Mais ações');
    await click('Editar nome, alvo ou prazo', 'link');
    await screen.findByRole('dialog', { name: NOTICE });
    // "Cancelar" leaves the goal as it was, back on the list.
    await click('Cancelar');
    await click('Novo objetivo para o Theo');
    await screen.findByRole('dialog', { name: NOTICE });
    await click('Entendi');
    await screen.findByRole('radiogroup', { name: 'Tipo de objetivo' });
    await click('Voltar', 'link');
    // Accepted for Theo: neither another creation nor an edit asks again.
    await click('Novo objetivo para o Theo');
    await screen.findByRole('radiogroup', { name: 'Tipo de objetivo' });
    expect(screen.queryByRole('dialog')).toBeNull();
    await click('Voltar', 'link');
    await click(/Nadar 50 m/, 'link');
    await click('Mais ações');
    await click('Editar nome, alvo ou prazo', 'link');
    await screen.findByLabelText('Alvo');
    type('Alvo', '60');
    expect(screen.queryByRole('dialog')).toBeNull();
    await click('Salvar');
    await waitFor(() => expect(state.goals.find((g) => g.goalId === 'g-theo-swim')?.targetValue).toBe(60));
  });

  it('[RF-SAU-OBJETIVO-007] C02 o aviso aparece também ao criar a partir de uma medida', async () => {
    await renderGoals('/goals/new?member=m-theo&measure=body-weight');
    await screen.findByRole('dialog', { name: NOTICE });
    await click('Entendi');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByLabelText('Valor de partida')).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-007] C03 Dependente com conta vinculada', async () => {
    const { state } = await renderGoals('/goals/g-theo-swim/edit', { variant: 'theoViewer' });
    await screen.findByLabelText('Alvo');
    // The notice is the guardian's (DEC-643).
    expect(screen.queryByRole('dialog')).toBeNull();
    type('Alvo', '60');
    await click('Salvar');
    await waitFor(() => expect(state.goals.find((g) => g.goalId === 'g-theo-swim')?.targetValue).toBe(60));
    expect(await screen.findByText('Nadar 50 m contínuos')).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'De quem são os dados' })).toBeNull();
  });

  it('[RF-SAU-OBJETIVO-007] C03 Dependente com conta vinculada: com mais de uma pessoa, a escolha aparece', async () => {
    await renderGoals('/goals');
    expect(within(await screen.findByRole('group', { name: 'De quem são os dados' })).getAllByRole('link').length).toBeGreaterThan(1);
  });
});
