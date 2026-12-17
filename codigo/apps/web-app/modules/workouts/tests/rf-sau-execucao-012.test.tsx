// @vitest-environment jsdom
// RF-SAU-EXECUCAO-012 Indicação de aumentar, manter ou diminuir a carga, on the web-app over the fakes (rule in session-rules.test.ts).
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { sessionsAt } from '../src/adapters/outbound/fake-session-gateway.ts';
import { click, heading, open, sessionOf } from './session-helpers.ts';

afterEach(cleanup);

const TARGET = [12, 12, 12];

describe('RF-SAU-EXECUCAO-012 Indicação de aumentar, manter ou diminuir a carga', () => {
  it('[RF-SAU-EXECUCAO-012] C01 Aumentar', async () => {
    await open('/workouts/session?state=sugestaoCarga');
    expect(await screen.findByText('Sugestão: aumentar para 15 kg')).toBeTruthy();
    expect(screen.getByText(/Você fez todas as séries com 14 kg nos 3 últimos treinos/)).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-012] C03 Manter: a carga mudou entre os treinos, com todas as séries no alvo', async () => {
    await open('/workouts/session?state=serie', {
      edit: (f) => f.state.session.history.set('dumbbell-pullover', [...sessionsAt(14, TARGET), ...sessionsAt(12, TARGET, TARGET).map((x) => ({ ...x, performedAt: '2026-11-01T10:00:00Z' }))]),
    });
    expect(await screen.findByText('Sugestão: manter 14 kg')).toBeTruthy();
    expect(screen.getByText(/Suba depois de 3 treinos com todas as séries nesta carga\./)).toBeTruthy();
    expect(screen.queryByText(/Nem todas as séries/)).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-012] C04 Histórico insuficiente', async () => {
    await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText(/^Sugestão:/)).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-012] C05 A sugestão não muda a carga', async () => {
    const fake = await open('/workouts/session?state=sugestaoCarga');
    await screen.findByText('Sugestão: aumentar para 15 kg');
    expect((screen.getByLabelText('Carga da série 1') as HTMLInputElement).value).toBe('14');
    await click('Usar');
    await waitFor(() => expect((screen.getByLabelText('Carga da série 1') as HTMLInputElement).value).toBe('15'));
    expect(screen.queryByText(/^Sugestão:/)).toBeNull();
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets.map((x) => x.loadKg)).toEqual([15, 15, 15]));
  });

  it('[RF-SAU-EXECUCAO-012] C04 Histórico insuficiente: sem indicação para dependente (RN-SAU-EXECUCAO-015)', async () => {
    await open('/workouts/session?state=dependente&member=m-theo', { edit: (f) => f.state.session.history.set('one-arm-dumbbell-row', sessionsAt(6, TARGET, TARGET, TARGET)) });
    await heading('Remada unilateral com halter');
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText(/^Sugestão:/)).toBeNull();
  });
});
