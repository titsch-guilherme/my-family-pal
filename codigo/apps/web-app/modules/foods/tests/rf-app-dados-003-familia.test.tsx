// @vitest-environment jsdom
// The first read of the family failed when the screen opened by its own address: it stayed on the skeleton for good, as
// the food was never asked for without the family (DIV-2802).
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsGateway, createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { HttpError } from '@mfp/web-networking';
import { renderFoods } from './harness.tsx';

afterEach(cleanup);

const noAnswer = () => Promise.reject(new HttpError({ kind: 'network', correlationId: 'c' }));

describe('RF-APP-DADOS-003 A conexão volta e a tela se atualiza', () => {
  it.each([
    ['the food', '/foods/alimento-pao-de-queijo-da-vo', () => screen.findByRole('heading', { name: 'Pão de queijo da vó' })],
    ['the form of a food', '/foods/alimento-pao-de-queijo-da-vo/edit', () => screen.findByLabelText(/^Nome/)],
    ['the form of a new food', '/foods/new', () => screen.findByLabelText(/^Nome/)],
    ['the measures of a food', '/foods/alimento-pao-de-queijo-da-vo/measures', () => screen.findByRole('button', { name: /Adicionar medida/ })],
  ])('[RF-APP-DADOS-003] C02 %s: when the family fails to open, the screen says so and "Tentar de novo" opens it', async (_name, path, loaded) => {
    const state = createFakeFoodsState();
    let down = true;
    await renderFoods(path, { state, gateway: { getContext: (call) => (down ? noAnswer() : createFakeFoodsGateway(state).getContext(call)) } });
    await screen.findByText('Não foi possível carregar');
    down = false;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await loaded();
    expect(screen.queryByText('Não foi possível carregar')).toBeNull();
  });

  it.each([
    ['the form of a food', '/foods/alimento-pao-de-queijo-da-vo/edit', () => screen.findByLabelText(/^Nome/)],
    ['the measures of a food', '/foods/alimento-pao-de-queijo-da-vo/measures', () => screen.findByRole('button', { name: /Adicionar medida/ })],
  ])('[RF-APP-DADOS-003] C02 %s: when only the food fails, "Tentar de novo" reads it again', async (_name, path, loaded) => {
    const state = createFakeFoodsState();
    let down = true;
    await renderFoods(path, { state, gateway: { getFood: (...args) => (down ? noAnswer() : createFakeFoodsGateway(state).getFood(...args)) } });
    await screen.findByText('Não foi possível carregar', undefined, { timeout: 6_000 });
    down = false;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await loaded();
  }, 10_000);

  it.each([
    ['the form of a food', '/foods/none/edit'],
    ['the measures of a food', '/foods/none/measures'],
  ])('[RF-APP-DADOS-003] C02 %s that does not exist offers nothing to try again', async (_name, path) => {
    await renderFoods(path);
    await screen.findByText('Não foi possível carregar');
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull();
  });
});
