// @vitest-environment jsdom
// RF-SAU-PROGRESSO-002 Ver histórico e gráfico de progresso, on the web-app over the fake health gateway.
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { MARINA } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click } from './steps.ts';

afterEach(cleanup);

describe('RF-SAU-PROGRESSO-002 Ver histórico e gráfico de progresso', () => {
  it('[RF-SAU-PROGRESSO-002] C01 Gráfico', async () => {
    await renderGoals('/goals/g-weight');
    await click('Tudo');
    const chart = await screen.findByRole('group', { name: /^Peso: de 86,0 kg em 6 out a 81,4 kg em 8 dez; alvo 78,0 kg/ });
    const points = within(chart).getAllByRole('button').map((p) => p.getAttribute('aria-label'));
    expect(points[0]).toBe('6 out: 86,0 kg');
    expect(points[points.length - 1]).toBe('8 dez: 81,4 kg');
    expect(points.length).toBe(10);
    expect(screen.getByText('Alvo 78,0 kg')).toBeTruthy();
  });

  it('[RF-SAU-PROGRESSO-002] C02 Lista', async () => {
    await renderGoals('/goals/g-weight');
    await click('Ver os 10 registros');
    const list = await screen.findByRole('list', { name: 'Registros' });
    expect(within(list).getByText('1 dez · registrado por Marina')).toBeTruthy();
    expect(within(list).getByText('17 nov · nota: depois do feriado')).toBeTruthy();
    expect(within(list).getByText('Hoje, 8 dez')).toBeTruthy();
    expect(within(list).getAllByRole('button')).toHaveLength(10);
  });

  it('[RF-SAU-PROGRESSO-002] C02 Lista: the team of the product as the author (RN-BKO-API-004)', async () => {
    await renderGoals('/goals/g-weight', { edit: (s) => (s.entries = s.entries.map((e) => (e.createdBy === MARINA ? { ...e, createdBy: 'Equipe My Family Pal' } : e))) });
    await click('Ver os 10 registros');
    expect(await screen.findByText('1 dez · registrado por Equipe My Family Pal')).toBeTruthy();
  });

  it('[RF-SAU-PROGRESSO-002] C02 Lista: no author, and not his id, when who recorded is no longer in the family', async () => {
    await renderGoals('/goals/g-weight', { edit: (s) => (s.entries = s.entries.map((e) => (e.createdBy === MARINA ? { ...e, createdBy: '01JEYQ8Z3N4T5V6W7X8Y9ZABCD' } : e))) });
    await click('Ver os 10 registros');
    expect(await screen.findByText('1 dez')).toBeTruthy();
    expect(screen.queryByText(/registrado por/)).toBeNull();
  });

  it('[RF-SAU-PROGRESSO-002] C03 Poucos dados', async () => {
    await renderGoals('/goals/g-weight', { variant: 'singleWeight' });
    expect(await screen.findByText('Registre mais valores para ver a evolução')).toBeTruthy();
    expect(screen.getByRole('group', { name: /^Peso: um registro, 85,4 kg em 8 dez/ })).toBeTruthy();
  });
});
