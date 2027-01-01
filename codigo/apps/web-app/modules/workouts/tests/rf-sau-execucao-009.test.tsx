// @vitest-environment jsdom
// RF-SAU-EXECUCAO-009 Retomar sessão interrompida, on the web-app over the fake gateways.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME } from '../src/adapters/outbound/fake-household.ts';
import { changesOnTheirWay } from '../src/application/session-use-cases.ts';
import { NotSent } from '../src/domain/session-gateway.ts';
import { doneSetCount } from '../src/domain/session.ts';
import { goBack } from './harness.tsx';
import { click, heading, open, sessionOf } from './session-helpers.ts';

afterEach(cleanup);

describe('RF-SAU-EXECUCAO-009 Retomar sessão interrompida', () => {
  it('[RF-SAU-EXECUCAO-009] C01 App fechado', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Registrar série');
    await screen.findByRole('timer');
    await waitFor(() => expect(doneSetCount(sessionOf(fake))).toBe(10));
    cleanup();
    // The page opens again (same device): same exercise, the sets logged and the rest that was left.
    await open('/workouts/session', { fake });
    expect(await heading('Pullover com halter')).toBeTruthy();
    // The rest runs in real time: a slow machine may already show 59.
    expect(await screen.findByRole('timer', { name: /^Descanso: faltam (60|5\d) segundos$/ })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Carga da série 2' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /^Corrigir série/ })).toHaveLength(1);
    expect(doneSetCount(sessionOf(fake))).toBe(10);
  });

  it('[RF-SAU-EXECUCAO-009] C01 sair com uma série ainda a caminho do serviço: o navegador pergunta antes, também fora da execução', async () => {
    // E2E journey 06 against dev (2026-12-17): a reload right after logging lost the changes still in the queue. The
    // queue outlives the screen: logging a set and leaving the session at once still has it on its way (DEC-644).
    let release = () => {};
    const fake = await open('/workouts/session?state=serie', {
      edit: (f) => {
        const logSet = f.session.logSet.bind(f.session);
        f.session.logSet = (...args) => new Promise((done) => (release = () => void logSet(...args).then(done)));
      },
    });
    const leave = () => {
      const event = new Event('beforeunload', { cancelable: true });
      globalThis.dispatchEvent(event);
      return event.defaultPrevented;
    };
    await heading('Pullover com halter');
    expect(leave()).toBe(false);
    await click('Registrar série');
    await waitFor(() => expect(leave()).toBe(true));
    await click('Sair da execução (o treino continua em andamento)', 'link');
    await heading('Treinos');
    expect(leave()).toBe(true);
    release();
    await waitFor(() => expect(doneSetCount(sessionOf(fake))).toBe(10));
    await waitFor(() => expect(leave()).toBe(false));
  });

  it('[RF-SAU-EXECUCAO-009] C02 Sem rede', async () => {
    const fake = await open('/workouts/session/summary?state=resumo', { edit: (f) => (f.state.session.offline = true) });
    await heading('Treino concluído');
    await click('Salvar treino');
    expect(await screen.findByText('Sessão salva no aparelho. Vamos enviar quando a conexão voltar; até lá ela aparece como “Não sincronizada”.')).toBeTruthy();
    expect(sessionOf(fake, GUILHERME).unsynced).toBe(true);
    expect(fake.state.session.finished).toEqual([]);
  });

  /** The fake service with a connection that goes and comes. */
  const withoutConnection = async (path: string) => {
    const connection = { on: false, refuses: false };
    const fake = await open(path, {
      edit: (f) => {
        const session = f.session as { -readonly [K in keyof typeof f.session]: (typeof f.session)[K] };
        const answers = () => {
          if (!connection.on) throw new NotSent(true, null);
        };
        const { logSet, saveDraft, finishSession, getActiveSession } = f.session;
        session.logSet = async (...args) => (answers(), logSet.apply(f.session, args));
        session.saveDraft = async (...args) => {
          answers();
          if (connection.refuses) throw new Error('refused');
          return saveDraft.apply(f.session, args);
        };
        session.getActiveSession = async (...args) => (answers(), getActiveSession.apply(f.session, args));
        session.finishSession = async (...args) => (connection.on ? finishSession.apply(f.session, args) : { next: null, offline: true });
        connection.on = true;
      },
    });
    const connect = async () => {
      connection.on = true;
      await act(async () => void window.dispatchEvent(new Event('online')));
    };
    return { fake, connection, connect };
  };

  it('[RF-SAU-EXECUCAO-009] C02 séries registradas sem conexão ficam na tela, também ao sair e voltar, e vão uma vez só', async () => {
    const { fake, connection, connect } = await withoutConnection('/workouts/session?state=serie');
    await heading('Pullover com halter');
    connection.on = false;
    await click('Registrar série');
    expect(await screen.findByText('Não sincronizada')).toBeTruthy();
    await waitFor(() => expect(screen.getAllByRole('button', { name: /^Corrigir série/ })).toHaveLength(1));
    await click('Registrar série 2');
    await waitFor(() => expect(screen.getAllByRole('button', { name: /^Corrigir série/ })).toHaveLength(2));
    expect(changesOnTheirWay()).toBeGreaterThan(0);
    await click('Sair da execução (o treino continua em andamento)', 'link');
    await heading('Treinos');
    goBack();
    await heading('Pullover com halter');
    expect(screen.getAllByRole('button', { name: /^Corrigir série/ })).toHaveLength(2);
    expect(doneSetCount(sessionOf(fake))).toBe(9);
    const before = fake.state.session.drafts.length;
    await connect();
    await waitFor(() => expect(doneSetCount(sessionOf(fake))).toBe(11));
    await connect();
    expect(fake.state.session.drafts).toHaveLength(before + 1);
    expect(changesOnTheirWay()).toBe(0);
    // And the workout goes on from there.
    await click('Registrar série 3');
    await waitFor(() => expect(doneSetCount(sessionOf(fake))).toBe(12));
  });

  it('[RF-SAU-EXECUCAO-009] C02 séries recusadas quando a conexão volta: a tela diz e mostra o que o serviço tem', async () => {
    const { connection, connect } = await withoutConnection('/workouts/session?state=serie');
    await heading('Pullover com halter');
    connection.on = false;
    await click('Registrar série');
    await waitFor(() => expect(screen.getAllByRole('button', { name: /^Corrigir série/ })).toHaveLength(1));
    connection.refuses = true;
    await connect();
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    await waitFor(() => expect(screen.queryAllByRole('button', { name: /^Corrigir série/ })).toHaveLength(0));
    expect(changesOnTheirWay()).toBe(0);
  });

  it('[RF-SAU-EXECUCAO-009] C02 salvar sem conexão: quando ela volta, o treino vai uma vez só e a tela segue', async () => {
    const { fake, connection, connect } = await withoutConnection('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    connection.on = false;
    await click('Salvar treino');
    expect(await screen.findByText(/Vamos enviar quando a conexão voltar/)).toBeTruthy();
    expect(fake.state.session.finished).toEqual([]);
    await connect();
    await heading('Treinos');
    await connect();
    expect(fake.state.session.finished).toHaveLength(1);
    expect(changesOnTheirWay()).toBe(0);
  });

  it('[RF-SAU-EXECUCAO-009] C03 Sessão esquecida', async () => {
    await open('/workouts/session?state=retomar');
    const dialog = await screen.findByRole('alertdialog', { name: 'Você deixou um treino aberto' });
    expect(within(dialog).getByText('Puxar 1, hoje às 7:42. Você registrou 9 de 21 séries. Quer concluir com o que foi registrado ou descartar?')).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: 'Descartar' })).toBeTruthy();
    await click('Concluir com o que foi registrado');
    expect(await heading('Resumo do treino')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-009] C03 descartar ao retomar: dois toques descartam uma vez só, e dá para tentar de novo se falhar (DIV-2089)', async () => {
    let calls = 0;
    let fail = () => undefined as void;
    const fake = await open('/workouts/session?state=retomar', { edit: (f) => ((f.session as { discardSession: unknown }).discardSession = () => new Promise((_resolve, reject) => ((calls += 1), (fail = () => reject(new Error('down')))))) });
    const dialog = within(await screen.findByRole('alertdialog', { name: 'Você deixou um treino aberto' }));
    const discard = () => dialog.getByRole('button', { name: 'Descartar' }) as HTMLButtonElement;
    const finish = () => dialog.getByRole('button', { name: 'Concluir com o que foi registrado' }) as HTMLButtonElement;
    fireEvent.click(discard());
    fireEvent.click(discard());
    await waitFor(() => expect(finish().disabled).toBe(true));
    expect(calls).toBe(1);
    fail();
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    await waitFor(() => expect(finish().disabled).toBe(false));
    fireEvent.click(discard());
    expect(calls).toBe(2);
    expect(sessionOf(fake)).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-009] C01 sair logo depois de começar: a lista mostra o treino em andamento mesmo com a leitura atrasada', async () => {
    // E2E journey 06 against dev (2026-12-17): the list read the session before the projection had it, and not again.
    await open('/workouts', { edit: (f) => void (f.session.getActiveSession = async () => null) });
    await click(/^Iniciar treino · Dia/);
    await click('Sair da execução (o treino continua em andamento)', 'link');
    await heading('Treinos');
    expect(await screen.findByText('Treino em andamento')).toBeTruthy();
    await click('Continuar', 'link');
    expect(await screen.findByRole('link', { name: 'Sair da execução (o treino continua em andamento)' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-009] C01 sair no instante em que a execução aparece: a lista fica na tela', async () => {
    // The screen still had the asked workout in the address and took it out after the exit, which reopened the session.
    await open('/workouts');
    let left = 0;
    const appeared = new MutationObserver(() => {
      const exit = screen.queryByRole('link', { name: 'Sair da execução (o treino continua em andamento)' });
      if (exit && left === 0) {
        left += 1;
        exit.click();
      }
    });
    appeared.observe(document.body, { childList: true, subtree: true });
    await click(/^Iniciar treino · Dia/);
    await waitFor(() => expect(left).toBe(1));
    appeared.disconnect();
    expect(await heading('Treinos')).toBeTruthy();
    expect(await screen.findByText('Treino em andamento')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-009] C01 voltar enquanto o treino ainda começa: a resposta do serviço não reabre a execução', async () => {
    let release: (() => void) | null = null;
    const fake = await open('/workouts', {
      edit: (f) => {
        const startSession = f.session.startSession.bind(f.session);
        f.session.startSession = (...args) => new Promise((done, failed) => (release = () => void startSession(...args).then(done, failed)));
      },
    });
    await click(/^Iniciar treino · Dia/);
    await waitFor(() => expect(release).not.toBeNull());
    goBack();
    await heading('Treinos');
    release!();
    await waitFor(() => expect(sessionOf(fake)).toBeTruthy());
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.getByRole('heading', { level: 1, name: 'Treinos' })).toBeTruthy();
  });
});
