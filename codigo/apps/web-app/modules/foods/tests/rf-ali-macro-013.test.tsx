// @vitest-environment jsdom
import type { HttpClient } from '@mfp/web-networking';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { createHttpFoodsGateway } from '../src/adapters/outbound/http-foods-gateway.ts';
import { click, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

const panel = () => screen.getByRole('region', { name: 'Alimentos do dia a dia' }).textContent;
const add = async (text: string, food: RegExp, quantity: string) => {
  await click('Adicionar alimento');
  type('Buscar alimento', text);
  await click(food);
  await screen.findByRole('button', { name: 'Adicionar' });
  type('Quanto?', quantity);
  await click('Adicionar');
};

describe('RF-ALI-MACRO-013 Alimentos do dia a dia, descontados da meta no cardápio', () => {
  it('[RF-ALI-MACRO-013] C01 Marcar um alimento do dia a dia', async () => {
    const h = await renderFoods('/diary/targets');
    const row = await screen.findByRole('link', { name: /^Alimentos do dia a dia/ });
    expect(row.textContent).toContain('2 alimentos · 191 kcal por dia');
    fireEvent.click(row);
    expect(await screen.findByText('1 xícara (210 g) · 73 kcal · alimento composto')).toBeTruthy();
    expect(screen.getByText('30 g · 118 kcal')).toBeTruthy();
    expect(panel()).toContain('191kcal por dia');
    await add('Maçã', /^Maçã/, '1');
    await waitFor(() => expect(h.calls.setDailyFood).toHaveBeenCalledWith('familia-guilherme', 'guilherme', 'alimento-maca', { measureId: 'medida-media', quantity: 1 }));
    expect(await screen.findByText('Maçã')).toBeTruthy();
  });

  it('[RF-ALI-MACRO-013] C01 o mesmo alimento de novo troca a quantidade, e a recusa aparece onde foi pedida', async () => {
    await renderFoods('/diary/targets?member=marina');
    fireEvent.click(await screen.findByRole('link', { name: /^Alimentos do dia a dia/ }));
    expect(await screen.findByText(/^O que Marina come todo dia/)).toBeTruthy();
    await add('Maçã', /^Maçã/, '1');
    await add('Maçã', /^Maçã/, '2');
    expect(await screen.findAllByRole('button', { name: 'Tirar Maçã' })).toHaveLength(1);
    cleanup();
    const refused = createFakeFoodsState();
    const [whey] = refused.diary.dailyFoods.guilherme!;
    refused.diary.dailyFoods = { guilherme: Array.from({ length: 20 }, (_, i) => ({ ...whey!, foodId: `f-${i}`, name: `Alimento ${i}` })) };
    await renderFoods('/diary/targets/daily', { state: refused });
    await add('Maçã', /^Maçã/, '1');
    expect((await screen.findByRole('alert')).textContent).toBe('A lista aceita até 20 alimentos.');
  });

  it('[RF-ALI-MACRO-013] C03 Membro sem meta', async () => {
    await renderFoods('/diary/targets?member=lia');
    await screen.findByRole('link', { name: 'Definir em gramas' });
    expect(screen.queryByText('Alimentos do dia a dia')).toBeNull();
    cleanup();
    // The address opened by hand goes back to the target.
    await renderFoods('/diary/targets/daily?member=lia');
    expect(await screen.findByRole('link', { name: 'Definir em gramas' })).toBeTruthy();
  });

  it('[RF-ALI-MACRO-013] C04 Tirar um alimento', async () => {
    const h = await renderFoods('/diary/targets/daily');
    await click('Tirar Whey protein');
    await waitFor(() => expect(h.calls.setDailyFood).toHaveBeenCalledWith('familia-guilherme', 'guilherme', 'alimento-whey-protein', null));
    await waitFor(() => expect(screen.queryByText('Whey protein')).toBeNull());
    expect(panel()).toContain('73kcal por dia');
    await click('Tirar Café com leite');
    await waitFor(() => expect(panel()).toContain('0kcal por dia'));
    expect(screen.queryByRole('list')).toBeNull();
    expect(within(document.body).getByRole('button', { name: 'Adicionar alimento' })).toBeTruthy();
  });

  it('[RF-ALI-MACRO-013] C01 a leitura espera o alimento que acabou de ser marcado, e só ele', async () => {
    const asked: string[] = [];
    const http: HttpClient = {
      request: async <T,>(request: { path: string; query?: unknown }) => {
        asked.push(`${request.path} ${JSON.stringify(request.query ?? {})}`);
        return { status: 200, headers: new Headers(), data: { status: 'completed', versions: [{ aggregateId: 'dailyfoods/m-1', version: 3 }, { aggregateId: 'targets/m-1', version: 2 }] } as T, correlationId: 'c' };
      },
    };
    const gateway = createHttpFoodsGateway(http);
    await gateway.setDailyFood('f-1', 'm-1', 'a-1', null);
    await gateway.getMemberMacroTargets('f-1', 'm-1', false);
    expect(asked.at(-1)).toContain('dailyfoods/m-1:3');
    expect(asked.at(-1)).not.toContain('targets/m-1');
  });
});
