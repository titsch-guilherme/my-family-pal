// @vitest-environment jsdom
// RF-SAU-OBJETIVO-003 Ver andamento do objetivo, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { Goal } from '../src/domain/health.ts';
import { renderGoals } from './harness.tsx';
import { click } from './steps.ts';

afterEach(cleanup);

describe('RF-SAU-OBJETIVO-003 Ver andamento do objetivo', () => {
  it('[RF-SAU-OBJETIVO-003] C01 Andamento', async () => {
    await renderGoals('/goals/g-weight');
    expect(await screen.findByRole('heading', { name: 'Chegar a 78 kg' })).toBeTruthy();
    expect(screen.getByText('81,4 kg', { selector: 'dd, dd *' })).toBeTruthy();
    expect(screen.getByText('78 kg')).toBeTruthy();
    expect(screen.getByText('58% concluído')).toBeTruthy();
    expect(screen.getByText('3,4 kg')).toBeTruthy();
    expect(screen.getByRole('group', { name: /^Peso: de 85,4 kg em 13 out a 81,4 kg em 8 dez; alvo 78/ })).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-003] C01 Andamento: a lista e o detalhe usam o último registro mesmo com o objetivo projetado depois (DIV-216)', async () => {
    const stale = (g: Goal): Goal => (g.goalId === 'g-weight' ? { ...g, currentValue: 85.4, percentComplete: 0, remaining: 7.4 } : g);
    await renderGoals('/goals', {
      gateway: (real) => ({
        listGoals: async (...args) => (await real.listGoals(...args)).map(stale),
        getGoal: async (...args) => stale(await real.getGoal(...args)),
      }),
    });
    const card = (await screen.findByText('Chegar a 78 kg')).closest<HTMLElement>('.mfp-goals-card')!;
    expect(card.querySelector('.mfp-goals-card__now')?.textContent).toBe('81,4kg');
    expect(within(card).getByText('58% concluído')).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-003] C01 Andamento: a partida de outro objetivo da medida só entra na lista se o serviço diz que conta (RN-SAU-PROGRESSO-008, DIV-2336)', async () => {
    const listed = async (goalIds?: readonly string[]) => {
      await renderGoals('/goals', {
        gateway: (real) => ({
          getProgressHistory: async (query, call) => {
            const { items, ...rest } = await real.getProgressHistory(query, call);
            const weight = items.find((e) => e.measureId === 'body-weight')!;
            return { ...rest, items: [...items, { ...weight, entryId: 'e-other-start', value: 80, date: '2026-12-08', createdAt: '2026-12-08T23:00:00Z', isGoalInitial: true, ...(goalIds ? { goalIds } : {}) }] };
          },
        }),
      });
      const card = (await screen.findByText('Chegar a 78 kg')).closest<HTMLElement>('.mfp-goals-card')!;
      const now = card.querySelector('.mfp-goals-card__now')?.textContent;
      cleanup();
      return now;
    };
    expect(await listed(['g-other'])).toBe('81,4kg');
    expect(await listed(['g-other', 'g-weight'])).toBe('80,0kg');
    // An older service does not say it: the newest entry of the measure, as before.
    expect(await listed()).toBe('80,0kg');
  });

  it('[RF-SAU-OBJETIVO-003] C02 Alvo ultrapassado', async () => {
    await renderGoals('/goals');
    const card = (await screen.findByText('Nadar 2 km contínuos')).closest('button')!;
    expect(within(card).getByText('100% concluído')).toBeTruthy();
    fireEvent.click(card);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'Concluir objetivo' })).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-003] C03 Prazo', async () => {
    await renderGoals('/goals/g-weight');
    expect(await screen.findByText('31 mar')).toBeTruthy();
    expect(screen.getByText('faltam 113 dias')).toBeTruthy();
  });
});
