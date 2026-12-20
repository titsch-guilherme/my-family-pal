// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { click, renderMenu } from './harness.tsx';

const guide = () => screen.findByRole('region', { name: 'Prepare o primeiro cardápio' });
const steps = (el: HTMLElement) => within(el).getAllByRole('listitem').map((li) => li.textContent);

describe('RF-ALI-CARDAPIO-013 Guia de primeiro uso do cardápio', () => {
  it('[RF-ALI-CARDAPIO-013] C01 Família sem cardápio vê o guia', async () => {
    await renderMenu('/menu', { persona: 'firstMenu' });
    const el = await guide();
    expect(within(el).getByRole('progressbar').getAttribute('aria-valuetext')).toBe('1 de 4 passos feitos');
    // Steps to do in the guide's order; the done one at the end.
    expect(steps(el)).toEqual([
      'Meta de cada adulto1 de 2 adultosCalcular',
      'Receitas de café da manhã1 de 2 receitasAdicionar',
      'Receitas de lanche0 de 2 receitasAdicionar',
      'Receitas de almoço e jantarFeito. 3 de 3 receitas',
    ]);
  });

  it('[RF-ALI-CARDAPIO-013] C02 Cada passo leva à tela certa', async () => {
    const h = await renderMenu('/menu', { persona: 'firstMenu' });
    fireEvent.click(within(await guide()).getByRole('button', { name: 'Calcular a meta de Marina' }));
    await waitFor(() => expect(h.location()).toBe('/diary/targets?member=marina'));
    const again = await renderMenu('/menu', { persona: 'firstMenu' });
    fireEvent.click(within(await guide()).getByRole('button', { name: 'Adicionar receitas de lanche' }));
    await waitFor(() => expect(again.location()).toBe('/recipes?meal=snacks'));
  });

  it('[RF-ALI-CARDAPIO-013] C04 Gerar sem terminar o guia', async () => {
    await renderMenu('/menu', { persona: 'firstMenu' });
    fireEvent.click(within(await guide()).getByRole('button', { name: 'Gerar cardápio' }));
    expect(await screen.findByRole('dialog')).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-013] C06 Dispensar o guia', async () => {
    const state = createFakeMenuState('firstMenu');
    await renderMenu('/menu', { state });
    await guide();
    await click('Dispensar');
    expect(await screen.findByText('Ainda não há cardápio para esta semana')).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Prepare o primeiro cardápio' })).toBeNull();
    expect(state.guideDismissed).toEqual(['guilherme']);
  });
});
