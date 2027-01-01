// @vitest-environment jsdom
// The workout and its summary opened without connection said only that they could not load, never read again by
// themselves, and "Continuar" was what tried again (DIV-2806).
import { act, cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { savedSession } from '../src/adapters/outbound/fake-session-gateway.ts';
import { changesOnTheirWay } from '../src/application/session-use-cases.ts';
import { doneSetCount } from '../src/domain/session.ts';
import { NotSent } from '../src/domain/session-gateway.ts';
import { goBack } from './harness.tsx';
import { click, heading, open, sessionOf } from './session-helpers.ts';

const OFFLINE = 'Sem conexão. Tente quando estiver online';
const FAILED = 'Não foi possível carregar';
const setOnline = (online: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: online });
  return act(async () => void window.dispatchEvent(new Event(online ? 'online' : 'offline')));
};

/** A screen of the workout, with a service that only answers while `up`. */
async function openWith(path: string, up: boolean) {
  const service = { up, starts: 0, unanswered: 0 };
  const fake = await open(path, {
    edit: (f) => {
      f.state.session.saved.set('S-9', { ...savedSession('jaSalvo'), sessionId: 'S-9' });
      const guard = <T extends object>(gateway: T, names: ReadonlyArray<keyof T>) => {
        for (const name of names) {
          const real = (gateway[name] as (...args: unknown[]) => Promise<unknown>).bind(gateway);
          gateway[name] = (async (...args: unknown[]) => {
            if (!service.up) {
              service.unanswered += 1;
              throw new NotSent(true, null);
            }
            if (name === 'startSession') service.starts += 1;
            return real(...args);
          }) as T[typeof name];
        }
      };
      guard(f.household, ['getHousehold']);
      guard(f.session, ['getActiveSession', 'getSavedSession', 'previewSession', 'startSession', 'saveDraft', 'logSet']);
    },
  });
  return { fake, service };
}

afterEach(async () => {
  await setOnline(true);
  cleanup();
});

describe('RF-APP-DADOS-003 A conexão volta e a tela se atualiza: o treino', () => {
  it.each([
    ['the workout in progress', '/workouts/session?state=serie', () => heading('Pullover com halter')],
    ['its summary', '/workouts/session/summary?state=resumo', () => heading('Treino concluído')],
    ['the summary of a workout already saved', '/workouts/session/summary?session=S-9', () => heading('Treino concluído')],
    ['a workout not started', '/workouts/session?workout=w-pull-1&exercise=4', () => screen.findByRole('button', { name: /^(Iniciar|Começar)/ })],
  ])('[RF-APP-DADOS-003] C01 and C02 %s opened without connection says so, and opens when it returns', async (_name, path, loaded) => {
    await setOnline(false);
    const { service } = await openWith(path, false);
    await screen.findByText(OFFLINE);
    expect(screen.queryByText(FAILED)).toBeNull();
    service.up = true;
    await setOnline(true);
    await loaded();
    expect(screen.queryByText(OFFLINE)).toBeNull();
  });

  it('[RF-APP-DADOS-003] C02 a read that began without connection and fails after it returned is done again', async () => {
    await setOnline(false);
    let fail = () => {};
    let first = true;
    await open('/workouts/session?state=serie', {
      edit: (f) => {
        const real = f.household.getHousehold.bind(f.household);
        f.household.getHousehold = (...args) => (first ? new Promise((_resolve, reject) => ((first = false), (fail = () => reject(new NotSent(true, null))))) : real(...args));
      },
    });
    await screen.findByText(OFFLINE);
    await setOnline(true);
    await act(async () => fail());
    await heading('Pullover com halter');
  });

  it('[RF-APP-DADOS-003] C02 the service answers only some time after the connection returned: the screen keeps reading, and opens', async () => {
    await setOnline(false);
    const { service } = await openWith('/workouts/session?state=serie', false);
    await screen.findByText(OFFLINE);
    await setOnline(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(screen.queryByText(FAILED)).toBeNull();
    service.up = true;
    await waitFor(() => heading('Pullover com halter'), { timeout: 4_000 });
  });

  it('[RF-APP-DADOS-003] C02 the service does not answer after the connection returned: three reads, and then the screen says so', async () => {
    await setOnline(false);
    const { service } = await openWith('/workouts/session?state=serie', false);
    await screen.findByText(OFFLINE);
    await waitFor(() => expect(service.unanswered).toBe(1));
    await setOnline(true);
    await screen.findByText(FAILED, undefined, { timeout: 4_500 });
    expect(service.unanswered).toBe(1 + 3);
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(service.unanswered).toBe(1 + 3);
  }, 10_000);

  it('[RF-APP-DADOS-003] C02 a service that does not answer: "Tentar de novo" reads the workout again', async () => {
    const { service } = await openWith('/workouts/session?state=serie', false);
    await screen.findByText(FAILED);
    expect(screen.queryByRole('button', { name: 'Continuar' })).toBeNull();
    service.up = true;
    await click('Tentar de novo');
    await heading('Pullover com halter');
  });

  it('[RF-APP-DADOS-004] a workout asked for without connection does not start by itself when it returns', async () => {
    await setOnline(false);
    const { service } = await openWith('/workouts/session?workout=w-legs-1', false);
    await screen.findByText(OFFLINE);
    service.up = true;
    await setOnline(true);
    await screen.findByText(FAILED);
    expect(service.starts).toBe(0);
    await click('Tentar de novo');
    await waitFor(() => expect(service.starts).toBe(1));
  });

  it('[RF-SAU-EXECUCAO-009] C02 back in the workout without connection, with a set not sent: it opens with the set when the connection returns, and the set goes once', async () => {
    const { fake, service } = await openWith('/workouts/session?state=serie', true);
    await heading('Pullover com halter');
    service.up = false;
    await setOnline(false);
    await click('Registrar série');
    await screen.findByText('Não sincronizada');
    await click('Sair da execução (o treino continua em andamento)', 'link');
    // The list was never read either.
    await screen.findByText(OFFLINE);
    goBack();
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe(OFFLINE));
    const before = fake.state.session.drafts.length;
    service.up = true;
    await setOnline(true);
    await heading('Pullover com halter');
    expect(screen.getAllByRole('button', { name: /^Corrigir série/ })).toHaveLength(1);
    await waitFor(() => expect(doneSetCount(sessionOf(fake))).toBe(10));
    expect(fake.state.session.drafts).toHaveLength(before + 1);
    expect(changesOnTheirWay()).toBe(0);
    await click('Registrar série 2');
    await waitFor(() => expect(doneSetCount(sessionOf(fake))).toBe(11));
  });
});
