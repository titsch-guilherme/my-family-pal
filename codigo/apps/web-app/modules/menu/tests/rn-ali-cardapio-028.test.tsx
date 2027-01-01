// @vitest-environment jsdom
// RN-ALI-CARDAPIO-028: the app left open over midnight. The clock of the screens is a variable the test moves.
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { click, renderMenu } from './harness.tsx';

const NIGHT = new Date(2026, 11, 12, 23, 59, 59, 950);
const SUNDAY = new Date(2026, 11, 13, 0, 0, 1);
const clock = (at = new Date(2026, 11, 12, 21)) => {
  let now = at;
  return { now: () => now, turn: (to = SUNDAY) => void (now = to) };
};
const comeBack = () => act(() => void window.dispatchEvent(new Event('focus')));
const dayOpen = async (name: string) => waitFor(() => expect(screen.getByRole('radio', { name }).getAttribute('aria-checked')).toBe('true'));

describe('RN-ALI-CARDAPIO-028 Virada do dia no Cardápio', () => {
  it('[RF-ALI-CARDAPIO-001] C03 Virada do dia: à meia-noite o Cardápio passa sozinho para o domingo', async () => {
    const { now, turn } = clock(NIGHT);
    await renderMenu('/menu', { now });
    await dayOpen('Sáb 12');
    turn();
    await dayOpen('Dom 13');
    expect(screen.getByText(/^Domingo, 13.*· hoje$/i)).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-001] C03 Virada do dia: passa ao voltar para o app, também com o dia de hoje no endereço', async () => {
    const { now, turn } = clock();
    const h = await renderMenu('/menu?week=2026-12-07&day=2026-12-12', { now });
    await dayOpen('Sáb 12');
    turn();
    comeBack();
    await dayOpen('Dom 13');
    expect(h.location()).toBe('/menu');
  });

  it('[RF-ALI-CARDAPIO-001] C03 Virada do dia: na segunda, passa para a semana nova', async () => {
    const { now, turn } = clock(new Date(2026, 11, 13, 21));
    await renderMenu('/menu?week=2026-12-07', { now });
    await dayOpen('Dom 13');
    turn(new Date(2026, 11, 14, 7));
    comeBack();
    expect(await screen.findByText(/^14 a 20 de dezembro/)).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-001] C03 quem tinha escolhido outro dia continua nele', async () => {
    const { now, turn } = clock();
    await renderMenu('/menu', { now });
    fireEvent.click(await screen.findByRole('radio', { name: 'Qua 9' }));
    await dayOpen('Qua 9');
    turn();
    comeBack();
    await dayOpen('Qua 9');
  });

  it('[RF-ALI-CARDAPIO-001] C03 em "Ajustar refeição", a tela continua no sábado até salvar', async () => {
    const { now, turn } = clock();
    const h = await renderMenu('/menu/meal?week=2026-12-07&date=2026-12-12&meal=lunch', { now });
    await screen.findByRole('button', { name: 'Salvar' });
    turn();
    comeBack();
    expect(h.location()).toContain('date=2026-12-12');
    await click('Salvar');
    await dayOpen('Dom 13');
  });

  it('[RF-ALI-CARDAPIO-001] C03 com um painel aberto, o dia só passa depois de fechar', async () => {
    const { now, turn } = clock();
    await renderMenu('/menu', { now });
    await dayOpen('Sáb 12');
    await click('Mais ações');
    turn();
    comeBack();
    expect(screen.getByRole('button', { name: /Limpar sábado, 12/ })).toBeTruthy();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    await dayOpen('Dom 13');
  });

  it('[RF-ALI-CARDAPIO-011] "Hoje" mostra o domingo como hoje', async () => {
    const { now, turn } = clock();
    await renderMenu('/menu/today', { now });
    expect(await screen.findByText(/Hoje.*sábado/i)).toBeTruthy();
    turn();
    comeBack();
    expect(await screen.findByText(/Hoje.*domingo/i)).toBeTruthy();
  });
});
