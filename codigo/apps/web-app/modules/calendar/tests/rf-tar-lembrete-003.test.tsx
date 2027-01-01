// @vitest-environment jsdom
// The browser shows no reminder (RN-TAR-LEMBRETE-002): here it is what the form asks the service for.
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { instantOf } from '../src/domain/dates.ts';
import { cell, day, dialog, line, press, renderCalendar, renderNew, sheet, titles, type } from './harness.tsx';

describe('RF-TAR-LEMBRETE-003 Lembrar de um evento', () => {
  it('[RF-TAR-LEMBRETE-003] C01 one hour before, chosen in the form', async () => {
    const { calls } = await renderNew();
    type('Título', 'Consulta da Maya');
    type('Hora de início', '10:00');
    fireEvent.click(screen.getByText('30 minutos antes').closest('button')!);
    const box = within(await sheet('Lembretes'));
    fireEvent.click(box.getByRole('checkbox', { name: '30 minutos antes' }));
    fireEvent.click(box.getByRole('checkbox', { name: '1 hora antes' }));
    fireEvent.click(box.getByRole('button', { name: 'Pronto' }));
    press('Salvar');
    await waitFor(() => expect(calls.createEvent).toHaveBeenCalledOnce());
    expect(calls.createEvent.mock.calls[0]?.[0]).toMatchObject({ when: { start: instantOf('2026-12-08', '10:00') }, reminders: ['1hour'] });
  });

  it('[RF-TAR-LEMBRETE-003] C03 an event with a reminder is deleted, and leaves the calendar', async () => {
    const { calls } = await renderCalendar('/calendar');
    const today = await day(/^Terça-feira, 8 de dezembro/);
    await waitFor(() => expect(titles(today)).toContain('Consulta da Lia'));
    fireEvent.click(line(today, 'Consulta da Lia'));
    const details = within(await sheet('Consulta da Lia'));
    expect(await details.findByText('Lembrete 1 hora antes')).toBeTruthy();
    fireEvent.click(details.getByRole('button', { name: 'Excluir' }));
    fireEvent.click(within(await dialog('Excluir “Consulta da Lia”?')).getByRole('button', { name: 'Excluir' }));
    await cell(/^8 de dezembro, 3 eventos/);
    expect(calls.deleteEvent.mock.calls[0]?.[0]).toMatchObject({ eventId: 'e-consulta' });
  });
});
