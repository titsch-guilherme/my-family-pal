// @vitest-environment jsdom
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, meal, renderFoods, summaryText } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-DIARIO-002 Navegar entre dias (passado e planejado no futuro)', () => {
  it('[RF-ALI-DIARIO-002] C01 Dia anterior pelas setas', async () => {
    const h = await renderFoods('/diary');
    await meal('Café da manhã');
    await click('Dia anterior');
    expect(await screen.findByText('Ontem')).toBeTruthy();
    expect(within(await meal('Café da manhã')).getByText('Tapioca com queijo')).toBeTruthy();
    expect(h.calls.getFoodDiary.mock.calls.some((c) => c[2] === '2026-12-11')).toBe(true);
    expect(screen.getByRole('button', { name: 'Hoje' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-002] C02 Escolher a data no calendário', async () => {
    const h = await renderFoods('/diary');
    await meal('Café da manhã');
    fireEvent.change(screen.getByLabelText('Escolher outra data', { selector: 'input' }), { target: { value: '2026-12-10' } });
    expect(await screen.findByText('Quinta-feira')).toBeTruthy();
    expect(h.calls.getFoodDiary.mock.calls.some((c) => c[2] === '2026-12-10')).toBe(true);
  });

  it('[RF-ALI-DIARIO-002] C03 Dia futuro mostra o planejado', async () => {
    await renderFoods('/diary?date=2026-12-13');
    expect(await screen.findByText('Planejado no cardápio. Consumo estimado se seguir o planejado.')).toBeTruthy();
    expect(within(await meal('Café da manhã')).getByText(/Planejado$/)).toBeTruthy();
    expect(await summaryText()).toContain('Estimado');
  });

  it('[RF-ALI-DIARIO-002] C04 Planejado não conta como consumido', async () => {
    await renderFoods('/diary?date=2026-12-13');
    await screen.findByText('Planejado no cardápio. Consumo estimado se seguir o planejado.');
    // No "Consumido" side: the summary is the estimate, and the future day has no add button.
    expect(await summaryText()).not.toContain('Consumido');
    expect(screen.queryByRole('button', { name: 'Adicionar' })).toBeNull();
  });

  it('[RF-ALI-DIARIO-002] C05 Dia futuro sem cardápio', async () => {
    await renderFoods('/diary?date=2026-12-14');
    expect(await screen.findByText('Ainda não há cardápio para este dia.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver o cardápio' })).toBeTruthy();
  });
});
