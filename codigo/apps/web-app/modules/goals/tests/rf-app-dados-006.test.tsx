// @vitest-environment jsdom
// RF-APP-DADOS-006 (00-compartilhado, dados-e-conexao; RN-APP-DADOS-008, FL-APP-DADOS-03) on Objetivos: the goal just
// created is on the list the person goes back to, even while the read model lacks it.
import { QueryClient } from '@tanstack/react-query';
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MARINA } from '../src/adapters/outbound/fake-health-gateway.ts';
import { goalFromCreation, type Goal } from '../src/domain/health.ts';
import { goalReadBack, rememberCreatedGoal, withSavedGoals } from '../src/adapters/inbound/ui/state.ts';
import { renderGoals } from './harness.tsx';
import { click, type } from './steps.ts';

afterEach(cleanup);

const RUN = { memberId: MARINA, type: 'performance' as const, performanceName: 'Corrida', unit: 'km', title: 'Correr 5 km', initialValue: 2, targetValue: 5 };

/** Opens the empty list of Marina, with a read model that can lag behind CMD-CreateGoal. */
async function emptyList() {
  let lagging = false;
  let reads = 0;
  const harness = await renderGoals('/goals', {
    edit: (s) => (s.viewerMemberId = MARINA),
    gateway: (real) => ({
      listGoals: async (...args) => {
        reads++;
        return lagging ? [] : real.listGoals(...args);
      },
    }),
  });
  expect(await screen.findByText('Nenhum objetivo ainda')).toBeTruthy();
  return { ...harness, lag: (on: boolean) => (lagging = on), reads: () => reads };
}

async function createRun() {
  await click('Criar o primeiro objetivo');
  await click('Continuar');
  type('Valor de partida', '86');
  type('Alvo', '78');
  type('Nome do objetivo', 'Correr 5 km');
  await click('Criar objetivo');
}

describe('RF-APP-DADOS-006 Voltar de uma criação atualiza a tela de origem', () => {
  it('[RF-APP-DADOS-006] C01 Criar e voltar: the list shows "Correr 5 km" on the way back, without the empty state', async () => {
    await emptyList();
    await createRun();
    expect(await screen.findByRole('heading', { name: 'Objetivos', level: 1 })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Correr 5 km/ })).toBeTruthy();
    expect(screen.queryByText('Nenhum objetivo ainda')).toBeNull();
  });

  it('[RF-APP-DADOS-006] C01 Criar e voltar: rememberCreatedGoal puts the goal on the cached lists that show it', () => {
    const client = new QueryClient();
    client.setQueryData(['health-goals', 'goals', MARINA, 'all'], []);
    client.setQueryData(['health-goals', 'goals', MARINA, 'archived'], []);
    client.setQueryData(['health-goals', 'goals', 'm-guilherme', 'all'], []);
    rememberCreatedGoal(client, goalFromCreation(RUN, 'g-new', '2026-12-08T12:00:00Z'));
    expect(client.getQueryData<Goal[]>(['health-goals', 'goals', MARINA, 'all'])!.map((g) => g.title)).toEqual(['Correr 5 km']);
    expect(client.getQueryData<Goal[]>(['health-goals', 'goals', MARINA, 'archived'])).toEqual([]);
    expect(client.getQueryData<Goal[]>(['health-goals', 'goals', 'm-guilherme', 'all'])).toEqual([]);
  });

  it('[RF-APP-DADOS-006] C03 Voltar sem criar: canceling goes back to the list as it was, without reading again', async () => {
    const list = await emptyList();
    // As the app runs (createDefaultQueryClient): data read less than 30 s ago is not read again on the way back.
    list.queryClient.setDefaultOptions({ queries: { retry: false, staleTime: 30_000 } });
    const before = list.reads();
    await click('Criar o primeiro objetivo');
    (await screen.findByRole('link', { name: 'Voltar' })).click();
    expect(await screen.findByText('Nenhum objetivo ainda')).toBeTruthy();
    await new Promise((r) => setTimeout(r, 100));
    expect(list.reads()).toBe(before);
  });

  it('[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: the saved goal stays until the read catches up', async () => {
    const list = await emptyList();
    list.lag(true);
    await createRun();
    expect(await screen.findByRole('heading', { name: 'Objetivos', level: 1 })).toBeTruthy();
    // Reads after the command still lack the goal: it stays on the list, with what was just saved.
    const reads = list.reads();
    await waitFor(() => expect(list.reads()).toBeGreaterThan(reads), { timeout: 2500 });
    expect(screen.getByRole('link', { name: /Correr 5 km/ })).toBeTruthy();
    expect(screen.queryByText('Nenhum objetivo ainda')).toBeNull();
    // The read catches up: the goal shows once, as the service has it.
    list.lag(false);
    await waitFor(() => expect(list.reads()).toBeGreaterThan(reads + 1), { timeout: 4500 });
    await waitFor(() => expect(screen.getAllByRole('link', { name: /Correr 5 km/ })).toHaveLength(1));
  });

  it('[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: a read that has the goal ends the wait', () => {
    const client = new QueryClient();
    const saved = goalFromCreation(RUN, 'g-new', '2026-12-08T12:00:00Z');
    rememberCreatedGoal(client, saved);
    expect(withSavedGoals(client, MARINA, 'active', []).map((g) => g.goalId)).toEqual(['g-new']);
    expect(withSavedGoals(client, MARINA, 'completed', [])).toEqual([]);
    expect(goalReadBack(client, 'g-new')).toBe(false);
    const fromService = { ...saved, currentValue: 3 };
    expect(withSavedGoals(client, MARINA, undefined, [fromService])).toEqual([fromService]);
    expect(goalReadBack(client, 'g-new')).toBe(true);
    expect(withSavedGoals(client, MARINA, undefined, [])).toEqual([]);
  });

  it('[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: the goal as saved, at its start value', () => {
    const goal = goalFromCreation({ ...RUN, deadline: '2027-06-30' }, 'g-new', '2026-12-08T12:00:00Z');
    expect(goal).toMatchObject({ status: 'active', currentValue: 2, percentComplete: 0, remaining: 3, direction: 'increase', entryCount: 1, deadline: '2027-06-30' });
    expect(goalFromCreation({ ...RUN, initialValue: 86, targetValue: 78 }, 'g', '').direction).toBe('decrease');
  });
});
