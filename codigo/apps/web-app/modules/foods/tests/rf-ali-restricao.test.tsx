// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { click, renderFoods } from './harness.tsx';

afterEach(cleanup);

const saveButton = () => screen.getByRole('button', { name: 'Salvar' }) as HTMLButtonElement;

describe('RF-ALI-RESTRICAO-001 Definir a dieta do membro', () => {
  it('[RF-ALI-RESTRICAO-001] C01 Escolher uma dieta', async () => {
    const state = createFakeFoodsState();
    state.diary.restrictions.marina = { diet: null, restrictions: [], excludedAllergens: [] };
    const h = await renderFoods('/diary/restrictions?member=marina', { state });
    fireEvent.click(await screen.findByRole('link', { name: 'Alterar: Dieta' }));
    fireEvent.click(await screen.findByRole('radio', { name: /^Vegetariana/ }));
    await click('Salvar');
    await waitFor(() => expect(h.calls.setDietaryRestrictions).toHaveBeenCalledWith('familia-guilherme', 'marina', 'vegetarian', []));
    expect(await screen.findByText('Restrições salvas. O próximo cardápio já considera.')).toBeTruthy();
    expect(await screen.findByText('Vegetariana')).toBeTruthy();
  });

  it('[RF-ALI-RESTRICAO-001] C02 Uma dieta por vez', async () => {
    await renderFoods('/diary/restrictions/diet?member=marina');
    const vegetarian = (await screen.findByRole('radio', { name: /^Vegetariana/ })) as HTMLInputElement;
    expect(vegetarian.checked).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: /^Vegana/ }));
    expect(vegetarian.checked).toBe(false);
    expect((screen.getByRole('radio', { name: /^Vegana/ }) as HTMLInputElement).checked).toBe(true);
  });

  it('[RF-ALI-RESTRICAO-001] C03 Sem dieta', async () => {
    const h = await renderFoods('/diary/restrictions/diet?member=marina');
    fireEvent.click(await screen.findByRole('radio', { name: 'Sem dieta específica' }));
    await click('Salvar');
    await waitFor(() => expect(h.calls.setDietaryRestrictions).toHaveBeenCalledWith('familia-guilherme', 'marina', null, []));
  });
});

describe('RF-ALI-RESTRICAO-002 Definir alergias e intolerâncias do membro', () => {
  it('[RF-ALI-RESTRICAO-002] C01 Marcar alergias', async () => {
    const state = createFakeFoodsState();
    state.diary.restrictions.guilherme = { diet: null, restrictions: [], excludedAllergens: [] };
    const h = await renderFoods('/diary/restrictions/allergies', { state });
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Intolerância à lactose' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Amendoim' }));
    await click('Salvar');
    await waitFor(() => expect(h.calls.setDietaryRestrictions).toHaveBeenCalledWith('familia-guilherme', 'guilherme', null, ['lactose-intolerance', 'allergy-peanut']));
    expect(await screen.findByText('Alergia a amendoim')).toBeTruthy();
  });

  it('[RF-ALI-RESTRICAO-002] C02 Salvar só quando muda', async () => {
    await renderFoods('/diary/restrictions/allergies');
    const lactose = await screen.findByRole('checkbox', { name: 'Intolerância à lactose' });
    expect(saveButton().disabled).toBe(true);
    fireEvent.click(lactose);
    expect(saveButton().disabled).toBe(false);
    fireEvent.click(lactose);
    expect(saveButton().disabled).toBe(true);
  });

  it('[RF-ALI-RESTRICAO-002] C03 Aviso de saúde: só na primeira abertura (RN-ALI-RESTRICAO-007)', async () => {
    localStorage.clear();
    const notice = 'Os avisos dependem dos dados informados em cada alimento e não substituem orientação médica.';
    await renderFoods('/diary/restrictions');
    expect(await screen.findByText(notice)).toBeTruthy();
    cleanup();
    await renderFoods('/diary/restrictions');
    await screen.findByRole('heading', { name: 'Dieta' });
    expect(screen.queryByText(notice)).toBeNull();
  });
});

describe('RF-ALI-RESTRICAO-003 Restrições de um dependente', () => {
  it('[RF-ALI-RESTRICAO-003] C01 Responsável define', async () => {
    const state = createFakeFoodsState();
    state.diary.restrictions.lia = { diet: null, restrictions: [], excludedAllergens: [] };
    const h = await renderFoods('/diary/restrictions/allergies?member=lia', { state });
    expect(await screen.findByText(/^Restrições da Lia\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Amendoim' }));
    await click('Salvar');
    await waitFor(() => expect(h.calls.setDietaryRestrictions).toHaveBeenCalledWith('familia-guilherme', 'lia', null, ['allergy-peanut']));
  });

  it('[RF-ALI-RESTRICAO-003] C02 Outro adulto da família', async () => {
    await renderFoods('/diary/restrictions?member=lia');
    expect(await screen.findByText('Restrições da Lia. Todo adulto da família é responsável por ela e pode alterar.')).toBeTruthy();
    expect(screen.getByText('Alergia a amendoim')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Alterar: Alergias e intolerâncias' })).toBeTruthy();
  });
});
