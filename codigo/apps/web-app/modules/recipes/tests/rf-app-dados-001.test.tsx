// @vitest-environment jsdom
// RF-APP-DADOS-001 (00-compartilhado, RN-APP-DADOS-007) on the recipes screens: the first load draws the skeleton of the
// screen's own content ("Esqueleto por tela"), only when it takes longer than 300 ms.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderRecipes } from './harness.tsx';

afterEach(cleanup);

const never = () => new Promise<never>(() => undefined);
const after = <T,>(ms: number, run: () => T) => new Promise<T>((resolve, reject) => setTimeout(() => { try { resolve(run()); } catch (e) { reject(e); } }, ms));
const count = (skeleton: HTMLElement, kind: string) => skeleton.querySelectorAll(`.mfp-skeleton__shape--${kind}`).length;

describe('RF-APP-DADOS-001 Abrir com o que está guardado e atualizar sozinho', () => {
  it.each([
    ['Receitas', '/recipes', { searchRecipes: never }, 'Carregando Receitas…', { circle: 6, text: 6, chip: 0 }],
    ['a recipe', '/recipes/any', { getRecipe: never }, 'Carregando Receitas…', { block: 1, title: 1, text: 4 }],
  ] as const)('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: %s draws its own shapes, announced once', async (_name, path, gateway, label, shapes) => {
    await renderRecipes(path, { gateway });
    const skeleton = await screen.findByRole('status', { name: label });
    expect(Object.fromEntries(Object.keys(shapes).map((kind) => [kind, count(skeleton, kind)]))).toEqual(shapes);
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByText(/^Carregando/)).toBeNull();
  });

  it('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: a failed first read leaves the skeleton for the error', async () => {
    await renderRecipes('/recipes', { gateway: { searchRecipes: () => after(400, () => { throw new Error('boom'); }) } });
    expect(await screen.findByRole('status', { name: 'Carregando Receitas…' })).toBeTruthy();
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('status', { name: 'Carregando Receitas…' })).toBeNull();
  });

  it('[RF-APP-DADOS-001] C04 Carga rápida não pisca: before 300 ms there is no skeleton', async () => {
    await renderRecipes('/recipes', { gateway: { searchRecipes: never } });
    await screen.findByRole('searchbox', { name: 'Buscar receita' });
    expect(document.querySelector('.mfp-skeleton')).toBeNull();
    await waitFor(() => expect(document.querySelector('.mfp-skeleton')).toBeTruthy());
  });
});
