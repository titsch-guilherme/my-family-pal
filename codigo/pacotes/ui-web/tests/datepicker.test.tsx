// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DateField, addMonths, formatShortDate, parseTypedDate, type DateFieldLabels, type DateFieldProps } from '../src/index.ts';

afterEach(cleanup);

const labels: DateFieldLabels = {
  choose: 'Escolher data',
  today: 'Hoje',
  yesterday: 'Ontem',
  inMonths: (n) => (n === 1 ? 'Em 1 mês' : `Em ${n} meses`),
  use: (date) => `Usar ${date}`,
  previousMonth: 'Mês anterior',
  nextMonth: 'Próximo mês',
  previousYear: 'Ano anterior',
  nextYear: 'Próximo ano',
  chooseMonth: 'Escolher mês e ano',
  typeDate: 'Digitar',
  calendar: 'Calendário',
  mask: 'dd/mm/aaaa',
  invalid: 'Informe uma data válida.',
  dayToday: (day) => `${day}, hoje`,
  noteMax: 'Datas futuras não podem ser escolhidas.',
  noteMin: 'Só datas depois de hoje podem ser escolhidas.',
};

function Harness(props: Partial<DateFieldProps> & { readonly initial?: string; readonly spy?: (value: string) => void }) {
  const { initial = '', spy, ...rest } = props;
  const [value, setValue] = useState(initial);
  return (
    <DateField
      label="Data"
      value={value}
      onChange={(next) => {
        setValue(next);
        spy?.(next);
      }}
      today="2026-12-08"
      locale="pt-BR"
      labels={labels}
      {...rest}
    />
  );
}

const field = () => screen.getByRole('button', { name: /^Data/ });

