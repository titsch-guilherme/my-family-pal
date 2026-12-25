// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { dialog, group, headings, isPressed, mark, press, renderNew, renderTasks, titles, type } from './harness.tsx';

const created = async (calls: { createRoutine: { mock: { calls: unknown[][] } } }) => {
  await waitFor(() => expect(calls.createRoutine.mock.calls).toHaveLength(1));
  return calls.createRoutine.mock.calls[0]?.[0];
};

describe('RF-TAR-ROTINA-001 Criar uma rotina', () => {
  it('[RF-TAR-ROTINA-001] C01 a daily routine, from the board to the board', async () => {
    const { calls, location } = await renderTasks();
    await group('Guilherme');
    press('Adicionar tarefa');
    const sheet = await screen.findByRole('dialog', { name: 'Adicionar tarefa' });
    fireEvent.click(within(sheet).getByText('Rotina'));
    await screen.findByRole('heading', { name: 'Nova rotina' });
    type('Título', '  Ler um capítulo ');
    press('Você');
    press('Salvar');
    expect(await created(calls as never)).toEqual({
      familyId: 'familia-guilherme',
      title: 'Ler um capítulo',
      memberIds: ['guilherme'],
      dayParts: ['morning'],
      startDate: '2026-12-08',
      recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1 },
    });
    await waitFor(() => expect(location()).toBe('/tasks'));
    await waitFor(async () => expect(titles(await group('Guilherme'))).toContain('Ler um capítulo'));
  });

  it('[RF-TAR-ROTINA-001] C02 every week, on Mondays and Wednesdays, at night', async () => {
    const { calls } = await renderNew('routine');
    type('Título', 'Praticar inglês');
    press('Marina');
    press('semanas');
    // The weekday of the start comes chosen.
    expect(isPressed('Terça-feira')).toBe(true);
    press('Terça-feira');
    press('Quarta-feira');
    press('Segunda-feira');
    press('Manhã');
    press('Noite');
    press('Salvar');
    expect(await created(calls as never)).toMatchObject({ memberIds: ['marina'], dayParts: ['evening'], recurrence: { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['MO', 'WE'] } });
  });

  it('[RF-TAR-ROTINA-001] C03 one mark for each part of the day', async () => {
    await renderNew('routine');
    type('Título', 'Dar água às plantas');
    press('Marina');
    press('Noite');
    press('Salvar');
    const marina = await group('Marina');
    await waitFor(() => expect(titles(marina).filter((x) => x === 'Dar água às plantas')).toHaveLength(2));
    expect(headings(marina)).toEqual(expect.arrayContaining(['Manhã', 'Noite']));
    mark(marina, 'Dar água às plantas');
    await waitFor(() => expect(within(marina).getAllByRole('checkbox', { name: 'Marcar Dar água às plantas como feita' })).toHaveLength(1));
  });

  it('[RF-TAR-ROTINA-001] C04 what is missing is pointed out, and nothing is created', async () => {
    const { calls } = await renderNew('routine');
    expect(screen.queryByRole('alert')).toBeNull();
    press('semanas');
    press('Terça-feira');
    press('Manhã');
    press('Salvar');
    for (const text of ['Escreva um título.', 'Escolha pelo menos um membro.', 'Escolha pelo menos um dia da semana.', 'Escolha pelo menos uma parte do dia.']) expect(await screen.findByText(text)).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText(/^Título/));
    type('Título', 'Ler');
    expect(screen.queryByText('Escreva um título.')).toBeNull();
    expect(calls.createRoutine).not.toHaveBeenCalled();
  });

  it('[RF-TAR-ROTINA-001] C05 without a chosen icon it is saved without one, and the chosen one goes along', async () => {
    const { calls } = await renderNew('routine');
    type('Título', 'Ler');
    press('Você');
    press('Escolher o ícone');
    const icons = await screen.findByRole('dialog', { name: 'Escolher o ícone' });
    expect(within(icons).getByRole('button', { name: 'Padrão' }).getAttribute('aria-pressed')).toBe('true');
    expect(within(icons).getAllByRole('button', { pressed: false })).toHaveLength(19);
    fireEvent.click(within(icons).getByRole('button', { name: 'Livro' }));
    press('Salvar');
    expect(await created(calls as never)).toMatchObject({ icon: 'book' });
  });

  it('[RF-TAR-ROTINA-001] description, stars and duration under "Mais opções"', async () => {
    const { calls } = await renderNew('routine');
    type('Título', 'Arrumar a cama');
    press('Theo');
    fireEvent.click(screen.getByText('Mais opções'));
    type('Descrição', 'Esticar o lençol e guardar o pijama.');
    expect(screen.getByText('36 de 500')).toBeTruthy();
    press('Mais uma estrela');
    press('Mais uma estrela');
    type('Duração', '181');
    press('Salvar');
    await waitFor(() => expect(screen.getByLabelText(/^Duração/).getAttribute('aria-invalid')).toBe('true'));
    type('Duração', '5');
    press('Salvar');
    expect(await created(calls as never)).toMatchObject({ description: 'Esticar o lençol e guardar o pijama.', stars: 2, durationMinutes: 5 });
  });

  it('leaving with something filled in asks first; leaving an untouched form does not', async () => {
    const { location } = await renderNew('routine');
    type('Título', 'Ler');
    press('Voltar');
    await dialog('Sair sem salvar?');
    press('Continuar aqui');
    expect((screen.getByLabelText(/^Título/) as HTMLInputElement).value).toBe('Ler');
    type('Título', '');
    press('Voltar');
    await waitFor(() => expect(location()).toBe('/tasks'));
  });

  it('a dependent is taken back to the board', async () => {
    const { location } = await renderTasks('/tasks/new?type=routine', { which: 'dependent' });
    await group('Theo');
    expect(location()).toBe('/tasks');
    expect(screen.queryByRole('button', { name: 'Adicionar tarefa' })).toBeNull();
  });
});
