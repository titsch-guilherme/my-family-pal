// @vitest-environment jsdom
// The first read of the family failed when the screen opened by its own address: it stayed on the skeleton for good, as
// the recipe was never asked for without the family (DIV-2802).
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeRecipesGateway, createFakeRecipesState } from '../src/adapters/outbound/fake-recipes-gateway.ts';
import { HttpError } from '@mfp/web-networking';
import { CURRY, renderRecipes } from './harness.tsx';

afterEach(cleanup);

const noAnswer = () => Promise.reject(new HttpError({ kind: 'network', correlationId: 'c' }));

describe('RF-APP-DADOS-003 A conexão volta e a tela se atualiza', () => {
  it.each([
    ['the recipe', `/recipes/${CURRY}`, () => screen.findByRole('heading', { name: 'Ingredientes' })],
    ['the form of a recipe', `/recipes/${CURRY}/edit`, () => screen.findByLabelText(/^Nome/)],
    ['the form of a new recipe', '/recipes/new', () => screen.findByLabelText(/^Nome/)],
    ['a recipe of the app', `/recipes/app/receita-feijao-caseiro`, () => screen.findByRole('heading', { name: 'Ingredientes' })],
  ])('[RF-APP-DADOS-003] C02 %s: when the family fails to open, the screen says so and "Tentar de novo" opens it', async (_name, path, loaded) => {
    const state = createFakeRecipesState();
    let down = true;
    await renderRecipes(path, { state, gateway: { getContext: (call) => (down ? noAnswer() : createFakeRecipesGateway(state).getContext(call)) } });
    await screen.findByText('Não foi possível carregar');
    down = false;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await loaded();
    expect(screen.queryByText('Não foi possível carregar')).toBeNull();
  });

  it.each([
    ['the recipe', `/recipes/${CURRY}`, () => screen.findByRole('heading', { name: 'Ingredientes' })],
    ['the form of a recipe', `/recipes/${CURRY}/edit`, () => screen.findByLabelText(/^Nome/)],
  ])('[RF-APP-DADOS-003] C02 %s: when only the recipe fails, "Tentar de novo" reads it again', async (_name, path, loaded) => {
    const state = createFakeRecipesState();
    let down = true;
    await renderRecipes(path, { state, gateway: { getRecipe: (...args) => (down ? noAnswer() : createFakeRecipesGateway(state).getRecipe(...args)) } });
    await screen.findByText('Não foi possível carregar', undefined, { timeout: 6_000 });
    down = false;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await loaded();
  }, 10_000);

  it.each([
    ['the form of a recipe', '/recipes/none/edit'],
  ])('[RF-APP-DADOS-003] C02 %s that does not exist offers nothing to try again', async (_name, path) => {
    await renderRecipes(path);
    await screen.findByText('Não foi possível carregar');
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull();
  });
});
