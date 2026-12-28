// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { Slider, snapToBar } from '../src/index.ts';

afterEach(cleanup);

function Rice({ initial = 60 }: { readonly initial?: number }) {
  const [value, setValue] = useState(initial);
  return (
    <Slider
      label="Arroz branco cru"
      value={value}
      min={0}
      max={138}
      step={5}
      mark={46}
      valueText={`${value} g, na receita: 46 g`}
      format={(v) => String(Math.round(v))}
      parse={(text) => (/^\d+$/.test(text) ? Number(text) : null)}
      unit="g"
      numberLabel="Arroz branco cru, em g"
      reference="Na receita: 46 g"
      effect={value === 0 ? 'Não entra' : `${Math.round(value * 3.6)} kcal`}
      onChange={setValue}
    />
  );
}
const bar = () => screen.getByRole('slider', { name: 'Arroz branco cru' }) as HTMLInputElement;
const field = () => screen.getByRole('textbox', { name: 'Arroz branco cru, em g' }) as HTMLInputElement;

describe('Slider', () => {
  it('lands on the mark when it is near, and on the step elsewhere', () => {
    render(<Rice />);
    fireEvent.change(bar(), { target: { value: '47.9' } });
    expect(field().value).toBe('46');
    fireEvent.change(bar(), { target: { value: '71' } });
    expect(field().value).toBe('70');
    expect(bar().getAttribute('aria-valuetext')).toBe('70 g, na receita: 46 g');
    fireEvent.change(bar(), { target: { value: '1' } });
    expect(screen.getByText('Não entra')).toBeTruthy();
    expect(snapToBar(1.1, { min: 0.5, max: 3, step: 0.25, mark: 1 })).toBe(1);
  });

  it('moves with the keyboard: one step, five, and the ends, stopping at the mark', () => {
    render(<Rice initial={45} />);
    const press = (key: string) => {
      fireEvent.keyDown(bar(), { key });
      return field().value;
    };
    expect(press('ArrowRight')).toBe('46');
    expect(press('ArrowRight')).toBe('50');
    expect(press('ArrowLeft')).toBe('46');
    expect(press('ArrowLeft')).toBe('45');
    expect(press('PageUp')).toBe('70');
    expect(press('PageDown')).toBe('45');
    expect(press('End')).toBe('138');
    expect(press('Home')).toBe('0');
  });

  it('accepts a typed value past the end of the bar, and keeps the last one when it cannot be read', () => {
    render(<Rice />);
    fireEvent.change(field(), { target: { value: '200' } });
    expect(field().value).toBe('200');
    expect(bar().value).toBe('138');
    fireEvent.change(field(), { target: { value: '' } });
    expect(field().getAttribute('aria-invalid')).toBe('true');
    fireEvent.blur(field());
    expect(field().value).toBe('200');
  });
});
