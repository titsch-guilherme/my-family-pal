// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EnergySummary, EnergySummaryCompact, MealLog, energySummaryActionClass } from '../src/index.ts';

afterEach(cleanup);

const macros = [
  { kind: 'carbs', label: 'Carboidrato', text: '172 / 248 g', percent: 69, ariaLabel: 'Carboidrato: 172 de 248 g' },
  { kind: 'protein', label: 'Proteína', text: '60 / 138 g', percent: 43, ariaLabel: 'Proteína: 60 de 138 g' },
  { kind: 'fat', label: 'Gordura', text: '34 / 73 g', percent: 130, ariaLabel: 'Gordura: 34 de 73 g' },
] as const;

describe('EnergySummary', () => {
  it('ring, sides and one bar per macro (bars clamp at 100)', () => {
    render(
      <EnergySummary
        label="Resumo do dia"
        progress={0.57}
        ringLabel="Consumido 1.247 de 2.200 kcal"
        centerLabel="Restam"
        centerValue="953"
        centerUnit="kcal"
        sides={{ start: { label: 'Consumido', value: '1.247' }, end: { label: 'Meta', value: '2.200' } }}
        macros={macros}
        action={<a className={energySummaryActionClass('text')} href="#meta">Ajustar meta</a>}
      />,
    );
    const region = screen.getByRole('region', { name: 'Resumo do dia' });
    expect(within(region).getByRole('img', { name: 'Consumido 1.247 de 2.200 kcal' }).getAttribute('style')).toContain('0.57');
    expect(within(region).getByText('953')).toBeTruthy();
    expect(within(region).getAllByRole('progressbar').map((b) => b.getAttribute('aria-valuenow'))).toEqual(['69', '43', '100']);
    expect(within(region).getByRole('link', { name: 'Ajustar meta' }).className).toContain('mfp-energy-summary__action');
  });

  it('over the target: full ring, the --over variant and no error color class', () => {
    render(<EnergySummary label="Resumo do dia" progress={1.08} over ringLabel="x" centerLabel="Acima" centerValue="+150" centerUnit="kcal" sides={{ start: { label: 'Consumido', value: '1.950' }, end: { label: 'Meta', value: '1.800' } }} />);
    const region = screen.getByRole('region');
    expect(region.className).toContain('mfp-energy-summary--over');
    expect(region.className).not.toMatch(/danger|error/);
  });

  it('without a target: only the consumed and the hint, no ring role', () => {
    render(<EnergySummary label="Resumo do dia" progress={0} centerLabel="Consumido" centerValue="610" centerUnit="kcal hoje" hint="Defina uma meta para ver quanto falta." />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByText('Defina uma meta para ver quanto falta.')).toBeTruthy();
  });

  it('compact variant draws bars without the macro numbers', () => {
    render(<EnergySummaryCompact label="Resumo do dia" progress={0.57} main="Restam 953 kcal" sub="1.247 de 2.200 kcal" macros={macros.map((m) => ({ ...m, short: m.label[0]! }))} />);
    expect(screen.getAllByRole('progressbar')).toHaveLength(3);
    expect(screen.queryByText('172 / 248 g')).toBeNull();
  });
});

describe('MealLog', () => {
  it('head, situation with success only within the range, items as buttons and actions', () => {
    const open = vi.fn();
    render(
      <MealLog
        name="Café da manhã"
        range="Recomendado 440 a 660 kcal"
        total="462"
        unit="kcal"
        status={{ text: 'Dentro da faixa', within: true }}
        items={[{ id: 'e1', name: 'Pão italiano', meta: '2 fatias · 100 g', kcal: '228 kcal', onOpen: open }]}
        actions={<button type="button">Adicionar</button>}
      />,
    );
    const meal = screen.getByRole('article', { name: 'Café da manhã' });
    expect(within(meal).getByText('Dentro da faixa').className).toContain('mfp-meal-log__status--within');
    fireEvent.click(within(meal).getByRole('button', { name: /Pão italiano/ }));
    expect(open).toHaveBeenCalled();
    expect(within(meal).getByRole('button', { name: 'Adicionar' })).toBeTruthy();
  });

  it('below the range is neutral; planned strip; no range without a target', () => {
    render(<MealLog name="Jantar" total="0" unit="kcal" status={{ text: 'Abaixo da faixa', within: false }} items={[]} planned={{ text: 'No cardápio: Omelete', action: <button type="button">Comi o planejado</button> }} />);
    expect(screen.getByText('Abaixo da faixa').className).not.toContain('--within');
    expect(screen.getByRole('button', { name: 'Comi o planejado' })).toBeTruthy();
    expect(document.querySelector('.mfp-meal-log__range')).toBeNull();
    expect(document.querySelector('.mfp-meal-log__items')).toBeNull();
  });
});
