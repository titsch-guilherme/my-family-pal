// @vitest-environment jsdom
// RN-ALI-CARDAPIO-028: the app left open over midnight. The clock of the screens is a variable the test moves.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, meal, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

const SUNDAY = new Date(2026, 11, 13, 0, 0, 1);
const clock = (at = new Date(2026, 11, 12, 21)) => {
  let now = at;
  return { now: () => now, turn: () => void (now = SUNDAY) };
};
const comeBack = () => act(() => void window.dispatchEvent(new Event('focus')));
const day = (name: RegExp) => screen.findByRole('button', { name });
const TODAY_SATURDAY = /^Hoje, sábado, 12/;
const TODAY_SUNDAY = /^Hoje, domingo, 13/;

describe('RN-ALI-CARDAPIO-028 Virada do dia no Diário', () => {
  it('[RF-ALI-DIARIO-001] C05 Virada do dia: à meia-noite o diário passa sozinho para o domingo', async () => {
    const { now, turn } = clock(new Date(2026, 11, 12, 23, 59, 59, 950));
    const h = await renderFoods('/diary', { now });
    await day(TODAY_SATURDAY);
    // With the day read, nothing else draws the screen again: only the clock of the screen can move it.
    await meal('Jantar');
    await act(() => new Promise((done) => setTimeout(done, 20)));
    turn();
    await day(TODAY_SUNDAY);
    await waitFor(() => expect(h.calls.getFoodDiary.mock.calls.at(-1)![2]).toBe('2026-12-13'));
  });

  it('[RF-ALI-DIARIO-001] C05 Virada do dia: passa ao voltar para o app, também com o dia de hoje no endereço', async () => {
    const { now, turn } = clock();
    await renderFoods('/diary?date=2026-12-12', { now });
    await day(TODAY_SATURDAY);
    turn();
    comeBack();
    await day(TODAY_SUNDAY);
  });

  it('[RF-ALI-DIARIO-001] C05 quem tinha escolhido outro dia continua nele', async () => {
    const { now, turn } = clock();
    await renderFoods('/diary?date=2026-12-09', { now });
    await day(/quarta-feira, 9/);
    turn();
    comeBack();
    await day(/quarta-feira, 9/);
  });

  it('[RF-ALI-DIARIO-001] C05 quem está registrando um alimento registra no sábado', async () => {
    const { now, turn } = clock();
    const h = await renderFoods('/diary/add?meal=dinner', { now });
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'suco');
    const item = (await screen.findByText('Suco de laranja', { selector: '.mfp-food-item__name' })).closest('.mfp-food-item') as HTMLElement;
    fireEvent.click(within(item).getAllByRole('button')[0]!);
    await screen.findByRole('textbox', { name: 'Quanto?' });
    turn();
    comeBack();
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ date: '2026-12-12', meal: 'dinner' });
  });

  it('[RF-ALI-DIARIO-001] C05 com um painel aberto, o dia só passa depois de fechar', async () => {
    const { now, turn } = clock();
    await renderFoods('/diary', { now });
    fireEvent.click(within(await meal('Jantar')).getByRole('button', { name: 'Copiar de outro dia' }));
    const sheet = await screen.findByRole('dialog');
    turn();
    comeBack();
    expect(screen.getByText('sábado, 12 de dezembro')).toBeTruthy();
    fireEvent.keyDown(sheet, { key: 'Escape' });
    await day(TODAY_SUNDAY);
  });

  /** From the search already open: picks the juice and logs it. */
  const logJuice = async () => {
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'suco');
    const item = (await screen.findByText('Suco de laranja', { selector: '.mfp-food-item__name' })).closest('.mfp-food-item') as HTMLElement;
    fireEvent.click(within(item).getAllByRole('button')[0]!);
    await screen.findByRole('textbox', { name: 'Quanto?' });
    await click('Registrar');
  };
  const loggedDay = async (h: Awaited<ReturnType<typeof renderFoods>>) => {
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    return h.calls.logFood.mock.calls[0]![1].date;
  };

  it('[RF-ALI-DIARIO-001] C05 a refeição escolhida no painel "Adicionar" depois da virada registra no sábado', async () => {
    const { now, turn } = clock();
    const h = await renderFoods('/diary', { now });
    await meal('Jantar');
    fireEvent.click(screen.getAllByRole('button', { name: /^Adicionar$|Adicionar alimento|Adicionar ao diário|^Registrar/ })[0]!);
    const sheet = await screen.findByRole('dialog');
    turn();
    comeBack();
    fireEvent.click(within(sheet).getByRole('button', { name: /^Jantar/ }));
    await logJuice();
    expect(await loggedDay(h)).toBe('2026-12-12');
  });

  it('[RF-ALI-DIARIO-001] C05 o registro aberto antes da virada ainda se altera depois dela', async () => {
    const { now, turn } = clock();
    await renderFoods('/diary', { now });
    fireEvent.click(within(await meal('Café da manhã')).getAllByRole('button', { name: /kcal/ })[0]!);
    const sheet = await screen.findByRole('dialog');
    turn();
    comeBack();
    fireEvent.click(within(sheet).getByRole('button', { name: /Alterar quantidade/ }));
    await screen.findByRole('button', { name: 'Salvar' });
  });

  it('[RF-ALI-DIARIO-001] C05 da busca para Calorias rápidas, com a virada no meio, registra no sábado', async () => {
    const { now, turn } = clock();
    const h = await renderFoods('/diary/add?meal=dinner', { now });
    await screen.findByLabelText('Buscar alimento ou receita');
    turn();
    comeBack();
    await click(/Calorias rápidas/);
    fireEvent.change(await screen.findByLabelText(/Calorias|kcal/i), { target: { value: '200' } });
    await click('Registrar');
    expect(await loggedDay(h)).toBe('2026-12-12');
  });

  it('[RF-ALI-DIARIO-001] C05 quem vai digitar o código e volta depois da virada registra no sábado', async () => {
    const { now, turn } = clock();
    const h = await renderFoods('/diary/add?meal=dinner', { now });
    await screen.findByLabelText('Buscar alimento ou receita');
    await click(/Código de barras/);
    await waitFor(() => expect(screen.queryByLabelText('Buscar alimento ou receita')).toBeNull());
    await screen.findByText('Digitar o código');
    turn();
    comeBack();
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    await logJuice();
    expect(await loggedDay(h)).toBe('2026-12-12');
  });
});
