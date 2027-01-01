// @vitest-environment jsdom
// RN-ALI-CARDAPIO-028: the app left open over midnight. The clock of the screens is a variable the test moves.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { meal, renderFoods, type } from './harness.tsx';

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
});
