// @vitest-environment jsdom
// RF-SAU-EXECUCAO-011 Pausar e retomar o treino, on the web-app over the fake gateways (rules in session-rules.test.ts).
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, heading, open, sessionOf } from './session-helpers.ts';

afterEach(cleanup);

const MIN = 60_000;

describe('RF-SAU-EXECUCAO-011 Pausar e retomar o treino', () => {
  it('[RF-SAU-EXECUCAO-011] C01 Pausar o treino', async () => {
    const fake = await open('/workouts/session?state=descanso', { edit: (f) => (f.state.household.now += 18_000) });
    await heading('Pullover com halter');
    await click('Pausar o treino');
    expect((await screen.findByRole('button', { name: 'Retomar o treino' })).textContent).toBe('Em pausa · 32:32');
    expect(screen.getByText('Treino em pausa')).toBeTruthy();
    expect(screen.getByRole('timer', { name: 'Descanso em pausa em 40 segundos' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Retomar' })).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).pausedAt).toBeTruthy());
  });

  it('[RF-SAU-EXECUCAO-011] C02 Retomar', async () => {
    const fake = await open('/workouts/session?state=pausado');
    await heading('Pullover com halter');
    fake.state.household.now += 10 * MIN;
    await click('Retomar o treino');
    expect((await screen.findByRole('button', { name: 'Pausar o treino' })).textContent).toBe('32:14 de treino');
    expect(screen.getByRole('timer', { name: 'Descanso: faltam 40 segundos' })).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake)).toMatchObject({ pausedSeconds: 600, pausedAt: null }));
  });

  it('[RF-SAU-EXECUCAO-011] C02 Retomar registrando uma série', async () => {
    const fake = await open('/workouts/session?state=pausado');
    await heading('Pullover com halter');
    fake.state.household.now += 10 * MIN;
    await click('Registrar série 2');
    expect((await screen.findByRole('button', { name: 'Pausar o treino' })).textContent).toBe('32:14 de treino');
    await waitFor(() => expect(sessionOf(fake)).toMatchObject({ pausedSeconds: 600, pausedAt: null }));
  });
});
