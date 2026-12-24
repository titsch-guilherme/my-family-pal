// @vitest-environment jsdom
// RF-APP-DADOS-001 (00-compartilhado, RN-APP-DADOS-007) on the foods screens: the first load draws the skeleton of the
// screen's own content ("Esqueleto por tela"), only when it takes longer than 300 ms.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { FoodsGateway } from '../src/domain/foods-gateway.ts';
import { renderFoods } from './harness.tsx';

afterEach(cleanup);

const never = () => new Promise<never>(() => undefined);
const after = <T,>(ms: number, run: () => T) => new Promise<T>((resolve, reject) => setTimeout(() => { try { resolve(run()); } catch (e) { reject(e); } }, ms));
const count = (skeleton: HTMLElement, kind: string) => skeleton.querySelectorAll(`.mfp-skeleton__shape--${kind}`).length;

describe('RF-APP-DADOS-001 Abrir com o que está guardado e atualizar sozinho', () => {
  it.each([
    ['Alimentos', '/foods', { searchFoods: never }, 'Carregando Alimentos…', { text: 5, 'text-sm': 5, circle: 0, chip: 0 }],
    ['a food', '/foods/alimento-iogurte-natural-integral', { getFood: never }, 'Carregando Alimentos…', { block: 1, title: 1, text: 4 }],
    ['the Diário', '/diary', { getFoodDiary: never }, 'Carregando Diário…', { block: 1, title: 4, text: 4 }],
    ['a meal of the Diário', '/diary/meal/lunch', { getFoodDiary: never }, 'Carregando Diário…', { block: 1, title: 1, text: 4 }],
  ] as const)('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: %s draws its own shapes, announced once', async (_name, path, gateway, label, shapes) => {
    await renderFoods(path, { gateway });
    const skeleton = await screen.findByRole('status', { name: label });
    expect(Object.fromEntries(Object.keys(shapes).map((kind) => [kind, count(skeleton, kind)]))).toEqual(shapes);
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByText(/^Carregando/)).toBeNull();
  });

  it('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: Alimentos keeps the real search field over the rows, before the family is known', async () => {
    await renderFoods('/foods', { gateway: { getContext: never } });
    await screen.findByRole('status', { name: 'Carregando Alimentos…' });
    expect(screen.getByRole('searchbox', { name: 'Buscar alimento' })).toBeTruthy();
  });

  it('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: the Diário keeps the day while another one loads', async () => {
    await renderFoods('/diary', { gateway: { getFoodDiary: never } });
    await screen.findByRole('status', { name: 'Carregando Diário…' });
    expect(screen.getByRole('button', { name: 'Dia anterior' })).toBeTruthy();
  });

  it('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: the focus stays on "Dia anterior" while the day loads and after it', async () => {
    const { calls } = await renderFoods('/diary');
    await screen.findAllByText('Almoço');
    const real = calls.getFoodDiary.getMockImplementation() as FoodsGateway['getFoodDiary'];
    calls.getFoodDiary.mockImplementation((...args: Parameters<FoodsGateway['getFoodDiary']>) => after(400, () => undefined).then(() => real(...args)));
    const previous = screen.getByRole('button', { name: 'Dia anterior' });
    previous.focus();
    fireEvent.click(previous);
    await screen.findByRole('status', { name: 'Carregando Diário…' });
    expect(document.activeElement).toBe(previous);
    await screen.findAllByText('Almoço');
    expect(document.activeElement).toBe(previous);
  });

  it('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: a failed first read leaves the skeleton for the error', async () => {
    await renderFoods('/foods', { gateway: { searchFoods: () => after(400, () => { throw new Error('boom'); }) } });
    expect(await screen.findByRole('status', { name: 'Carregando Alimentos…' })).toBeTruthy();
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('status', { name: 'Carregando Alimentos…' })).toBeNull();
  });

  it('[RF-APP-DADOS-001] C04 Carga rápida não pisca: before 300 ms there is no skeleton', async () => {
    await renderFoods('/foods', { gateway: { searchFoods: never } });
    await screen.findByRole('searchbox', { name: 'Buscar alimento' });
    expect(document.querySelector('.mfp-skeleton')).toBeNull();
    await waitFor(() => expect(document.querySelector('.mfp-skeleton')).toBeTruthy());
  });
});
