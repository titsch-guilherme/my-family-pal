// @vitest-environment jsdom
// RF-SAU-PROGRESSO-009 Peso e medidas na unidade do usuário, on the web-app over the fake health gateway: the service
// keeps kg and cm with two decimals, the screen shows and takes lb and in with up to one decimal (RN-SAU-PROGRESSO-012).
import { IMPERIAL_UNITS, INTERNATIONAL_UNITS, configureMemberPreferences, refreshMemberPreferences, type UnitChoice } from '@mfp/web-navigation';
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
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

  // The number typed so far was in the other unit: the field goes back to what it opened with (RN-SAU-PROGRESSO-012).
  const field = (label: string | RegExp) => screen.getByLabelText(label) as HTMLInputElement;

  it('[RF-SAU-PROGRESSO-009] C02 Registrar peso em libras - a preferência que chega com o registro aberto limpa o peso digitado', async () => {
    const { state } = await renderGoals('/goals/g-weight');
    await click('Registrar peso');
    const form = within(await screen.findByRole('dialog'));
    type('Peso', '80');
    type(/^Nota/, 'em jejum');
    await act(() => useUnits());
    expect(form.getByText('lb')).toBeTruthy();
    expect(field('Peso').value).toBe('');
    expect(field(/^Nota/).value).toBe('em jejum');
    expect(form.queryByText(/maior que zero/i)).toBeNull();
    const before = state.entries.length;
    fireEvent.click(form.getByRole('button', { name: 'Salvar registro' }));
    expect(state.entries).toHaveLength(before);
  });

  it('[RF-SAU-PROGRESSO-009] C02 Registrar peso em libras - a mudança só das medidas mantém o peso digitado', async () => {
    await renderGoals('/goals/g-weight');
    await click('Registrar peso');
    await screen.findByRole('dialog');
    type('Peso', '80');
    await act(() => useUnits({ ...INTERNATIONAL_UNITS, bodyMeasures: 'in' }));
    expect(field('Peso').value).toBe('80');
  });

  it('[RF-SAU-PROGRESSO-009] C02 Registrar peso em libras - a preferência que chega ao corrigir um registro mostra o peso em libras', async () => {
    await renderGoals('/goals/g-weight?state=registro');
    const form = within(await screen.findByRole('dialog'));
    const kg = Number(field('Peso').value.replace(',', '.'));
    await act(() => useUnits());
    expect(form.getByText('lb')).toBeTruthy();
    expect(Number(field('Peso').value.replace(',', '.'))).toBeCloseTo(kg / 0.45359237, 0);
  });

  it('[RF-SAU-PROGRESSO-009] C03 Medidas em polegadas - a preferência que chega com a avaliação aberta limpa só o que muda de unidade', async () => {
    await renderGoals('/measurements/assessment');
    await click(/^Escolher as medidas/, 'radio');
    await click('Continuar');
    await click('Peso');
    await click('Cintura');
    fireEvent.change(screen.getByRole('textbox', { name: 'Peso' }), { target: { value: '80' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Cintura' }), { target: { value: '90' } });
    await click('Salvar avaliação');
    await screen.findByRole('dialog');
    await act(() => useUnits({ ...INTERNATIONAL_UNITS, bodyMeasures: 'in' }));
    // The confirmation listed the waist in cm: it closes, and nothing was saved.
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect((screen.getByRole('textbox', { name: 'Cintura' }) as HTMLInputElement).value).toBe('');
    expect((screen.getByRole('textbox', { name: 'Peso' }) as HTMLInputElement).value).toBe('80');
  });

  it('[RF-SAU-PROGRESSO-009] C03 Medidas em polegadas - a preferência que chega mantém as dobras, que seguem em mm', async () => {
    await renderGoals('/measurements/assessment');
    await click('Continuar');
    type('Peitoral', '12,0');
    await act(() => useUnits());
    expect(field('Peitoral').value).toBe('12,0');
  });

  it('[RF-SAU-PROGRESSO-009] C05 Criar objetivo em libras - a preferência que chega com os valores abertos limpa o que foi digitado', async () => {
    await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click('Continuar');
    type('Valor de partida', '86');
    type('Alvo', '78');
    await act(() => useUnits());
    expect(field('Valor de partida').value).toBe('');
    expect(field('Alvo').value).toBe('');
  });

  it('[RF-SAU-PROGRESSO-009] C05 Criar objetivo em libras - a preferência que chega ao editar volta ao alvo gravado, em libras', async () => {
    await renderGoals('/goals/g-weight/edit');
    await screen.findByLabelText('Alvo');
    type('Alvo', '75');
    type('Nome do objetivo', 'Peso de antes');
    await act(() => useUnits());
    expect(field('Alvo').value).toBe('172');
    expect(field('Nome do objetivo').value).toBe('Peso de antes');
  });
});
