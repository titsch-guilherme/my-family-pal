// @vitest-environment jsdom
// RF-SAU-EXECUCAO-011 Pausar e retomar o treino: the rules and the web-app over the fake gateways.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { elapsedMs, pauseWorkout, restLeftMs, resumeWorkout, toggleRest } from '../src/domain/session-pause.ts';
import { summarize } from '../src/domain/session.ts';
import { createFakeSessionState } from '../src/adapters/outbound/fake-session-gateway.ts';
import { GUILHERME, NOW } from '../src/adapters/outbound/fake-household.ts';
import { click, heading, open, sessionOf } from './session-helpers.ts';

afterEach(cleanup);

const MIN = 60_000;
const CLOCK = (32 * 60 + 14) * 1000;
const running = () => ({ ...createFakeSessionState('descanso').sessions.get(GUILHERME)!, rest: { endsAt: NOW + 40_000, totalSeconds: 60, exercise: 3 } });

describe('RF-SAU-EXECUCAO-011 Pausar e retomar o treino', () => {
  it('[RF-SAU-EXECUCAO-011] C01 Pausar o treino: os dois relógios param (regra)', () => {
    const paused = pauseWorkout(running(), NOW);
    expect(elapsedMs(paused, NOW + 10 * MIN)).toBe(CLOCK);
    expect(restLeftMs(paused.rest!, NOW + 10 * MIN)).toBe(40_000);
    // Already paused: the start of the pause does not move.
    expect(pauseWorkout(paused, NOW + MIN)).toBe(paused);
  });

  it('[RF-SAU-EXECUCAO-011] C02 Retomar: a pausa não entra na duração (regra)', () => {
    const resumed = resumeWorkout(pauseWorkout(running(), NOW), NOW + 10 * MIN);
    expect(resumed).toMatchObject({ pausedSeconds: 600, pausedAt: null });
    expect(elapsedMs(resumed, NOW + 10 * MIN)).toBe(CLOCK);
    expect(restLeftMs(resumed.rest!, NOW + 10 * MIN)).toBe(40_000);
    expect(summarize(resumed, NOW + 10 * MIN).durationMinutes).toBe(32);
    // Saved while still paused: the pause running is out too.
    expect(summarize(pauseWorkout(running(), NOW), NOW + 10 * MIN).durationMinutes).toBe(32);
  });

  it('[RF-SAU-EXECUCAO-011] C02 Retomar: o descanso pausado à parte continua em pausa (regra)', () => {
    const rest = toggleRest(running(), NOW);
    const resumed = resumeWorkout(pauseWorkout(rest, NOW), NOW + MIN);
    expect(resumed.rest?.paused).toEqual({ leftMs: 40_000, by: 'rest' });
    // "Retomar" in the rest panel of a paused workout resumes both.
    const both = toggleRest(pauseWorkout(running(), NOW), NOW + MIN);
    expect(both.pausedAt).toBeNull();
    expect(both.rest).toMatchObject({ endsAt: NOW + MIN + 40_000 });
    expect(both.rest?.paused).toBeUndefined();
  });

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
