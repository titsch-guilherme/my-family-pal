// @vitest-environment jsdom
// What the Home tells the shell about a workout in progress, which the module tour waits for (RN-ONB-MODULOS-001, -002).
import { getWorkoutInProgress, publishWorkoutInProgress, subscribeWorkoutInProgress } from '@mfp/web-navigation';
import { act, cleanup, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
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

it('takes the answer back when the person leaves the Home', async () => {
  await renderHome({ state: 'vazio' });
  await waitFor(() => expect(getWorkoutInProgress()).toBe(false));
  cleanup();
  expect(getWorkoutInProgress()).toBeNull();
});
