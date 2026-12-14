// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { meal, renderFoods } from './harness.tsx';

afterEach(cleanup);

const plannedEntries = (h: Awaited<ReturnType<typeof renderFoods>>, memberId: string) => h.state.diary.entries.filter((e) => e.memberId === memberId && e.date === '2026-12-12' && e.kind === 'planned' && e.meal === 'dinner');

describe('RF-ALI-DIARIO-006 Registrar a refeição planejada no cardápio ("Comi o planejado")', () => {
  it('[RF-ALI-DIARIO-006] C01 Comi o planejado: o jantar ganha a receita com a porção do cardápio e a marca "do cardápio"', async () => {
    const h = await renderFoods('/diary');
    const dinner = await meal('Jantar');
    expect(within(dinner).getByText('Omelete de legumes')).toBeTruthy();
    expect(dinner.textContent).toContain('No cardápio: Omelete de legumes · 1,25 porções');
    fireEvent.click(within(dinner).getByRole('button', { name: 'Comi o planejado' }));
    expect(await screen.findByText('Jantar registrado: Omelete de legumes, 1,25 porções.')).toBeTruthy();
    expect(h.calls.logPlannedMeal).toHaveBeenCalledWith(expect.any(String), { memberId: 'guilherme', date: '2026-12-12', meal: 'dinner' });
    await waitFor(async () => expect(within(await meal('Jantar')).queryByRole('button', { name: 'Comi o planejado' })).toBeNull());
    const after = await meal('Jantar');
    expect(after.textContent).toContain('1,25 porções · do cardápio');
    expect(plannedEntries(h, 'guilherme')).toHaveLength(1);
  });

  it('[RF-ALI-DIARIO-006] C02 Comi diferente: mudar a porção para 1 mantém a marca "do cardápio"', async () => {
    const h = await renderFoods('/diary');
    fireEvent.click(within(await meal('Jantar')).getByRole('button', { name: 'Comi o planejado' }));
    await screen.findByText(/^Jantar registrado/);
    const entry = plannedEntries(h, 'guilherme')[0]!;
    await h.gateway.updateDiaryEntry('familia-exemplo', entry.entryId, { quantity: 1 });
    const updated = plannedEntries(h, 'guilherme')[0]!;
    expect(updated.quantity).toBe(1);
    expect(updated.kind).toBe('planned');
    expect(updated.values.kcal).toBe(410);
  });

  it('[RF-ALI-DIARIO-006] C03 Sem cardápio para a refeição: o almoço não mostra "Comi o planejado"', async () => {
    await renderFoods('/diary');
    const lunch = await meal('Almoço');
    expect(within(lunch).queryByRole('button', { name: 'Comi o planejado' })).toBeNull();
    expect(within(await meal('Jantar')).getByRole('button', { name: 'Comi o planejado' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-006] C04 Membro sem meta: o registro usa 1 porção', async () => {
    const h = await renderFoods('/diary?member=lia');
    const dinner = await meal('Jantar');
    fireEvent.click(within(dinner).getByRole('button', { name: 'Comi o planejado' }));
    expect(await screen.findByText('Jantar registrado: Omelete de legumes, 1 porção.')).toBeTruthy();
    expect(plannedEntries(h, 'lia')[0]!.quantity).toBe(1);
  });
});