describe('DateField', () => {
  it('mostra a data curta do idioma, com Hoje/Ontem em 700, e o vazio', () => {
    const { rerender } = render(<DateField label="Data" value="2026-12-08" onChange={() => {}} today="2026-12-08" locale="pt-BR" labels={labels} />);
    expect(field().textContent).toBe('Hoje · 8 dez 2026');
    expect(field().querySelector('.mfp-date-field__relative')?.textContent).toBe('Hoje');
    rerender(<DateField label="Data" value="2026-12-07" onChange={() => {}} today="2026-12-08" locale="pt-BR" labels={labels} />);
    expect(field().textContent).toBe('Ontem · 7 dez 2026');
    rerender(<DateField label="Data" value="2027-02-28" onChange={() => {}} today="2026-12-08" locale="pt-BR" labels={labels} />);
    expect(field().textContent).toBe('28 fev 2027');
    rerender(<DateField label="Data" value="" onChange={() => {}} today="2026-12-08" locale="pt-BR" labels={labels} />);
    expect(field().querySelector('.mfp-date-field__value--empty')?.textContent).toBe('Escolher data');
    expect(field().getAttribute('aria-haspopup')).toBe('dialog');
  });

  it('erro: borda do Field, aria-invalid e a mensagem', () => {
    render(<DateField label="Data" value="2026-12-11" onChange={() => {}} today="2026-12-08" max="2026-12-08" locale="pt-BR" labels={labels} error="A data não pode ser no futuro." />);
    expect(field().getAttribute('aria-invalid')).toBe('true');
    expect(field().closest('.mfp-field')?.classList.contains('mfp-field--error')).toBe(true);
    expect(screen.getByRole('alert').textContent).toBe('A data não pode ser no futuro.');
    expect(field().textContent).toBe('11 dez 2026');
  });

  it('painel (medium+): grade com hoje, selecionado, futuros desativados e nota; um dia escolhe e fecha', () => {
    const spy = vi.fn();
    render(<Harness presentation="popover" max="2026-12-08" shortcuts="record" initial="2026-12-01" spy={spy} />);
    fireEvent.click(field());
    expect(field().getAttribute('aria-expanded')).toBe('true');
    const dialog = screen.getByRole('dialog', { name: 'Data' });
    expect(within(dialog).getByRole('button', { name: 'dezembro de 2026, escolher mês e ano' }).textContent).toBe('Dezembro de 2026');
    expect(within(dialog).getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']);
    const today = within(dialog).getByRole('button', { name: 'terça-feira, 8 de dezembro de 2026, hoje' });
    expect(today.getAttribute('aria-current')).toBe('date');
    const future = within(dialog).getByRole('button', { name: 'quarta-feira, 9 de dezembro de 2026' });
    expect(future.getAttribute('aria-disabled')).toBe('true');
    expect(within(dialog).getByRole('button', { name: 'Próximo mês' })).toHaveProperty('disabled', true);
    expect(within(dialog).getByText('Datas futuras não podem ser escolhidas.')).toBeTruthy();
    const selected = within(dialog).getByRole('button', { name: 'terça-feira, 1 de dezembro de 2026' });
    expect(selected.closest('td')?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(selected);
    fireEvent.click(future);
    expect(spy).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole('button', { name: 'sexta-feira, 4 de dezembro de 2026' }));
    expect(spy).toHaveBeenCalledWith('2026-12-04');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(field().textContent).toBe('4 dez 2026');
    expect(document.activeElement).toBe(field());
  });

  it('teclado: setas, Home/End, Page Up/Down (Shift = ano), Esc fecha e devolve o foco', () => {
    render(<Harness presentation="popover" initial="2026-12-08" />);
    fireEvent.click(field());
    const grid = screen.getByRole('grid');
    const focusedLabel = () => (document.activeElement as HTMLElement).getAttribute('aria-label');
    fireEvent.keyDown(grid, { key: 'ArrowRight' });
    expect(focusedLabel()).toBe('quarta-feira, 9 de dezembro de 2026');
    fireEvent.keyDown(grid, { key: 'ArrowDown' });
    expect(focusedLabel()).toBe('quarta-feira, 16 de dezembro de 2026');
    fireEvent.keyDown(grid, { key: 'Home' });
    expect(focusedLabel()).toBe('domingo, 13 de dezembro de 2026');
    fireEvent.keyDown(grid, { key: 'End' });
    expect(focusedLabel()).toBe('sábado, 19 de dezembro de 2026');
    fireEvent.keyDown(screen.getByRole('grid'), { key: 'PageDown' });
    expect(focusedLabel()).toBe('terça-feira, 19 de janeiro de 2027');
    fireEvent.keyDown(screen.getByRole('grid'), { key: 'PageUp', shiftKey: true });
    expect(focusedLabel()).toBe('segunda-feira, 19 de janeiro de 2026');
    fireEvent.keyDown(screen.getByRole('grid'), { key: 'ArrowUp' });
    expect(focusedLabel()).toBe('segunda-feira, 12 de janeiro de 2026');
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(field());
  });

  it('folha (compact): um dia só seleciona; "Usar 4 de dezembro" confirma', () => {
    const spy = vi.fn();
    render(<Harness presentation="sheet" max="2026-12-08" shortcuts="record" initial="2026-12-08" spy={spy} />);
    fireEvent.click(field());
    const sheet = screen.getByRole('dialog', { name: 'Data' });
    expect(sheet.classList.contains('mfp-sheet')).toBe(true);
    fireEvent.click(within(sheet).getByRole('button', { name: 'sexta-feira, 4 de dezembro de 2026' }));
    expect(spy).not.toHaveBeenCalled();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Usar 4 de dezembro' }));
    expect(spy).toHaveBeenCalledWith('2026-12-04');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('atalhos: registro Hoje/Ontem; prazo Em 1/3/6 meses com min = amanhã', () => {
    const spy = vi.fn();
    const { unmount } = render(<Harness presentation="popover" max="2026-12-08" shortcuts="record" initial="2026-12-01" spy={spy} />);
    fireEvent.click(field());
    fireEvent.click(screen.getByRole('button', { name: 'Ontem' }));
    expect(spy).toHaveBeenLastCalledWith('2026-12-07');
    unmount();
    render(<Harness presentation="popover" min="2026-12-09" shortcuts="deadline" spy={spy} />);
    fireEvent.click(field());
    expect(screen.getAllByRole('button', { name: /^Em / }).map((b) => b.textContent)).toEqual(['Em 1 mês', 'Em 3 meses', 'Em 6 meses']);
    expect(screen.getByText('Só datas depois de hoje podem ser escolhidas.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Mês anterior' })).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: 'Em 3 meses' }));
    expect(spy).toHaveBeenLastCalledWith('2027-03-08');
  });

  it('campo opcional: um atalho tira a data, só quando há uma', () => {
    const spy = vi.fn();
    render(<Harness presentation="sheet" clearLabel="Sem data" initial="2026-12-09" spy={spy} />);
    fireEvent.click(field());
    fireEvent.click(screen.getByRole('button', { name: 'Sem data' }));
    expect(spy).toHaveBeenLastCalledWith('');
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(field());
    expect(screen.queryByRole('button', { name: 'Sem data' })).toBeNull();
  });

  it('mês e ano: o título troca a grade pelos meses', () => {
    render(<Harness presentation="popover" initial="2026-12-08" />);
    fireEvent.click(field());
    fireEvent.click(screen.getByRole('button', { name: /escolher mês e ano/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Ano anterior' }));
    fireEvent.click(screen.getByRole('button', { name: 'mar' }));
    expect(screen.getByRole('grid').getAttribute('aria-label')).toBe('março de 2025');
  });

  it('digitar: máscara do idioma, data inválida dá erro, Enter confirma; fora do limite vai para o campo', () => {
    const spy = vi.fn();
    render(<Harness presentation="popover" max="2026-12-08" initial="2026-12-08" spy={spy} />);
    fireEvent.click(field());
    fireEvent.click(screen.getByRole('button', { name: 'Digitar' }));
    const input = screen.getByPlaceholderText('dd/mm/aaaa') as HTMLInputElement;
    expect(input.value).toBe('08/12/2026');
    fireEvent.change(input, { target: { value: '31/02/2026' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByRole('alert').textContent).toBe('Informe uma data válida.');
    fireEvent.change(input, { target: { value: '03/11/2026' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(spy).toHaveBeenCalledWith('2026-11-03');
    expect(field().textContent).toBe('3 nov 2026');
    fireEvent.click(field());
    fireEvent.click(screen.getByRole('button', { name: 'Digitar' }));
    fireEvent.change(screen.getByPlaceholderText('dd/mm/aaaa'), { target: { value: '10/12/2026' } });
    fireEvent.keyDown(screen.getByPlaceholderText('dd/mm/aaaa'), { key: 'Enter' });
    expect(spy).toHaveBeenLastCalledWith('2026-12-10');
  });

  it('funções de data', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(formatShortDate('2026-12-08', 'en-US')).toBe('Dec 8, 2026');
    expect(parseTypedDate('12/08/2026', 'mm/dd/yyyy')).toBe('2026-12-08');
    expect(parseTypedDate('8/12/26', 'dd/mm/aaaa')).toBeNull();
  });
});
