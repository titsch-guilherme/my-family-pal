// @vitest-environment jsdom
// RF-APP-DADOS-001 (00-compartilhado, RN-APP-DADOS-007) on the menu screens: the first load draws the skeleton of the
// screen's own content ("Esqueleto por tela"), only when it takes longer than 300 ms.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeMenuGateway, createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { renderMenu } from './harness.tsx';

afterEach(cleanup);

const never = () => new Promise<never>(() => undefined);
const after = <T,>(ms: number, run: () => T) => new Promise<T>((resolve, reject) => setTimeout(() => { try { resolve(run()); } catch (e) { reject(e); } }, ms));
const count = (skeleton: HTMLElement, kind: string) => skeleton.querySelectorAll(`.mfp-skeleton__shape--${kind}`).length;

describe('RF-APP-DADOS-001 Abrir com o que está guardado e atualizar sozinho', () => {
  it.each([
    ['the week', '/menu', { getWeeklyMenu: never }, 'Carregando Cardápio…', { title: 1, block: 4 }],
    ['today', '/menu/today', { getWeeklyMenu: never }, 'Carregando Cardápio…', { title: 1, block: 3 }],
    ['a meal', '/menu/meal?date=2026-12-09&meal=lunch', { getWeeklyMenu: never }, 'Carregando Cardápio…', { title: 1, block: 1, text: 4 }],
  ] as const)('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: %s draws its own shapes, announced once', async (_name, path, gateway, label, shapes) => {
    await renderMenu(path, { gateway });
    const skeleton = await screen.findByRole('status', { name: label });
    expect(Object.fromEntries(Object.keys(shapes).map((kind) => [kind, count(skeleton, kind)]))).toEqual(shapes);
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByText(/^Carregando/)).toBeNull();
  });

  it('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: the week stays on screen while its menu loads', async () => {
    await renderMenu('/menu', { gateway: { getWeeklyMenu: never } });
    await screen.findByRole('status', { name: 'Carregando Cardápio…' });
    expect(screen.getByText('Esta semana')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Próxima semana' })).toBeTruthy();
  });

  it('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: a failed first read leaves the skeleton for the error', async () => {
    await renderMenu('/menu', { gateway: { getWeeklyMenu: () => after(400, () => { throw new Error('boom'); }) } });
    expect(await screen.findByRole('status', { name: 'Carregando Cardápio…' })).toBeTruthy();
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('status', { name: 'Carregando Cardápio…' })).toBeNull();
  });

  it.each([
    ['today', '/menu/today', 'getContext'],
    ['today', '/menu/today', 'getWeeklyMenu'],
    ['a meal', '/menu/meal?date=2026-12-12&meal=lunch', 'getContext'],
    ['a meal', '/menu/meal?date=2026-12-12&meal=lunch', 'getWeeklyMenu'],
  ] as const)('[RF-APP-DADOS-001] C02 Primeira vez no aparelho: %s (%s), %s fails, says so and "Tentar de novo" reads it again (DIV-2802)', async (_name, path, read) => {
    const fake = createFakeMenuGateway(createFakeMenuState('adult'));
    let down = true;
    await renderMenu(path, { gateway: { [read]: async (...args: never[]) => {
      if (down) throw new Error('unavailable');
      return (fake[read] as (...a: never[]) => unknown)(...args);
    } } });
    const retry = await screen.findByRole('button', { name: 'Tentar de novo' });
    expect(screen.getByRole('alert').textContent).toContain('Não foi possível carregar');
    down = false;
    fireEvent.click(retry);
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    await waitFor(() => expect(screen.queryByRole('status', { name: /^Carregando/ })).toBeNull());
    expect(screen.queryByText(/Não foi possível/)).toBeNull();
  });

  it.each(['getContext', 'getWeeklyMenu'] as const)('[RF-APP-DADOS-001] C01 Abrir com o que está guardado: today is on screen and %s fails when read again, and the meals stay (DIV-2802)', async (read) => {
    const fake = createFakeMenuGateway(createFakeMenuState('adult'));
    let down = false;
    const { client } = await renderMenu('/menu/today', { gateway: { [read]: async (...args: never[]) => {
      if (down) throw new Error('unavailable');
      return (fake[read] as (...a: never[]) => unknown)(...args);
    } } });
    await screen.findByText('Hoje, sábado 12');
    const failed = () => client.getQueryCache().findAll({ queryKey: ['menu'] }).some((q) => q.state.status === 'error' && !!q.state.data);
    down = true;
    void client.invalidateQueries({ queryKey: ['menu'] });
    await waitFor(() => expect(failed()).toBe(true), { timeout: 4_000 });
    expect(screen.getByText('Hoje, sábado 12')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('[RF-APP-DADOS-001] C04 Carga rápida não pisca: before 300 ms there is no skeleton', async () => {
    await renderMenu('/menu', { gateway: { getWeeklyMenu: never } });
    await screen.findByText('Esta semana');
    expect(document.querySelector('.mfp-skeleton')).toBeNull();
    await waitFor(() => expect(document.querySelector('.mfp-skeleton')).toBeTruthy());
  });
});
