// @vitest-environment jsdom
// What the Home tells the shell about a workout in progress, which the module tour waits for (RN-ONB-MODULOS-001, -002).
import { getWorkoutInProgress, publishWorkoutInProgress, subscribeWorkoutInProgress } from '@mfp/web-navigation';
import { browserSeenStore, TOUR } from '@mfp/web-onboarding';
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createFakeHomeGateway } from '../src/adapters/outbound/fake-home-gateway.ts';
import { close, openTuesday, renderHome, setOnline } from './home-harness.tsx';

let published: (boolean | null)[];
let stop: () => void;
beforeEach(async () => {
  await openTuesday();
  publishWorkoutInProgress(null);
  published = [];
  stop = subscribeWorkoutInProgress(() => published.push(getWorkoutInProgress()));
});
afterEach(async () => {
  stop();
  await close();
});

it.each([
  ['treinoEmAndamento', true],
  ['vazio', false],
  ['erroSaude', false],
])('[RF-ONB-MODULOS-007] C02 no estado %s o Início publica %s, e nada antes de saber', async (state, expected) => {
  await renderHome({ state });
  await waitFor(() => expect(published).toEqual([expected]));
});

// The summary only knows the workout of the plan for today (RN-INI-PAINEL-005): one out of the plan, or of whoever has no
// plan, is only known by the open session (DIV-2962).
it.each([
  ['vazio', 'sem plano', /Guilherme/],
  ['andamento', 'com plano', /Guilherme/],
  ['dependente', 'de um dependente com conta', /^Início$/],
])('[RF-ONB-MODULOS-007] C02 no estado %s, %s, um treino em andamento que o resumo não traz também conta', async (state, _whose, title) => {
  await renderHome({ state, title, gateway: { trainingNow: async () => true } });
  await waitFor(() => expect(published).toEqual([true]));
});

it('[RF-ONB-MODULOS-007] C02 pergunta pela sessão aberta da própria pessoa', async () => {
  const trainingNow = vi.fn(async () => false);
  await renderHome({ state: 'vazio', gateway: { trainingNow } });
  await waitFor(() => expect(published).toEqual([false]));
  expect(trainingNow).toHaveBeenCalledTimes(1);
  expect(trainingNow).toHaveBeenCalledWith('F-SILVA', 'M-GUILHERME', expect.anything());
});

// The tour may still wait at the first visit (cookie notice), and the person starts a workout before coming back.
it('[RF-ONB-MODULOS-007] C02 de volta ao Início, espera a resposta nova em vez de repetir a da visita anterior', async () => {
  let answer = (_open: boolean) => {};
  const trainingNow = vi.fn(async () => false).mockResolvedValueOnce(false).mockImplementationOnce(() => new Promise<boolean>((resolve) => (answer = resolve)));
  await renderHome({ state: 'vazio', gateway: { trainingNow } });
  await waitFor(() => expect(published).toEqual([false]));
  fireEvent.click(screen.getAllByRole('link')[0]!);
  const back = await screen.findByText('voltar ao Início');
  expect(published).toEqual([false, null]);
  fireEvent.click(back);
  await waitFor(() => expect(trainingNow).toHaveBeenCalledTimes(2));
  await screen.findByRole('heading', { level: 1, name: /Guilherme/ });
  expect(published).toEqual([false, null]);
  await act(async () => answer(true));
  await waitFor(() => expect(published).toEqual([false, null, true]));
});

it('does not ask when this browser has nothing of the tour to show', async () => {
  browserSeenStore.record(Object.fromEntries(TOUR.pages.map(({ id, revision }) => [id, revision])));
  const trainingNow = vi.fn(async () => true);
  await renderHome({ state: 'vazio', gateway: { trainingNow } });
  await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 100))));
  expect(trainingNow).not.toHaveBeenCalled();
  expect(published).toEqual([]);
});

it('says that there is none when the reading will not come for lack of connection', async () => {
  const gateway = createFakeHomeGateway(0, 'vazio');
  await renderHome({
    state: 'vazio',
    gateway: {
      myContext: async (...args) => {
        const context = await gateway.myContext(...args);
        await setOnline(false);
        return context;
      },
    },
  });
  await waitFor(() => expect(published).toEqual([false]));
});

it('[RF-ONB-MODULOS-001] C01 sem família o Início não responde, e a apresentação espera', async () => {
  const gateway = createFakeHomeGateway(0, 'vazio');
  await renderHome({ gateway: { myContext: async (...args) => ({ ...(await gateway.myContext(...args)), family: null }) } });
  await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 100))));
  expect(published).toEqual([]);
});

it('[RF-ONB-MODULOS-001] C01 família recém-criada, que a primeira leitura ainda não traz: o Início a lê de novo e responde (DIV-1373)', async () => {
  const gateway = createFakeHomeGateway(0, 'vazio');
  let reads = 0;
  await renderHome({ state: 'vazio', gateway: { myContext: async (...args) => ({ ...(await gateway.myContext(...args)), ...(++reads === 1 ? { family: null } : {}) }) } });
  await waitFor(() => expect(published).toEqual([false]), { timeout: 3_000 });
  expect(reads).toBe(2);
});

const wait = (ms: number) => act(async () => void (await new Promise((resolve) => setTimeout(resolve, ms))));

it('starts from the first wait again when the Home opens after a stay without a family (DIV-1373)', async () => {
  const gateway = createFakeHomeGateway(0, 'vazio');
  let created = false;
  let readsAfter = 0;
  await renderHome({
    state: 'vazio',
    gateway: {
      myContext: async (...args) => {
        if (created) readsAfter += 1;
        return { ...(await gateway.myContext(...args)), ...(readsAfter >= 2 ? {} : { family: null }) };
      },
    },
  });
  // Long enough for the waits to run out: the Home gives way to "Criar sua família" (DIV-377).
  await wait(6_500);
  created = true;
  fireEvent.click(await screen.findByText('voltar ao Início'));
  await waitFor(() => expect(published).toEqual([false]), { timeout: 3_000 });
  expect(readsAfter).toBe(2);
}, 15_000);

it('spaces the reads out when they fail while there is no family', async () => {
  const gateway = createFakeHomeGateway(0, 'vazio');
  let reads = 0;
  await renderHome({
    state: 'vazio',
    gateway: {
      myContext: async (...args) => {
        reads += 1;
        if (reads > 1) throw new Error('unavailable');
        return { ...(await gateway.myContext(...args)), family: null };
      },
    },
  });
  await wait(4_000);
  // 400, 800 and 1,600 ms: three more reads, not one every 400 ms.
  expect(reads).toBe(4);
}, 10_000);

it('takes the answer back when the person leaves the Home', async () => {
  await renderHome({ state: 'vazio' });
  await waitFor(() => expect(getWorkoutInProgress()).toBe(false));
  cleanup();
  expect(getWorkoutInProgress()).toBeNull();
});
