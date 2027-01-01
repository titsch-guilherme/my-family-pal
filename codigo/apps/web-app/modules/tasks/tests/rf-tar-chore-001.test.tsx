// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { group, headings, pickDate, press, renderNew, renderTasks, setOnline, tick, titles, type, type Harness } from './harness.tsx';

const created = async ({ calls }: Harness) => {
  await waitFor(() => expect(calls.createChore).toHaveBeenCalledOnce());
  return calls.createChore.mock.calls[0]?.[0];
};
const checked = (name: RegExp) => (screen.getByRole('checkbox', { name }) as HTMLInputElement).checked;

describe('RF-TAR-CHORE-001 Criar uma tarefa doméstica', () => {
  it('[RF-TAR-CHORE-001] C01 with a date, and the board opens on that day', async () => {
    const harness = await renderNew('chore');
    type('Título', 'Comprar presente da Natália');
    pickDate('Data', '2026-12-28');
    press('Salvar');
    expect(await created(harness)).toEqual({ familyId: 'familia-guilherme', title: 'Comprar presente da Natália', assignment: { kind: 'members', memberIds: ['guilherme'] }, date: '2026-12-28' });
    await waitFor(() => expect(harness.location()).toBe('/tasks?date=2026-12-28'));
    await waitFor(async () => expect(titles(await group('Guilherme'))).toContain('Comprar presente da Natália'));
  });

  it('[RF-TAR-CHORE-001] C02 with an hour, and whether to remind at it', async () => {
    const harness = await renderNew('chore');
    type('Título', 'Tirar o lixo');
    expect(screen.queryByRole('checkbox', { name: /^Lembrar/ })).toBeNull();
    type('Hora', '18:30');
    expect(checked(/^Lembrar/)).toBe(true);
    tick(/^Lembrar/);
    press('Salvar');
    expect(await created(harness)).toMatchObject({ date: '2026-12-08', time: new Date(2026, 11, 8, 18, 30).toISOString(), reminder: false });
    const guilherme = await group('Guilherme');
    const row = await waitFor(() => within(guilherme).getByText('Tirar o lixo').closest('li') as HTMLElement);
    expect(row.textContent).toContain('18h30');
  });

  it('[RF-TAR-CHORE-001] C03 without a date it shows every day until it is done', async () => {
    const harness = await renderNew('chore');
    type('Título', 'Trocar a lâmpada');
    fireEvent.click(screen.getByLabelText(/^Data/));
    press('Sem data');
    expect(screen.getByText(/^Aparece todos os dias em “Sem data”/)).toBeTruthy();
    expect(screen.queryByLabelText(/^Hora/)).toBeNull();
    press('Salvar');
    expect(await created(harness)).not.toHaveProperty('date');
    const guilherme = await group('Guilherme');
    await waitFor(() => expect(titles(guilherme)).toContain('Trocar a lâmpada'));
    expect(headings(guilherme)).toContain('Sem data');
  });

  it('[RF-TAR-CHORE-001] C04 every week on Wednesdays until a day', async () => {
    const harness = await renderNew('chore');
    type('Título', 'Lavar o quintal');
    tick(/^Repetir/);
    press('Terça-feira');
    press('Quarta-feira');
    pickDate('Termina em', '2027-03-31');
    expect(screen.getByText('Se não for feita, fica pendente até quarta-feira, 16 de dez., quando a nova começa.')).toBeTruthy();
    press('Salvar');
    expect(await created(harness)).toMatchObject({ date: '2026-12-08', recurrence: { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['WE'], until: '2027-03-31' } });
  });

  it('[RF-TAR-CHORE-001] C05 what is missing is pointed out, and nothing is created', async () => {
    const { calls } = await renderNew('chore');
    tick(/^Repetir/);
    press('Você');
    pickDate('Termina em', '2026-12-08');
    press('Salvar');
    for (const text of ['Escreva um título.', 'Escolha pelo menos um membro.', 'O fim precisa ser depois de 8 de dez. de 2026.']) expect(await screen.findByText(text)).toBeTruthy();
    expect(calls.createChore).not.toHaveBeenCalled();
  });

  const pressed = () => [...document.querySelectorAll('[aria-pressed="true"]')].map((e) => e.getAttribute('aria-label') ?? e.textContent);

  it('[RF-TAR-CHORE-001] C07 every month on the last Tuesday, as the date says', async () => {
    const harness = await renderNew('chore');
    type('Título', 'Limpar a geladeira');
    pickDate('Data', '2026-12-29');
    tick(/^Repetir/);
    press('meses');
    expect(pressed()).toEqual(expect.arrayContaining(['Pela semana', 'Última', 'Terça-feira']));
    expect(screen.getByText('Toda última terça-feira do mês. Se não for feita, fica pendente até terça-feira, 26 de jan., quando a nova começa.')).toBeTruthy();
    // Another week and another weekday: the start stays, and the first time is the next one that fits.
    press('Primeira');
    press('Segunda-feira');
    press('Salvar');
    expect(await created(harness)).toMatchObject({ date: '2026-12-29', recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, week: 'first', weekday: 'MO' } });
  });

  it('[RF-TAR-CHORE-001] C08 every month on a day by its number', async () => {
    const harness = await renderNew('chore');
    type('Título', 'Pagar o aluguel');
    tick(/^Repetir/);
    press('meses');
    press('Pelo número do dia');
    const day = screen.getByLabelText('Dia do mês') as HTMLInputElement;
    expect(day.value).toBe('8');
    expect(screen.getByText('Num mês sem esse dia, vale o último.')).toBeTruthy();
    fireEvent.change(day, { target: { value: '10' } });
    // Not a day of any month: the last one that was stays.
    for (const wrong of ['', '0', '32']) fireEvent.change(day, { target: { value: wrong } });
    fireEvent.blur(day);
    expect(day.value).toBe('10');
    press('Salvar');
    expect(await created(harness)).toMatchObject({ date: '2026-12-08', recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: 10 } });
  });

  it('[RF-TAR-CHORE-001] C06 repeating fills the date with today and lets it change', async () => {
    await renderNew('chore');
    fireEvent.click(screen.getByLabelText(/^Data/));
    press('Sem data');
    tick(/^Repetir/);
    expect(screen.getByLabelText(/^Data/).textContent).toContain('8 dez 2026');
    // One that repeats always has a date.
    expect(screen.queryByRole('button', { name: 'Sem data' })).toBeNull();
    pickDate('Data', '2026-12-10');
    // The weekday nobody chose follows the date.
    expect(screen.getByRole('button', { name: 'Quinta-feira' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('[RF-TAR-CHORE-001] an open one says where it shows, and an empty search creates with the text', async () => {
    const harness = await renderTasks('/tasks/search?q=Pintar%20o%20muro');
    fireEvent.click(await screen.findByRole('link', { name: 'Criar “Pintar o muro”' }));
    await screen.findByRole('heading', { name: 'Nova tarefa doméstica' });
    press('Livre');
    expect(screen.getByText(/^Aparece em “Livres”/)).toBeTruthy();
    press('Salvar');
    expect(await created(harness)).toMatchObject({ title: 'Pintar o muro', assignment: { kind: 'open' } });
  });

  it('offline, what was filled in stays and nothing is sent', async () => {
    const { calls } = await renderNew('chore');
    type('Título', 'Tirar o lixo');
    act(() => setOnline(false));
    press('Salvar');
    expect((await screen.findByRole('alert')).textContent).toMatch(/^Você está sem conexão/);
    expect(calls.createChore).not.toHaveBeenCalled();
    expect((screen.getByLabelText(/^Título/) as HTMLInputElement).value).toBe('Tirar o lixo');
  });

  it('a double tap creates only one', async () => {
    const { calls } = await renderNew('chore');
    type('Título', 'Tirar o lixo');
    press('Salvar');
    fireEvent.submit(document.querySelector('form')!);
    await group('Guilherme');
    expect(calls.createChore).toHaveBeenCalledOnce();
  });
});
