// @vitest-environment jsdom
// RF-SAU-EXECUCAO-006 Anotações da sessão, on the web-app over the fake gateways.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { sessionsAt } from '../src/adapters/outbound/fake-session-gateway.ts';
import { click, heading, open, sessionOf, type } from './session-helpers.ts';

afterEach(cleanup);

describe('RF-SAU-EXECUCAO-006 Anotações da sessão', () => {
  it('[RF-SAU-EXECUCAO-006] C01 Nota do exercício', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    // The note of the last session of the exercise comes back as "Nota da última vez".
    expect(await screen.findByText('Nota da última vez:')).toBeTruthy();
    expect(screen.getByText(/banco no furo 3; segurar 1 s embaixo\./)).toBeTruthy();
    await click('Nota');
    type('Nota (opcional)', 'banco no furo 3');
    await click('Salvar');
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.note).toBe('banco no furo 3'));
    expect(await screen.findByText('nota: banco no furo 3')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-006] C01 Nota do exercício: só a da última sessão, lida do histórico (RN-SAU-EXECUCAO-009)', async () => {
    const [last, older] = sessionsAt(14, [12, 12, 12], [12, 12, 12]);
    const withNotes = (note: string | undefined) => open('/workouts/session?state=serie', { edit: (f) => f.state.session.history.set('dumbbell-pullover', [{ ...last!, ...(note ? { note } : {}) }, { ...older!, note: 'nota antiga' }]) });
    await withNotes('pegada aberta');
    expect((await screen.findByText('Nota da última vez:')).closest('p')!.textContent).toBe('Nota da última vez: pegada aberta');
    expect(screen.queryByText(/nota antiga/)).toBeNull();
    cleanup();
    // The last session had no note: one from an older session is not "from last time".
    await withNotes(undefined);
    await heading('Pullover com halter');
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText(/Nota da última vez|nota antiga/)).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-006] C01 Nota do exercício: sem histórico legível, a execução segue sem a nota', async () => {
    await open('/workouts/session?state=serie', { edit: (f) => { (f.session as { exerciseHistory: unknown }).exerciseHistory = async () => { throw new Error('unavailable'); }; } });
    await heading('Pullover com halter');
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText(/Nota da última vez/)).toBeNull();
    expect(await screen.findByRole('button', { name: 'Registrar série' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-006] C02 Nota geral', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    expect(await heading('Treino concluído')).toBeTruthy();
    type('Nota do treino (opcional)', 'dormi mal');
    await click('Salvar treino');
    await waitFor(() => expect(fake.state.session.finished).toHaveLength(1));
    expect(fake.state.session.finished[0]!.options.note).toBe('dormi mal');
  });
});
