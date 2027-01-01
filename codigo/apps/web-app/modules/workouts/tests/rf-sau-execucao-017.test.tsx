// @vitest-environment jsdom
// RF-SAU-EXECUCAO-017 Atualizar o treino pelo resumo de um treino já salvo, on the web-app over the fake gateways and
// over the HTTP adapter.
import { HttpError } from '@mfp/web-networking';
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME, THEO } from '../src/adapters/outbound/fake-household.ts';
import { savedSession } from '../src/adapters/outbound/fake-session-gateway.ts';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';
import type { FakeWorkouts } from '../src/di/local-adapters.local.ts';
import { setsOfRecords, type SavedSession } from '../src/domain/session.ts';
import { expectCommandsFollowContract, recordingHttp } from './health-contract.ts';
import { click, heading, open, type } from './session-helpers.ts';

afterEach(cleanup);

const PAGE = '/workouts/session/summary?session=S-9';
const UPDATE = /Atualizar o treino com essas mudanças/;
const LOADS = 'Usar as cargas de hoje como alvo';
/** Opens the summary of a workout the assistant saved; `change` is what this scenario has of its own. */
const openSaved = (variant = 'jaSalvo', change: Partial<SavedSession> = {}, edit: (fake: FakeWorkouts) => void = () => {}) =>
  open(PAGE, {
    edit: (fake) => {
      fake.state.session.saved.set('S-9', { ...savedSession(variant), sessionId: 'S-9', ...change });
      edit(fake);
    },
  });
const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement;

