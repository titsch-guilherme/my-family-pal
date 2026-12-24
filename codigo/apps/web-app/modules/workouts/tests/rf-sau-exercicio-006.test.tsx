// @vitest-environment jsdom
// RF-SAU-EXERCICIO-006 — Recordes pessoais.
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { sessionsAt } from '../src/adapters/outbound/fake-session-gateway.ts';
import { lastSession, personalRecords, previousBest } from '../src/domain/exercises.ts';
import type { ExerciseHistoryItem, ExerciseSummary } from '../src/domain/workouts.ts';
import { renderWorkouts } from './harness.tsx';
import { click, heading, open, sessionOf, settle, type } from './session-helpers.ts';

afterEach(cleanup);

const squat: ExerciseSummary = { exerciseId: 'back-squat', origin: 'base', name: 'Agachamento livre', primaryMuscles: ['quadriceps'], equipment: 'barbell', logType: 'weight_reps' };
const item = (id: string, day: string, loadKg: number, reps: number): ExerciseHistoryItem => ({
  sessionId: id, performedAt: `2026-12-${day}T07:00:00.000Z`, workoutName: 'Pernas 1', sets: [{ setIndex: 0, loadKg, reps }], estimatedOneRepMaxKg: null, volumeKg: loadKg * reps,
});

describe('RF-SAU-EXERCICIO-006', () => {
  it('[RF-SAU-EXERCICIO-006] C01 Recorde na sessão', () => {
    const before = personalRecords(squat, [item('z', '01', 80, 6), item('a', '04', 80, 6)]);
    const after = personalRecords(squat, [item('b', '08', 85, 6), item('a', '04', 80, 6), item('z', '01', 80, 6)]);
    expect(before.find((r) => r.kind === 'max_load')?.value).toBe(80);
    const heaviest = after.find((r) => r.kind === 'max_load');
    expect(heaviest).toMatchObject({ value: 85, sessionId: 'b' });
  });

  it('[RF-SAU-EXERCICIO-006] C01 Recorde na sessão: fica com quem chegou primeiro, com qualquer fuso na data', () => {
    // 23:30 at -05:00 is 04:30 UTC of the next day: later than 01:00 UTC, though its text comes before.
    const first = { ...item('first', '09', 85, 6), performedAt: '2026-12-09T01:00:00Z' };
    const second = { ...item('second', '08', 85, 6), performedAt: '2026-12-08T23:30:00-05:00' };
    expect(personalRecords(squat, [second, first]).find((r) => r.kind === 'max_load')?.sessionId).toBe('first');
    expect(lastSession([first, second], Date.parse('2026-12-10T00:00:00Z'))?.sessionId).toBe('second');
  });

  it('[RF-SAU-EXERCICIO-006] C02 Lista de recordes', async () => {
    await renderWorkouts('/workouts/exercises/dumbbell-pullover/history');
    expect(await screen.findByRole('heading', { name: 'Recordes' })).toBeTruthy();
    for (const label of ['Maior carga', '1RM estimado', 'Mais repetições', 'Maior volume']) expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    expect(screen.getByText('19,5 kg')).toBeTruthy();
    expect(screen.getByText('com 14 kg · 2/12')).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-006] C03 Primeira vez não é recorde', () => {
    const records = personalRecords(squat, [item('a', '01', 80, 6)]);
    // The first session sets the baseline: nothing is a record yet.
    expect(records).toEqual([]);
  });

  it('[RF-SAU-EXERCICIO-006] C01 Recorde na sessão: a série ganha o selo e o resumo conta 1 recorde', async () => {
    // The best load of "Pullover com halter" is 14 kg.
    await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    const before = screen.queryAllByText('Recorde').length;
    type('Carga da série 1', '16,5');
    await click('Registrar série 1');
    expect(await screen.findByRole('button', { name: 'Corrigir série 1' })).toBeTruthy();
    expect(screen.getAllByText('Recorde')).toHaveLength(before + 1);
    await click('Última página: resumo do treino');
    await heading(/Resumo do treino|Treino concluído/);
    expect(screen.getByRole('button', { name: 'Corrigir a série 1: 16,5 kg × 12' }).closest('tr, [role=row]')!.textContent).toContain('Recorde');
  });

  it('[RF-SAU-EXERCICIO-006] C03 Primeira vez não é recorde: nenhuma série ganha o selo', async () => {
    const fake = await open('/workouts/session?state=serie', {
      edit: (f) => {
        const s = sessionOf(f);
        f.state.session.sessions.set(s.memberId, { ...s, exercises: s.exercises.map(({ best: _best, ...e }) => e) });
        f.state.session.history.set('dumbbell-pullover', []);
      },
    });
    await heading('Pullover com halter');
    type('Carga da série 1', '40');
    await click('Registrar série 1');
    expect(await screen.findByRole('button', { name: 'Corrigir série 1' })).toBeTruthy();
    expect(sessionOf(fake).exercises[3]!.best).toBeUndefined();
    expect(screen.queryByText('Recorde')).toBeNull();
  });

  it('[RF-SAU-EXERCICIO-006] C01 Recorde na sessão: vale já na segunda sessão, quando o serviço ainda não tem recorde nenhum', async () => {
    // ListPersonalRecords only has what a second or later session beat: after one session it answers nothing.
    await open('/workouts/session?state=serie', {
      edit: (f) => {
        const s = sessionOf(f);
        f.state.session.sessions.set(s.memberId, { ...s, exercises: s.exercises.map(({ best: _best, ...e }) => e) });
        f.state.session.history.set('dumbbell-pullover', sessionsAt(14, [12, 12]));
      },
    });
    await heading('Pullover com halter');
    await settle();
    type('Carga da série 1', '14');
    await click('Registrar série 1');
    expect(await screen.findByRole('button', { name: 'Corrigir série 1' })).toBeTruthy();
    expect(screen.queryByText('Recorde')).toBeNull();
    type('Carga da série 2', '16,5');
    await click('Registrar série 2');
    expect(await screen.findByRole('button', { name: 'Corrigir série 2' })).toBeTruthy();
    expect(screen.getAllByText('Recorde')).toHaveLength(1);
  });

  it('[RF-SAU-EXERCICIO-006] C01 the marks to beat come from every finished session', () => {
    expect(previousBest([])).toBeNull();
    expect(previousBest([item('b', '04', 80, 6), item('a', '01', 60, 12)])).toMatchObject({ loadKg: 80, reps: 12 });
  });
});
