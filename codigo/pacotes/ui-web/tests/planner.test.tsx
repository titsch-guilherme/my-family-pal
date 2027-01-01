// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MonthGrid, TaskItem } from '../src/index.ts';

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