describe('RF-SAU-EXECUCAO-017 Atualizar o treino pelo resumo de um treino já salvo', () => {
  it('[RF-SAU-EXECUCAO-017] C01 Abrir o resumo do treino salvo', async () => {
    await openSaved();
    await heading('Treino concluído');
    for (const text of ['58 min', '6.748 kg', '21', 'Músculos trabalhados', '7 exercícios']) expect(screen.getAllByText(text).length, text).toBeGreaterThan(0);
    expect(screen.getAllByText('Recorde')).toHaveLength(2);
    expect(screen.getByText('Troca só de hoje: no treino é “Remada curvada com barra”')).toBeTruthy();
    // Only for reading: neither saved, discarded nor corrected here.
    for (const name of ['Salvar treino', 'Descartar treino', /Corrigir série/]) expect(screen.queryByRole('button', { name })).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-017][RF-SAU-EXECUCAO-006] EXECUCAO-017 C01 e EXECUCAO-006 C02 a nota geral aparece só para leitura, e sem nota não há cartão', async () => {
    await openSaved('jaSalvo', { note: 'Dormi mal.\nO ombro incomodou.' });
    expect(await screen.findByRole('heading', { level: 2, name: 'Nota do treino' })).toBeTruthy();
    expect(screen.getByText(/Dormi mal\.\s+O ombro incomodou\./)).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
    cleanup();
    const { note: _n, ...without } = savedSession('jaSalvo');
    await openSaved('jaSalvoAtualizado', { ...without, sessionId: 'S-9', note: ' ' });
    await heading('Treino concluído');
    expect(screen.queryByText('Nota do treino')).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-017] C02 Levar as mudanças para o treino', async () => {
    const fake = await openSaved();
    await click(UPDATE, 'checkbox');
    expect(screen.getByText('Remada curvada com barra vira Remada baixa no cabo em “Puxar 1”')).toBeTruthy();
    await click('Atualizar treino');
    expect(await screen.findByText('Treino atualizado.')).toBeTruthy();
    expect(fake.state.session.taken).toEqual([{ sessionId: 'S-9', take: { updateWorkout: true } }]);
    await waitFor(() => expect(screen.queryByText('Levar para o treino')).toBeNull());
    expect(screen.queryByRole('button', { name: 'Atualizar treino' })).toBeNull();
    // The workout now has today's exercise.
    expect(screen.queryByText(/Troca só de hoje/)).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-017] C03 Usar as cargas de hoje', async () => {
    const fake = await openSaved();
    await click(LOADS, 'checkbox');
    await click('Atualizar treino');
    await waitFor(() => expect(fake.state.session.taken).toEqual([{ sessionId: 'S-9', take: { useTodayLoadsAsTargets: true } }]));
  });

  it('[RF-SAU-EXECUCAO-017] C04 Nenhuma opção marcada', async () => {
    await openSaved();
    await heading('Treino concluído');
    for (const name of [UPDATE, LOADS]) expect((screen.getByRole('checkbox', { name }) as HTMLInputElement).checked).toBe(false);
    expect(button('Atualizar treino').disabled).toBe(true);
    await click(UPDATE, 'checkbox');
    expect(button('Atualizar treino').disabled).toBe(false);
    await click(UPDATE, 'checkbox');
    expect(button('Atualizar treino').disabled).toBe(true);
  });

  it('[RF-SAU-EXECUCAO-017] C05 Nada a levar', async () => {
    await openSaved('jaSalvo', { changes: null });
    await heading('Treino concluído');
    expect(screen.queryByText('Levar para o treino')).toBeNull();
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Atualizar treino' })).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-017] C05 Nada a levar: só as cargas mudaram', async () => {
    await openSaved('jaSalvo', { changes: { swaps: [], added: [], setCounts: [], rests: [], supersets: [], supersetsUndone: [], reordered: false, other: false, loadsDiffer: true } });
    await heading('Treino concluído');
    expect(screen.queryByRole('checkbox', { name: UPDATE })).toBeNull();
    expect(screen.getByRole('checkbox', { name: LOADS })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-017] C09 Linhas do que muda no treino salvo', async () => {
    await openSaved('jaSalvo', {
      changes: { swaps: [], added: ['Prancha'], setCounts: [{ name: 'Pullover com halter', count: 1 }], rests: [], supersets: [], supersetsUndone: [['Rosca direta', 'Tríceps corda']], reordered: true, other: true, loadsDiffer: false },
    });
    await heading('Treino concluído');
    const lines = [...screen.getByRole('checkbox', { name: UPDATE }).closest('label')!.querySelectorAll('.mfp-rs-change')].map((x) => x.textContent);
    expect(lines).toEqual(['Prancha entra em “Puxar 1”', 'Pullover com halter · 1 série', 'Superset desfeito · Rosca direta e Tríceps corda', 'Nova ordem dos exercícios']);
  });

  it('[RF-SAU-EXECUCAO-017] C06 O treino mudou depois', async () => {
    const fake = await openSaved('jaSalvo', {}, (f) => f.state.session.changedLater.add('S-9'));
    await click(UPDATE, 'checkbox');
    await click('Atualizar treino');
    expect(await screen.findByText('O treino mudou depois que esta sessão começou. Nada foi atualizado.')).toBeTruthy();
    expect(fake.state.session.taken).toEqual([]);
    expect(screen.queryByText('Levar para o treino')).toBeNull();
    expect(screen.getByText(/Troca só de hoje/)).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-017] C07 Treino livre', async () => {
    const fake = await openSaved('jaSalvoLivre');
    await heading('Treino concluído');
    expect(button('Salvar treino novo').disabled).toBe(true);
    await click(/Salvar como treino novo/, 'checkbox');
    type('Nome do treino', ' ');
    expect(button('Salvar treino novo').disabled).toBe(true);
    type('Nome do treino', 'Peito rápido');
    await click('Salvar treino novo');
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Salvar treino novo' })).toBeNull());
    expect(fake.state.session.taken).toEqual([{ sessionId: 'S-9', take: { saveAsNewWorkoutName: 'Peito rápido' } }]);
    expect((await fake.library.listWorkouts(GUILHERME)).filter((w) => w.name === 'Peito rápido')).toHaveLength(1);
  });

  it('[RF-SAU-EXECUCAO-017] C08 Resumo de um dependente', async () => {
    const fake = await openSaved('jaSalvo', { memberId: THEO, workoutName: 'Corpo todo A' });
    await heading('Treino concluído');
    // Whoever leads the workout reads it, and "Voltar" without a previous page goes to the plan of the dependent.
    expect(screen.getByText('Mandou bem, Guilherme. Você bateu 2 recordes hoje.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Voltar' }).getAttribute('href')).toContain(`member=${THEO}`);
    await click(UPDATE, 'checkbox');
    await click('Atualizar treino');
    await waitFor(() => expect(fake.state.session.taken).toHaveLength(1));
  });

  it('[RF-SAU-EXECUCAO-017] C02 falha do serviço: as opções continuam, para tentar de novo', async () => {
    await openSaved('jaSalvo', {}, (f) => ((f.session as { takeToWorkout: unknown }).takeToWorkout = async () => Promise.reject(new Error('down'))));
    await click(UPDATE, 'checkbox');
    await click('Atualizar treino');
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(button('Atualizar treino').disabled).toBe(false);
  });
});

