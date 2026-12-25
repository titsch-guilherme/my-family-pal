// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderFoods, type } from './harness.tsx';

afterEach(cleanup);

const names = () => [...document.querySelectorAll('.mfp-food-item__name')].map((el) => el.textContent);

describe('RF-ALI-DIARIO-009 Favoritos e recentes', () => {
  it('[RF-ALI-DIARIO-009] C01 Marcar favorito', async () => {
    const h = await renderFoods('/diary/add');
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'banana');
    const item = (await screen.findByText('Banana', { selector: '.mfp-food-item__name' })).closest('.mfp-food-item') as HTMLElement;
    fireEvent.click(within(item).getAllByRole('button')[0]!);
    const sheet = await screen.findByRole('textbox', { name: 'Quanto?' }).then(() => document.body);
    fireEvent.click(within(sheet).getByRole('button', { name: 'Marcar como favorito' }));
    await waitFor(() => expect(h.calls.setFavoriteItem).toHaveBeenCalledWith('familia-guilherme', 'guilherme', 'food', 'alimento-banana', true));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Voltar' }));
    type('Buscar alimento ou receita', '');
    fireEvent.click(screen.getByRole('tab', { name: 'Favoritos' }));
    await waitFor(() => expect(names()).toContain('Banana'));
  });

  it('[RF-ALI-DIARIO-009] C02 Recentes', async () => {
    await renderFoods('/diary/add');
    await screen.findByText('Recentes', { selector: '.mfp-nutri-group' });
    expect(names()).toContain('Banana');
    const banana = (screen.getByText('Banana', { selector: '.mfp-food-item__name' }).closest('.mfp-food-item') as HTMLElement).textContent;
    expect(banana).toContain('1 média');
  });

  it('[RF-ALI-DIARIO-009] C03 Favoritos são da família', async () => {
    await renderFoods('/diary/add?member=marina');
    // The lists load once for both tabs: wait for Recentes, then open Favoritos (no group title there, as in the prototype).
    await screen.findByText('Recentes', { selector: '.mfp-nutri-group' });
    fireEvent.click(screen.getByRole('tab', { name: 'Favoritos' }));
    await waitFor(() => expect(screen.getByRole('tab', { name: 'Favoritos' }).getAttribute('aria-selected')).toBe('true'));
    expect(screen.queryByText('Recentes', { selector: '.mfp-nutri-group' })).toBeNull();
    // Guilherme marcou o pão italiano; ele aparece também no diário da Marina.
    expect(names()).toContain('Pão italiano');
  });
});
