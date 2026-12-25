// @vitest-environment jsdom
// The workout in progress inside the assistant (component in 3-aprovado/WorkoutCoach).
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkoutCoach, WorkoutCoachCollapsed, WorkoutCoachStrip, type WorkoutCoachProps } from '../src/index.ts';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const panel = (props: Partial<WorkoutCoachProps> = {}) => (
  <WorkoutCoach variant="set" label="Treino em andamento" workout="Puxar 1" progress="Exercício 5 de 7 · 31:20 de treino" leaveLabel="Sair do modo treino" onLeave={() => {}} exercise="Puxada na polia" status="Série 2 de 4" {...props} />
);
const weight = (onStep: (direction: -1 | 1) => void) => ({ label: 'Carga', value: '30', unit: 'kg', decreaseLabel: 'Diminuir carga', increaseLabel: 'Aumentar carga', onStep });

describe('WorkoutCoach', () => {
  it('is a named region with the exercise, whose workout it is and one main action', () => {
    const log = vi.fn();
    render(panel({ target: { name: 'Lia', label: 'Treino de Lia' }, values: [weight(() => {}), 'Peso do corpo'], primary: { label: 'Registrar série', onPress: log } }));
    const region = within(screen.getByRole('region', { name: 'Treino em andamento' }));
    expect(region.getByRole('heading', { name: 'Puxada na polia' })).toBeTruthy();
    expect(region.getByText('Treino de Lia')).toBeTruthy();
    expect(region.getByText('Peso do corpo')).toBeTruthy();
    fireEvent.click(region.getByRole('button', { name: 'Registrar série' }));
    expect(log).toHaveBeenCalledOnce();
  });

  it('steps once with a touch, and repeats while it is held', () => {
    vi.useFakeTimers();
    const onStep = vi.fn();
    render(panel({ values: [weight(onStep)] }));
    const more = screen.getByRole('button', { name: 'Aumentar carga' });
    fireEvent.click(more);
    expect(onStep.mock.calls).toEqual([[1]]);
    fireEvent.pointerDown(more, { button: 0 });
    vi.advanceTimersByTime(400 + 3 * 120);
    fireEvent.pointerUp(more);
    // The click that ends the hold is not one more step.
    fireEvent.click(more);
    vi.advanceTimersByTime(1000);
    expect(onStep).toHaveBeenCalledTimes(5);
  });

  it('says why nothing can be logged, and still lets the values change', () => {
    const onStep = vi.fn();
    render(panel({ values: [weight(onStep)], warning: 'Sem conexão.', primary: { label: 'Registrar série', onPress: () => {}, disabled: true } }));
    expect(screen.getByRole('status').textContent).toBe('Sem conexão.');
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Registrar série' }).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Aumentar carga' }));
    expect(onStep).toHaveBeenCalledWith(1);
  });

  it('is one line with the keyboard open, and a strip outside the mode', () => {
    const [log, expand, back] = [vi.fn(), vi.fn(), vi.fn()];
    render(
      <>
        <WorkoutCoachCollapsed label="Treino em andamento" exercise="Puxada na polia" status="Série 2 de 4" action={{ label: 'Registrar', onPress: log }} expandLabel="Abrir painel" onExpand={expand} />
        <WorkoutCoachStrip title="Treino em andamento" workout="Puxar 1" action={{ label: 'Voltar ao treino', onPress: back }} />
      </>,
    );
    for (const name of ['Registrar', 'Abrir painel', 'Voltar ao treino']) fireEvent.click(screen.getByRole('button', { name }));
    expect([log, expand, back].map(({ mock }) => mock.calls.length)).toEqual([1, 1, 1]);
  });
});
