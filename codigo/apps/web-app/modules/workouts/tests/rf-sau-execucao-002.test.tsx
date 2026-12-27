// @vitest-environment jsdom
// RF-SAU-EXECUCAO-002 Registrar série, on the web-app over the fake gateways ("Pullover com halter", 14 kg × 12).
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { recordSets } from '../src/domain/session.ts';
import { click, heading, held, open, sessionOf, settle, type } from './session-helpers.ts';
import { NOW } from '../src/adapters/outbound/fake-household.ts';
import { recordFakeSession } from '../src/adapters/outbound/fake-library-gateway.ts';
import { renderWorkouts } from './harness.tsx';
import type { FakeWorkouts } from '../src/di/local-adapters.local.ts';

afterEach(cleanup);

const pullover = (fake: Parameters<typeof sessionOf>[0]) => sessionOf(fake).exercises[3]!;

/** "Pullover com halter" without a target load nor a last session. */
const withoutLoads = (fake: FakeWorkouts) => {
  const s = sessionOf(fake);
  fake.state.session.sessions.set(s.memberId, { ...s, exercises: s.exercises.map((e, i) => (i === 3 ? { ...e, sets: [{ reps: 12 }, { reps: 12 }, { reps: 12 }] } : e)) });
};

describe('RF-SAU-EXECUCAO-002 Registrar série', () => {
  it('[RF-SAU-EXECUCAO-002] C01 Valores sugeridos', async () => {
    await open('/workouts/session?state=serie');
    expect(await heading('Pullover com halter')).toBeTruthy();
    expect((screen.getByRole('textbox', { name: 'Carga da série 1' }) as HTMLInputElement).value).toBe('14');
    expect((screen.getByRole('textbox', { name: 'Repetições da série 1' }) as HTMLInputElement).value).toBe('12');
    expect(screen.getByText('por halter')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Registrar série' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-002] C02 Registrar com um toque', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Registrar série');
    await waitFor(() => expect(pullover(fake).sets[0]).toMatchObject({ loadKg: 14, reps: 12 }));
    expect(pullover(fake).sets[0]!.completedAt).toBeTruthy();
    expect(fake.state.session.logged).toContainEqual({ sessionId: 's-serie', exercise: 3, set: 0 });
    expect(await screen.findByRole('textbox', { name: 'Carga da série 2' })).toBeTruthy();
    expect(await screen.findByRole('timer')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-002] C03 Ajustar antes de registrar', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    type('Repetições da série 1', '10');
    await click('Registrar série');
    await waitFor(() => expect(pullover(fake).sets[0]).toMatchObject({ loadKg: 14, reps: 10 }));
  });

  it.each([
    ['Repetições da série 1', '0'],
    ['Repetições da série 1', '201'],
    ['Carga da série 1', '1000'],
  ])('[RF-SAU-EXECUCAO-002] C03 Valores que o serviço não aceita não são registrados: %s %s', async (field, typed) => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    type(field, typed);
    await click('Registrar série');
    await settle();
    expect(fake.state.session.logged).toEqual([]);
    expect((screen.getByLabelText(field) as HTMLInputElement).value).toBe(typed);
  });

  it('[RF-SAU-EXECUCAO-002] C04 Registrar pela tecla de envio do teclado', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    const reps = screen.getByRole('textbox', { name: 'Repetições da série 1' });
    expect(reps.getAttribute('enterkeyhint')).toBe('done');
    fireEvent.change(reps, { target: { value: '10' } });
    fireEvent.submit(reps.closest('form')!);
    await waitFor(() => expect(pullover(fake).sets[0]).toMatchObject({ loadKg: 14, reps: 10 }));
    expect(pullover(fake).sets[0]!.completedAt).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-002] C05 Registrar pelo check da linha', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Registrar série 1');
    await waitFor(() => expect(pullover(fake).sets[0]).toMatchObject({ loadKg: 14, reps: 12 }));
    expect(pullover(fake).sets[0]!.completedAt).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-002] C06 Peso corporal', async () => {
    await open('/workouts/session?state=pesoCorporal');
    await heading('Barra fixa');
    const table = screen.getByRole('table', { name: 'Séries de Barra fixa' });
    expect(within(table).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Série', 'Repetições', 'Feita']);
    expect(within(table).queryByRole('textbox', { name: /Carga/ })).toBeNull();
    expect(within(table).getByRole('textbox', { name: 'Repetições da série 3' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-002] C07 Corrigir série já registrada', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    expect(recordSets(pullover(fake)).has(0)).toBe(true);
    await click('Corrigir série 1');
    type('Carga da série 1', '12');
    type('Repetições da série 1', '12');
    await click('Salvar');
    await waitFor(() => expect(pullover(fake).sets[0]).toMatchObject({ loadKg: 12, reps: 12 }));
    // 12 kg × 12 no longer beats the best (14 kg, 12 reps): the record goes away; the volume follows the set.
    expect(recordSets(pullover(fake)).size).toBe(0);
    await waitFor(() => expect(screen.queryByText('Recorde')).toBeNull());
  });

  it('[RF-SAU-EXECUCAO-002] C02 Registrar com um toque, sem esperar o serviço', async () => {
    const slow = held();
    await open('/workouts/session?state=serie', { edit: slow.edit });
    await heading('Pullover com halter');
    await click('Registrar série');
    // The service has not answered yet: the set is already done, the next one is current and the rest runs.
    expect(await screen.findByRole('textbox', { name: 'Carga da série 2' }, { timeout: 300 })).toBeTruthy();
    expect(screen.getByRole('timer')).toBeTruthy();
    slow.release();
  });

  it('[RF-SAU-EXECUCAO-002] C07 Corrigir série já registrada, sem esperar o serviço', async () => {
    const slow = held();
    const fake = await open('/workouts/session?state=descanso', { edit: slow.edit });
    await heading('Pullover com halter');
    await click('Corrigir série 1');
    type('Carga da série 1', '12');
    type('Repetições da série 1', '11');
    await click('Salvar');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Corrigir série 1' }).closest('form, tr, [role=row]')!.textContent).toContain('1211'), { timeout: 300 });
    expect(screen.queryByText('Recorde')).toBeNull();
    slow.release();
    await waitFor(() => expect(pullover(fake).sets[0]).toMatchObject({ loadKg: 12 }));
  });

  it('[RF-SAU-EXECUCAO-002] C02 Registrar com um toque, com falha do serviço', async () => {
    const fake = await open('/workouts/session?state=serie', { edit: (f) => ((f.session as { logSet: unknown }).logSet = async () => Promise.reject(Object.assign(new Error('down'), { status: 503 }))) });
    await heading('Pullover com halter');
    await click('Registrar série');
    // Nothing is shown as done when the service refused it: the set comes back with the message.
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(await screen.findByRole('textbox', { name: 'Carga da série 1' })).toBeTruthy();
    expect(pullover(fake).sets[0]!.completedAt).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-002] C02 Registrar com um toque, duas séries seguidas com o serviço lento', async () => {
    const slow = held();
    const fake = await open('/workouts/session?state=serie', { edit: slow.edit });
    await heading('Pullover com halter');
    await click('Registrar série 1');
    await click('Registrar série 2');
    expect(await screen.findByRole('textbox', { name: 'Carga da série 3' }, { timeout: 300 })).toBeTruthy();
    slow.release();
    await waitFor(() => expect(pullover(fake).sets.filter((s) => s.completedAt)).toHaveLength(2));
    expect(fake.state.session.logged.map((l) => l.set)).toEqual([0, 1]);
    const revisions = fake.state.session.drafts.map((d) => d.revision);
    expect(revisions).toEqual([...revisions].sort((a, b) => a - b));
    expect(new Set(revisions).size).toBe(revisions.length);
  });

  it('[RF-SAU-EXECUCAO-002] C08 Registrar ao fechar o teclado', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    type('Repetições da série 1', '10');
    fireEvent.blur(screen.getByLabelText('Repetições da série 1'));
    expect(await screen.findByRole('timer')).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets[0]).toMatchObject({ loadKg: 14, reps: 10, completedAt: expect.any(String) }));
  });

  it('[RF-SAU-EXECUCAO-002] C08 Registrar ao fechar o teclado: tocar em outro controle não registra', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    const reps = screen.getByLabelText('Repetições da série 1');
    type('Repetições da série 1', '10');
    // To the other field of the row, then (Safari: no relatedTarget) to a button of the screen.
    fireEvent.blur(reps, { relatedTarget: screen.getByLabelText('Carga da série 1') });
    const history = screen.getByRole('button', { name: 'Histórico' });
    fireEvent.pointerDown(history);
    fireEvent.blur(reps);
    fireEvent.click(history);
    expect(await screen.findByRole('dialog')).toBeTruthy();
    expect(screen.queryByRole('timer')).toBeNull();
    expect(sessionOf(fake).exercises[3]!.sets[0]!.completedAt).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-002] C08 Registrar ao fechar o teclado: "Registrar série" registra uma vez', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    type('Repetições da série 1', '10');
    const log = screen.getByRole('button', { name: 'Registrar série' });
    fireEvent.pointerDown(log);
    fireEvent.blur(screen.getByLabelText('Repetições da série 1'));
    fireEvent.click(log);
    expect(await screen.findByRole('timer')).toBeTruthy();
    await waitFor(() => expect(fake.state.session.logged).toHaveLength(1));
    expect(sessionOf(fake).exercises[3]!.sets.filter((x) => x.completedAt)).toHaveLength(1);
  });

  it('[RF-SAU-EXECUCAO-002] C09 Fechar o teclado com campo vazio', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    type('Carga da série 1', '');
    fireEvent.blur(screen.getByLabelText('Carga da série 1'));
    await settle();
    expect(screen.queryByRole('timer')).toBeNull();
    expect(fake.state.session.logged).toEqual([]);
    expect(screen.getByLabelText('Carga da série 1')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-002] C10 Carga da série anterior', async () => {
    const fake = await open('/workouts/session?state=serie', { edit: withoutLoads });
    await heading('Pullover com halter');
    expect((screen.getByLabelText('Carga da série 1') as HTMLInputElement).value).toBe('');
    type('Carga da série 1', '20');
    await click('Registrar série');
    expect(((await screen.findByLabelText('Carga da série 2')) as HTMLInputElement).value).toBe('20');
    expect(screen.getByText('Depois: série 2 · 20 kg × 12')).toBeTruthy();
    await click('Registrar série 2');
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets[1]).toMatchObject({ loadKg: 20, reps: 12 }));
  });

  it('[RF-SAU-EXECUCAO-002] C11 Carga com duas casas decimais', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    type('Carga da série 1', '23,75');
    await click('Registrar série');
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets[0]!.loadKg).toBe(23.75));
    expect(screen.getByText('23,75')).toBeTruthy();
    cleanup();
    await open('/workouts/session/summary', { fake });
    expect(await screen.findByText('23,75 kg × 12')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-002] C11 Carga com duas casas decimais: no histórico e nos recordes', async () => {
    await renderWorkouts('/workouts/exercises/dumbbell-pullover/history', {
      edit: (f) =>
        recordFakeSession(f.state.library, {
          sessionId: 's-2375', memberId: 'm-guilherme', workoutId: 'w-pull-1', workoutName: 'Puxar 1', performedAt: new Date(NOW).toISOString(),
          exercises: [{ exerciseId: 'dumbbell-pullover', exerciseName: 'Pullover com halter', sets: [{ setIndex: 0, loadKg: 23.75, reps: 8 }] as never }],
        }),
    });
    const sessions = within(await screen.findByRole('list', { name: 'Sessões' }));
    expect(sessions.getAllByRole('listitem')[0]!.textContent).toContain('23,75 × 8');
    expect(screen.getByText('23,75 kg')).toBeTruthy();
  });
});
