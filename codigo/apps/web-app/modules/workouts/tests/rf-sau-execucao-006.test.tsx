// @vitest-environment jsdom
// RF-SAU-EXECUCAO-006 Anotações da sessão, on the web-app over the fake gateways.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, heading, open, sessionOf, type } from './session-helpers.ts';

afterEach(cleanup);

describe('RF-SAU-EXECUCAO-006 Anotações da sessão', () => {
  it('[RF-SAU-EXECUCAO-006] C01 Nota do exercício', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    // The note of the last session of the exercise comes back as "Nota da última vez".
    expect(screen.getByText('Nota da última vez:')).toBeTruthy();
    expect(screen.getByText(/banco no furo 3; segurar 1 s embaixo\./)).toBeTruthy();
    await click('Nota');
    type('Nota (opcional)', 'banco no furo 3');
    await click('Salvar');
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.note).toBe('banco no furo 3'));
    expect(await screen.findByText('nota: banco no furo 3')).toBeTruthy();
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
