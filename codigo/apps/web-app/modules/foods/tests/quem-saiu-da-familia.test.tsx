// @vitest-environment jsdom
// The app knows the names of the active members only: who recorded something and left the family comes as an id, which
// is not shown (DIV-2121).
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState, type FakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { click, meal, renderFoods } from './harness.tsx';

afterEach(cleanup);

const GONE = '01JH8Q5D3VQ4X7M2N9R6T1WZKC';
/** The example family, with everything in it recorded by someone who left. */
function recordedByWhoLeft(): FakeFoodsState {
  const state = createFakeFoodsState();
  state.family = state.family.map((f) => ({ ...f, createdBy: GONE }));
  state.diary.entries = state.diary.entries.map((e) => ({ ...e, recordedBy: GONE }));
  for (const [member, t] of Object.entries(state.diary.targets)) state.diary.targets[member] = { ...t, history: t.history.map((h) => ({ ...h, changedBy: GONE })) };
  return state;
}
const pageText = () => document.body.textContent ?? '';

describe('DIV-2121 Quem saiu da família não aparece pelo id', () => {
  it('no detalhe do alimento da família', async () => {
    const state = recordedByWhoLeft();
    const food = state.family.find((f) => f.category)!;
    await renderFoods(`/foods/${food.foodId}`, { state });
    await screen.findByRole('heading', { level: 1, name: food.name });
    expect(pageText()).not.toContain(GONE);
    expect(pageText()).not.toContain('cadastrado por');
  });

  it('no diário do dependente', async () => {
    await renderFoods('/diary?member=lia', { state: recordedByWhoLeft() });
    const snack = await meal('Lanche da tarde');
    expect(within(snack).queryByText(/registrou/)).toBeNull();
    expect(pageText()).not.toContain(GONE);
  });

  it('ao alterar um registro: ficam a refeição e a hora', async () => {
    await renderFoods('/diary', { state: recordedByWhoLeft() });
    fireEvent.click(within(await meal('Café da manhã')).getByRole('button', { name: /^Pão italiano/ }));
    await click(/^Alterar quantidade, medida ou refeição/);
    expect(await screen.findByText(/^Café da manhã · \d{1,2}:\d{2}$/)).toBeTruthy();
  });

  it('na meta e no histórico dela: fica a data', async () => {
    const state = recordedByWhoLeft();
    state.diary.targets['guilherme'] = { ...state.diary.targets['guilherme']!, targets: { ...state.diary.targets['guilherme']!.targets!, origin: 'manual' } };
    await renderFoods('/diary/targets', { state });
    expect(await screen.findByText(/^Última alteração: \d{1,2} \p{L}{3}$/u)).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Histórico de alterações' }));
    await screen.findByRole('heading', { name: 'Histórico da meta', level: 1 });
    expect(pageText()).not.toContain(GONE);
  });
});
