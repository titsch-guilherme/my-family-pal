// @vitest-environment jsdom
// RF-SAU-EXECUCAO-009 Retomar sessão interrompida, on the web-app over the fake gateways.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME } from '../src/adapters/outbound/fake-household.ts';
import { doneSetCount } from '../src/domain/session.ts';
import { click, heading, open, sessionOf } from './session-helpers.ts';

afterEach(cleanup);

describe('RF-SAU-EXECUCAO-009 Retomar sessão interrompida', () => {
  it('[RF-SAU-EXECUCAO-009] C01 App fechado', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Registrar série');
    await screen.findByRole('timer');
    await waitFor(() => expect(doneSetCount(sessionOf(fake))).toBe(12));
    cleanup();
    // The page opens again (same device): same exercise, the sets logged and the rest that was left.
    await open('/workouts/session', { fake });
    expect(await heading('Pullover com halter')).toBeTruthy();
    expect(await screen.findByRole('timer', { name: 'Descanso: faltam 60 segundos' })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Carga da série 2' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /^Corrigir série/ })).toHaveLength(1);
    expect(doneSetCount(sessionOf(fake))).toBe(12);
  });

  it('[RF-SAU-EXECUCAO-009] C02 Sem rede', async () => {
    const fake = await open('/workouts/session/summary?state=resumo', { edit: (f) => (f.state.session.offline = true) });
    await heading('Treino concluído');
    await click('Salvar treino');
    expect(await screen.findByText('Treino salvo no aparelho. Vamos enviar quando a conexão voltar; até lá ele aparece como “Não sincronizada”.')).toBeTruthy();
    expect(sessionOf(fake, GUILHERME).unsynced).toBe(true);
    expect(fake.state.session.finished).toEqual([]);
  });

  it('[RF-SAU-EXECUCAO-009] C03 Sessão esquecida', async () => {
    await open('/workouts/session?state=retomar');
    const dialog = await screen.findByRole('alertdialog', { name: 'Você deixou um treino aberto' });
    expect(within(dialog).getByText('Puxar 1, ontem às 19:10. Você registrou 11 de 24 séries. Quer concluir com o que foi registrado ou descartar?')).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: 'Descartar' })).toBeTruthy();
    await click('Concluir com o que foi registrado');
    expect(await heading('Treino concluído')).toBeTruthy();
  });
});