describe('RF-SAU-EXECUCAO-017 no serviço de saúde', () => {
  const at = '2026-12-08T12:50:00Z';
  const summary = {
    sessionId: 'S-9', memberId: 'm-1', workoutName: 'Puxar 1', performedAt: at, durationMinutes: 48, setCount: 2, volumeKg: 760, musclesPrimary: ['back'], musclesSecondary: [],
    records: [{ exerciseId: 'one-arm-dumbbell-row', kind: 'max_load' }, { exerciseId: 'one-arm-dumbbell-row', kind: 'max_volume' }],
    exercises: [{ exerciseId: 'one-arm-dumbbell-row', restSeconds: 60, supersetGroup: null, sets: [{ setIndex: 1, reps: 10, loadKg: 20, completedAt: at }, { setIndex: 0, reps: 10, loadKg: 18, completedAt: at }] }],
    workoutChanges: { swaps: [{ from: 'Remada curvada com barra', to: 'Remada unilateral com halter' }], rests: [{ exerciseName: 'Remada unilateral com halter', restSeconds: 60 }], supersets: [], other: false, loadsDiffer: true },
  };
  const gatewayOver = (answers: Record<string, unknown>) => {
    const recorded = recordingHttp({
      GetMyContext: { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } },
      ListFamilyMembers: { items: [{ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' }], nextToken: null },
      GetExercise: { exerciseId: 'one-arm-dumbbell-row', name: 'Remada unilateral com halter', primaryMuscles: ['back'], secondaryMuscles: [], equipment: 'dumbbell', logType: 'weight_reps' },
      ...answers,
    });
    return { ...recorded, gateway: createHttpSessionGateway(recorded.http, createHttpHousehold(recorded.http)) };
  };

  it('[RF-SAU-EXECUCAO-017] C01 Abrir o resumo do treino salvo: lê o resumo do serviço', async () => {
    const { gateway } = gatewayOver({ GetWorkoutSessionSummary: summary });
    const saved = await gateway.getSavedSession('S-9');
    // The mark goes to the heaviest set; the volume of the exercise is of no single set.
    expect(saved.summary).toMatchObject({ durationMinutes: 48, volumeKg: 760, recordCount: 1, exercises: [{ records: [1], swappedFrom: { exerciseName: 'Remada curvada com barra' } }] });
    expect(saved.changes).toMatchObject({ rests: [{ name: 'Remada unilateral com halter', seconds: 60 }], loadsDiffer: true });
    expect(saved.canSaveAsWorkout).toBe(false);
    expect(saved).not.toHaveProperty('note');
    const noted = gatewayOver({ GetWorkoutSessionSummary: { ...summary, note: 'dormi mal' } });
    expect((await noted.gateway.getSavedSession('S-9')).note).toBe('dormi mal');
  });

  it('[RF-SAU-EXECUCAO-017] C09 Linhas do que muda no treino salvo: cada mudança que o serviço nomeia', async () => {
    const named = { added: ['Prancha'], setCounts: [{ exerciseName: 'Pullover com halter', setCount: 5 }], supersetsUndone: [['Rosca direta', 'Tríceps corda']], reordered: true, other: true };
    const read = async (changes: object) => (await gatewayOver({ GetWorkoutSessionSummary: { ...summary, workoutChanges: { ...summary.workoutChanges, ...changes } } }).gateway.getSavedSession('S-9')).changes;
    expect(await read(named)).toMatchObject({ added: ['Prancha'], setCounts: [{ name: 'Pullover com halter', count: 5 }], supersetsUndone: [['Rosca direta', 'Tríceps corda']], reordered: true });
    // A service from before these fields only says that there is something else.
    expect(await read({ other: true })).toMatchObject({ added: [], setCounts: [], supersetsUndone: [], reordered: false, other: true });
  });

  it('[RF-SAU-EXECUCAO-017] C06 O treino mudou depois: a recusa do serviço', async () => {
    const changed = new HttpError({ kind: 'http', status: 409, problem: { type: 'about:blank', title: 'Conflito', status: 409, code: 'workout-changed' } as never, correlationId: 'c' });
    const refused = gatewayOver({ UpdateWorkoutFromSession: () => { throw changed; } });
    expect(await refused.gateway.takeToWorkout('S-9', { updateWorkout: true })).toBe('changed');
    const taken = gatewayOver({ UpdateWorkoutFromSession: { status: 'completed', aggregateId: 'S-9' } });
    expect(await taken.gateway.takeToWorkout('S-9', { updateWorkout: true })).toBe('updated');
    expect(expectCommandsFollowContract(taken.calls)).toEqual(['UpdateWorkoutFromSession']);
    const down = gatewayOver({ UpdateWorkoutFromSession: () => { throw new TypeError('Failed to fetch'); } });
    await expect(down.gateway.takeToWorkout('S-9', { updateWorkout: true })).rejects.toThrow();
  });

  it('[RF-SAU-EXECUCAO-017] C01 a marca "Recorde" vai para a primeira série de cada recorde', () => {
    const sets = [{ reps: 8, loadKg: 20, completedAt: at }, { reps: 12, loadKg: 18, completedAt: at }, { reps: 12, loadKg: 20 }];
    expect(setsOfRecords(sets, ['max_load', 'max_reps'])).toEqual([0, 1]);
    expect(setsOfRecords(sets, ['max_volume'])).toEqual([]);
    expect(setsOfRecords([{ reps: 8 }], ['max_reps'])).toEqual([]);
  });
});
