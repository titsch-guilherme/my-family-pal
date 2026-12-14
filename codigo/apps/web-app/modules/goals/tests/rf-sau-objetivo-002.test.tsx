// @vitest-environment jsdom
// RF-SAU-OBJETIVO-002 Criar objetivo, on the web-app over the fake health gateway.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MARINA, toGoal } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click, pickDate, type } from './steps.ts';

afterEach(cleanup);

const goalOf = (state: Parameters<typeof toGoal>[0], title: string) => {
  const stored = state.goals.find((g) => g.title === title);
  return stored ? toGoal(state, stored) : undefined;
};

describe('RF-SAU-OBJETIVO-002 Criar objetivo', () => {
  it('[RF-SAU-OBJETIVO-002] C01 Objetivo de peso', async () => {
    const { state } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click('Continuar');
    type('Valor de partida', '86');
    type('Alvo', '78');
    pickDate('Prazo', '2027-06-30');
    expect((screen.getByLabelText('Nome do objetivo') as HTMLInputElement).value).toBe('Chegar a 78 kg');
    await click('Criar objetivo');
    await waitFor(() => expect(goalOf(state, 'Chegar a 78 kg' ) && state.goals.some((g) => g.memberId === MARINA)).toBe(true));
    const goal = state.goals.find((g) => g.memberId === MARINA)!;
    expect(goal.status).toBe('active');
    expect(goal.deadline).toBe('2027-06-30');
    const first = state.entries.filter((e) => e.memberId === MARINA);
    expect(first.map((e) => [e.value, e.date])).toEqual([[86, state.today]]);
  });

  it('[RF-SAU-OBJETIVO-002] C01 de volta à lista, o objetivo criado aparece mesmo com a leitura atrasada', async () => {
    // E2E journey 06 against dev (2026-12-14): the list read right after CMD-CreateGoal still said "Nenhum objetivo ainda".
    let behind = 0;
    await renderGoals('/goals', {
      edit: (s) => (s.viewerMemberId = MARINA),
      gateway: (real) => ({
        createGoal: async (...args) => {
          const created = await real.createGoal(...args);
          behind = 2;
          return created;
        },
        listGoals: async (...args) => (behind-- > 0 ? [] : real.listGoals(...args)),
      }),
    });
    await click('Criar o primeiro objetivo');
    await click('Continuar');
    type('Valor de partida', '86');
    type('Alvo', '78');
    await click('Criar objetivo');
    expect(await screen.findByRole('heading', { name: 'Objetivos', level: 1 })).toBeTruthy();
    expect(await screen.findByRole('link', { name: /Chegar a 78 kg/ }, { timeout: 4500 })).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-002] C02 Medida corporal', async () => {
    const { state } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click(/Medida corporal/, 'radio');
    await click('Continuar');
    await click(/^Cintura/, 'radio');
    await click('Continuar');
    type('Valor de partida', '96');
    type('Alvo', '86');
    expect((screen.getByLabelText('Nome do objetivo') as HTMLInputElement).value).toBe('Reduzir a cintura para 86 cm');
    await click('Criar objetivo');
    await waitFor(() => expect(state.goals.find((g) => g.memberId === MARINA)?.measureId).toBe('circumference-waist'));
    expect(state.goals.find((g) => g.memberId === MARINA)?.targetValue).toBe(86);
  });

  it('[RF-SAU-OBJETIVO-002] C03 Desempenho', async () => {
    const { state } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click(/^Desempenho/, 'radio');
    await click('Continuar');
    type('Nome do desempenho', 'Corrida 5 km');
    type('Unidade', 'min');
    type('Valor de partida', '36');
    type('Alvo', '28');
    await click('Criar objetivo');
    await waitFor(() => expect(state.goals.find((g) => g.memberId === MARINA)).toMatchObject({ type: 'performance', performanceName: 'Corrida 5 km', unit: 'min', targetValue: 28 }));
  });

  it('[RF-SAU-OBJETIVO-002] C04 Alvo igual ao valor atual', async () => {
    const { state } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click('Continuar');
    type('Valor de partida', '86');
    type('Alvo', '86');
    await click('Criar objetivo');
    expect(await screen.findByText('O alvo precisa ser diferente do valor de partida.')).toBeTruthy();
    expect(state.goals.some((g) => g.memberId === MARINA)).toBe(false);
  });

  it('[RF-SAU-OBJETIVO-002] C05 Dependente com conta vinculada', async () => {
    await renderGoals('/goals', { variant: 'theoViewer' });
    expect(await screen.findByText('Nadar 50 m contínuos')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Guilherme|Marina/ })).toBeNull();
    await click('Novo objetivo');
    expect(await screen.findByRole('heading', { name: 'Novo objetivo' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
