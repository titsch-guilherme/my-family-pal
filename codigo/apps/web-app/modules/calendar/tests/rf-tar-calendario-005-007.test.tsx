// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { cell, day, line, renderCalendar, sheet, titles } from './harness.tsx';

/** Keys so close together that nothing else runs in between; each one goes after what the field shows by then. */
const typeFast = (field: HTMLInputElement, keys: ReadonlyArray<string>) =>
  act(() => {
    for (const key of keys) {
      const typed = `${field.value}${key}`;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, typed);
      field.dispatchEvent(new InputEvent('input', { bubbles: true, data: key }));
      // What was just typed is still there when the handler ends.
      expect(field.value).toBe(typed);
    }
  });

describe('RF-TAR-CALENDARIO-005 Buscar no calendário', () => {
  it('[RF-TAR-CALENDARIO-005] C01 from the next ones to the past ones, and opens in the calendar', async () => {
    const { location } = await renderCalendar('/calendar/search');
    fireEvent.change(await screen.findByLabelText('Buscar'), { target: { value: 'consulta' } });
    const next = await screen.findByRole('region', { name: 'Próximos' });
    expect(titles(next)).toEqual(['Consulta da Lia', 'Consulta da Marina']);
    expect([...next.querySelectorAll('h3')].map((h) => h.textContent)).toEqual(['Hoje, 8 de dez.', 'ter., 12 de jan. de 2027']);
    expect(titles(screen.getByRole('region', { name: 'Passados' }))).toEqual(['Consulta do Theo']);
    fireEvent.click(line(next, 'Consulta da Marina'));
    expect(await sheet('Consulta da Marina')).toBeTruthy();
    expect(location()).toBe('/calendar?date=2027-01-12&event=e-consulta-marina');
  });

  it('[RF-TAR-CALENDARIO-005] C02 says that nothing was found', async () => {
    await renderCalendar('/calendar/search?q=zebra');
    expect(await screen.findByText('Nenhum evento com esse texto')).toBeTruthy();
  });

  it('[RF-TAR-CALENDARIO-005] typing fast loses no letter, and the address follows', async () => {
    const { location } = await renderCalendar('/calendar/search');
    const field = (await screen.findByLabelText('Buscar')) as HTMLInputElement;
    typeFast(field, [...'reunião da lia']);
    expect(field.value).toBe('reunião da lia');
    await waitFor(() => expect(new URLSearchParams(location().split('?')[1]).get('q')).toBe('reunião da lia'));
  });

  it('[RF-TAR-CALENDARIO-005] one letter is not asked', async () => {
    const { calls } = await renderCalendar('/calendar/search?q=c');
    await screen.findByLabelText('Buscar');
    expect(calls.search).not.toHaveBeenCalled();
  });
});

describe('RF-TAR-CALENDARIO-007 O calendário do dependente com conta', () => {
  it('[RF-TAR-CALENDARIO-007] C01 sees their events and the ones of the whole family', async () => {
    await renderCalendar('/calendar', { which: 'dependent' });
    expect(titles(await day(/^Terça-feira, 8 de dezembro/))).toEqual(['Dentista do Theo', 'Natação']);
    expect(await cell(/^2 de dezembro, sem eventos/)).toBeTruthy();
    expect(await cell(/^5 de dezembro, 1 evento/)).toBeTruthy();
  });

  it('[RF-TAR-CALENDARIO-007] C02 only reads', async () => {
    const { location } = await renderCalendar('/calendar', { which: 'dependent' });
    const list = await day(/^Terça-feira, 8 de dezembro/);
    expect(screen.queryByRole('link', { name: 'Novo evento' })).toBeNull();
    fireEvent.click(line(list, 'Dentista do Theo'));
    const details = await sheet('Dentista do Theo');
    expect(await within(details).findByText('Criado por Guilherme. Para mudar, fale com um adulto da família.')).toBeTruthy();
    expect(within(details).queryByRole('button', { name: /Editar|Excluir/ })).toBeNull();
    expect(location()).toContain('event=e-dentista');
  });

  it('[RF-TAR-CALENDARIO-007] C02 the address of the form goes back to the calendar', async () => {
    const { location } = await renderCalendar('/calendar/new', { which: 'dependent' });
    await waitFor(() => expect(location()).toBe('/calendar'));
  });
});
