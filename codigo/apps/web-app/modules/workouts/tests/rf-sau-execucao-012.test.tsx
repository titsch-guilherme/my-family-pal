// @vitest-environment jsdom
// RF-SAU-EXECUCAO-012 Indicação de aumentar, manter ou diminuir a carga: the rule and the web-app over the fakes.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { sessionsAt } from '../src/adapters/outbound/fake-session-gateway.ts';
import { suggestLoad } from '../src/domain/load-suggestion.ts';
import { click, heading, open, sessionOf } from './session-helpers.ts';

afterEach(cleanup);

const TARGET = [12, 12, 12];
const suggest = (...sessions: number[][]) => suggestLoad(sessionsAt(14, ...sessions), TARGET, 'dumbbell_pair');

describe('RF-SAU-EXECUCAO-012 Indicação de aumentar, manter ou diminuir a carga', () => {
  it('[RF-SAU-EXECUCAO-012] C01 Aumentar (regra)', () => {
    expect(suggest([12, 12, 12], [13, 12, 12], [12, 12, 14])).toEqual({ kind: 'raise', loadKg: 15, currentKg: 14 });
    // Barbells and machines go up 2,5 kg.
    expect(suggestLoad(sessionsAt(40, TARGET, TARGET, TARGET), TARGET, 'barbell')?.loadKg).toBe(42.5);
    // The load went up in the last session: it is not three sessions at the same load yet.
    expect(suggestLoad([...sessionsAt(15, TARGET), ...sessionsAt(14, TARGET, TARGET).map((x) => ({ ...x, performedAt: '2026-11-01T10:00:00Z' }))], TARGET, 'dumbbell_pair')?.kind).toBe('keep');
  });

  it('[RF-SAU-EXECUCAO-012] C02 Diminuir (regra)', () => {
    expect(suggest([10, 10, 12], [11, 9, 12], [12, 12, 12])).toEqual({ kind: 'lower', loadKg: 13, currentKg: 14 });
    expect(suggest([10, 10, 12], [12, 12, 12], [10, 10, 10])?.kind).toBe('keep');
  });

  it('[RF-SAU-EXECUCAO-012] C03 Manter (regra)', () => {
    expect(suggest([12, 12, 11], [12, 12, 12], [12, 12, 12])).toEqual({ kind: 'keep', loadKg: 14, currentKg: 14 });
  });

  it('[RF-SAU-EXECUCAO-012] C04 Histórico insuficiente (regra)', () => {
    expect(suggest([12, 12, 12], [12, 12, 12])).toBeNull();
    expect(suggestLoad(sessionsAt(14, TARGET, TARGET, TARGET), [undefined, undefined], 'dumbbell_pair')).toBeNull();
    expect(suggestLoad(sessionsAt(0, TARGET, TARGET, TARGET), TARGET, 'bodyweight')).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-012] C01 Aumentar', async () => {
    await open('/workouts/session?state=sugestaoCarga');
    expect(await screen.findByText('Sugestão: aumentar para 15 kg')).toBeTruthy();
    expect(screen.getByText(/Você fez todas as séries com 14 kg nos 3 últimos treinos/)).toBeTruthy();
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
