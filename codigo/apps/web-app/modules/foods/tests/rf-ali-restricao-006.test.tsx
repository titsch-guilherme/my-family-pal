// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, family, formReady, heading, renderFoods } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-RESTRICAO-006 Marcar alérgenos e dietas de um alimento da família', () => {
  it('[RF-ALI-RESTRICAO-006] C01 Marcar depois de cadastrar', async () => {
    const h = await renderFoods('/foods/alimento-iogurte-de-morango-da-lia');
    await heading('Iogurte de morango da Lia');
    await click('Mais ações');
    await click('Alérgenos e dietas');
    await formReady();
    expect((screen.getByLabelText('Leite') as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByLabelText('Ovo'));
    expect(screen.getByText('Não: contém leite e ovo')).toBeTruthy();
    expect((screen.getByLabelText(/Vegana/) as HTMLInputElement).checked).toBe(false);
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Iogurte de morango da Lia')!.allergens).toEqual(['milk', 'egg']));
    expect(family(h.state, 'Iogurte de morango da Lia')!.notForDiets).toEqual(['vegan']);
    expect(await screen.findByText('Contém ovo')).toBeTruthy();
  });

  it('[RF-ALI-RESTRICAO-006] C02 Alimento do catálogo base', async () => {
    await renderFoods('/foods/alimento-arroz-branco-cozido');
    await heading('Arroz branco cozido');
    expect(screen.getByText(/Adicione à família para usar com as suas medidas e marcar alérgenos/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
    cleanup();
    await renderFoods('/foods/alimento-arroz-branco-cozido/allergens');
    expect(await screen.findByText('Não foi possível carregar')).toBeTruthy();
  });
});
