// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventItemContent, eventItemClass, MonthGrid, TaskItem } from '../src/index.ts';

afterEach(cleanup);

describe('TaskItem', () => {
  it('the circle marks, the text opens, and each has its own name', () => {
    const onToggle = vi.fn();
    const onOpen = vi.fn();
    render(<TaskItem title="Levar o lixo" tone={1} icon={<svg />} checkLabel="Marcar Levar o lixo como feita" onToggle={onToggle} onOpen={onOpen} meta={[false, '18h30', null]} stars={{ count: 3, word: 'estrelas' }} />);
    const item = screen.getByRole('listitem');
    expect(item.className).toBe('mfp-task-item mfp-task-item--tone-1');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Marcar Levar o lixo como feita', checked: false }));
    expect(onToggle).toHaveBeenCalledOnce();
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Levar o lixo/ }));
    expect(onOpen).toHaveBeenCalledOnce();
    expect([...item.querySelectorAll('.mfp-task-item__meta > span')].map((s) => s.textContent)).toEqual(['18h30', '3 estrelas']);
  });

  it('done and skipped have their own mark, not only a colour', () => {
    const { rerender } = render(<TaskItem title="Café" state="done" checkLabel="Desmarcar Café" onToggle={() => {}} />);
    expect(screen.getByRole('checkbox', { checked: true }).querySelector('svg')).toBeTruthy();
    rerender(<TaskItem title="Café" state="skipped" checkLabel="Marcar Café como feita" onToggle={() => {}} />);
    expect(screen.getByRole('listitem').className).toBe('mfp-task-item mfp-task-item--skipped');
    expect(screen.getByRole('checkbox', { checked: false }).querySelector('svg')).toBeTruthy();
  });

  it('a day still to come: the circle has no action and says why; no empty line of facts', () => {
    render(<TaskItem title="Treinar" checkLabel="Ainda não chegou o dia" />);
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getByRole('img', { name: 'Ainda não chegou o dia' }).getAttribute('aria-disabled')).toBe('true');
    expect(document.querySelector('.mfp-task-item__meta')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('MonthGrid', () => {
  it('puts the days of a habit under their weekdays, with what each one has', () => {
    const days = Array.from({ length: 31 }, (_, i) => ({ number: i + 1, state: i === 0 ? ('blank' as const) : i < 7 ? ('done' as const) : ('off' as const), today: i === 7, label: `Dia ${i + 1}` }));
    render(<MonthGrid variant="habit" label="Dezembro de 2026" weekdays={['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']} offset={2} days={days} />);
    expect(screen.getByRole('grid', { name: 'Dezembro de 2026' }).className).toBe('mfp-month-grid mfp-month-grid--habit');
    expect(screen.getAllByRole('columnheader')).toHaveLength(7);
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows.map((r) => r.children.length)).toEqual([7, 7, 7, 7, 7]);
    expect(rows[0]!.children[2]!.textContent).toBe('1');
    expect(screen.getByRole('gridcell', { name: 'Dia 1' }).className).toBe('mfp-month-grid__day');
    expect(screen.getByRole('gridcell', { name: 'Dia 2' }).className).toContain('mfp-month-grid__day--done');
    expect(screen.getByRole('gridcell', { name: 'Dia 8' }).getAttribute('aria-current')).toBe('date');
  });
});

describe('EventItem', () => {
  it('has the look of its kind: a layer has no bar of its own and a day in the month only the short line', () => {
    expect(eventItemClass({ tone: 2 })).toBe('mfp-event-item mfp-event-item--tone-2');
    expect(eventItemClass({ variant: 'stacked', busy: true, past: true })).toBe('mfp-event-item mfp-event-item--stacked mfp-event-item--busy mfp-event-item--past');
    expect(eventItemClass({ allDay: true })).toBe('mfp-event-item mfp-event-item--all-day');
    expect(eventItemClass({ allDay: true, layer: true })).toBe('mfp-event-item mfp-event-item--layer');
    expect(eventItemClass({ variant: 'chip', allDay: true, past: true, tone: 1 })).toBe('mfp-event-item mfp-event-item--tone-1 mfp-event-item--chip');
  });

  it('is read as one sentence, with the names of who takes part', () => {
    render(
      <a href="/x">
        <EventItemContent title="Consulta da Lia" time={{ start: '14h', end: '15h', label: '14h às 15h' }} meta="Clínica Girassol" people={[{ id: 'lia', name: 'Lia', tone: 4 }, { id: 'marina', name: 'Marina', tone: 2 }]} peopleLabel="Lia e Marina" />
      </a>,
    );
    expect(screen.getByRole('link').getAttribute('href')).toBe('/x');
    expect(document.querySelector('.mfp-event-item__time > .mfp-visually-hidden')?.textContent).toBe('14h às 15h');
    expect(document.querySelector('.mfp-event-item__time > [aria-hidden]')?.textContent).toBe('14h 15h');
    expect([...screen.getByRole('img', { name: 'Lia e Marina' }).children].map((a) => a.className)).toEqual(['mfp-avatar mfp-avatar--sm mfp-avatar--tone-4', 'mfp-avatar mfp-avatar--sm mfp-avatar--tone-2']);
  });
});

describe('MonthGrid with events', () => {
  const events = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `${i}`, text: `${i}h Evento`, look: { tone: 1 as const } }));
  const days = Array.from({ length: 14 }, (_, i) => ({ date: `2026-12-${String(i + 6).padStart(2, '0')}`, number: i + 6, today: i === 2, events: events(i === 2 ? 5 : 0), label: `Dia ${i + 6}`, outside: i === 13 }));
  const grid = { label: 'Dezembro de 2026', weekdays: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], days, selected: '2026-12-08' };

  it('says how many do not fit, as dots or as titles', () => {
    const { rerender } = render(<MonthGrid {...grid} onSelect={() => {}} />);
    const today = screen.getByRole('gridcell', { name: 'Dia 8', selected: true });
    expect(today.getAttribute('aria-current')).toBe('date');
    expect(today.querySelectorAll('.mfp-month-grid__dot--tone-1')).toHaveLength(3);
    expect(today.querySelector('.mfp-month-grid__dots')?.textContent).toBe('+2');
    rerender(<MonthGrid {...grid} titles onSelect={() => {}} />);
    expect(today.querySelector('.mfp-month-grid__events')?.textContent).toBe('0h Evento1h Evento+3');
  });

  it('is one stop of the Tab key, and the arrows go by day and by week', () => {
    const onSelect = vi.fn();
    render(<MonthGrid {...grid} onSelect={onSelect} />);
    expect(screen.getAllByRole('gridcell').filter((d) => d.tabIndex === 0).map((d) => d.getAttribute('aria-label'))).toEqual(['Dia 8']);
    const go = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    screen.getByRole('gridcell', { name: 'Dia 8' }).focus();
    go('ArrowDown');
    go('ArrowRight');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Dia 16');
    go('ArrowUp');
    go('ArrowUp');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Dia 9');
    fireEvent.click(document.activeElement!);
    expect(onSelect).toHaveBeenCalledWith('2026-12-09');
  });
});
