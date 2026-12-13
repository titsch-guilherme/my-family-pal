// @vitest-environment jsdom
// RF-SAU-EXECUCAO-002 Registrar série, on the web-app over the fake gateways ("Pullover com halter", 14 kg × 12).
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { recordSets } from '../src/domain/session.ts';
import { click, heading, open, sessionOf, type } from './session-helpers.ts';

afterEach(cleanup);

const pullover = (fake: Parameters<typeof sessionOf>[0]) => sessionOf(fake).exercises[3]!;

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
});
