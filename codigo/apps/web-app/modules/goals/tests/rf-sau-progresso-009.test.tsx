// @vitest-environment jsdom
// RF-SAU-PROGRESSO-009 Peso e medidas na unidade do usuário, on the web-app over the fake health gateway: the service
// keeps kg and cm with two decimals, the screen shows and takes lb and in with up to one decimal (RN-SAU-PROGRESSO-012).
import { IMPERIAL_UNITS, configureMemberPreferences, refreshMemberPreferences, type UnitChoice } from '@mfp/web-navigation';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MARINA } from '../src/adapters/outbound/fake-health-gateway.ts';
import { formatValue, toShown, toStored } from '../src/adapters/inbound/ui/format.ts';
import { renderGoals } from './harness.tsx';
import { click, type } from './steps.ts';

async function useUnits(units: UnitChoice = IMPERIAL_UNITS): Promise<void> {
  configureMemberPreferences(
    { load: async () => ({ dismissedNotices: [], units: { value: units, updatedAt: '2026-12-08T12:00:00.000Z' } }), save: async () => undefined },
    { member: 'u-units', storage: null },
  );
  await refreshMemberPreferences();
}

afterEach(() => {
  cleanup();
  configureMemberPreferences(null);
});

describe('RF-SAU-PROGRESSO-009 Peso e medidas na unidade do usuário', () => {
  it('[RF-SAU-PROGRESSO-009] C01 Objetivo de peso em libras', async () => {
    await useUnits();
    expect(formatValue(82.4, 'kg')).toBe('181,7 lb');
    expect(formatValue(78, 'kg', true)).toBe('172 lb');
    await renderGoals('/goals');
    // "Chegar a 78 kg" with 81,4 kg as the last entry: the title stays as written (DEC-650), the values go to lb.
    const weight = (await screen.findByText('Chegar a 78 kg')).closest('a')!;
    expect(within(weight).getByText('179,5')).toBeTruthy();
    expect(within(weight).getByText('lb')).toBeTruthy();
    expect(within(weight).getByText('faltam 7,5 lb')).toBeTruthy();
  });

  it('[RF-SAU-PROGRESSO-009] C02 Registrar peso em libras', async () => {
    await useUnits();
    const { state } = await renderGoals('/goals/g-weight');
    await click('Registrar peso');
    const form = await screen.findByRole('dialog');
    expect(within(form).getByText('lb')).toBeTruthy();
    type('Peso', '180');
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar registro' }));
    await waitFor(() => expect(state.entries.some((e) => e.value === 81.65 && e.date === state.today)).toBe(true));
    const list = await screen.findByRole('list', { name: 'Registros' });
    await waitFor(() => expect(within(list).getAllByRole('button')[0]!.textContent).toContain('180,0 lb'));
  });

  it('[RF-SAU-PROGRESSO-009] C03 Medidas em polegadas', async () => {
    await useUnits();
    expect(formatValue(84, 'cm')).toBe('33,1 in');
    await renderGoals('/measurements/circumference-waist');
    const list = await screen.findByRole('list', { name: 'Registros' });
    for (const row of within(list).getAllByRole('button')) expect(row.textContent).toMatch(/ in/);
    expect(screen.queryByText(/\d cm/)).toBeNull();
  });

  it('[RF-SAU-PROGRESSO-009] C04 Gordura, dobras e desempenho não mudam', async () => {
    await useUnits();
    expect(formatValue(14.9, 'percent')).toBe('14,9%');
    expect(formatValue(12, 'mm')).toBe('12,0 mm');
    expect(formatValue(25, 'min', true)).toBe('25 min');
    expect(toShown(12, 'mm')).toBe(12);
    expect(toStored(25, 'min')).toBe(25);
  });

  it('[RF-SAU-PROGRESSO-009] C05 Criar objetivo em libras', async () => {
    await useUnits();
    const { state } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click('Continuar');
    type('Valor de partida', '190');
    type('Alvo', '170');
    expect((screen.getByLabelText('Nome do objetivo') as HTMLInputElement).value).toBe('Chegar a 170 lb');
    await click('Criar objetivo');
    await waitFor(() => expect(state.goals.some((g) => g.memberId === MARINA)).toBe(true));
    const goal = state.goals.find((g) => g.memberId === MARINA)!;
    expect(goal.title).toBe('Chegar a 170 lb');
    expect(goal.targetValue).toBe(77.11);
    expect(state.entries.filter((e) => e.memberId === MARINA).map((e) => e.value)).toEqual([86.18]);
  });
});
