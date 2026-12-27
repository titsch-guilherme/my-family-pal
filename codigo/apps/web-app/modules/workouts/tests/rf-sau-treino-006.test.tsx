// @vitest-environment jsdom
// RF-SAU-TREINO-006 — Plano semanal.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { nextInWeek } from '../src/domain/plan.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

const weekly = (f: Awaited<ReturnType<typeof renderWorkouts>>) => {
  const plan = f.state.library.plans.find((p) => p.planId === 'p-ppl')! as { model: string; cycle?: unknown; days?: unknown };
  plan.model = 'weekly';
  plan.days = [
    { weekday: 'mon', workoutId: 'w-push-1', time: '18:00' },
    { weekday: 'wed', workoutId: 'w-pull-1', time: '18:00' },
    { weekday: 'fri', workoutId: 'w-legs-1', time: '18:00' },
  ];
  delete plan.cycle;
};

describe('RF-SAU-TREINO-006', () => {
  it('[RF-SAU-TREINO-006] C01 Montar o plano', async () => {
    const fake = await renderWorkouts('/workouts');
    fireEvent.click(await button('Ações do plano de treino'));
    fireEvent.click(await button(/Por dia da semana/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Por dia da semana' }));
    const pick = (day: string, value: string) => fireEvent.change(sheet.getByRole('combobox', { name: day }), { target: { value } });
    for (const day of ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo']) pick(day, '');
    pick('Segunda-feira', 'w-push-1');
    pick('Quarta-feira', 'w-pull-1');
    pick('Sexta-feira', 'w-legs-1');
    fireEvent.click(sheet.getByRole('button', { name: 'Salvar' }));
    const week = within(await screen.findByRole('list', { name: 'Semana do plano' }));
    const labels = ['Segunda-feira · Empurrar 1', 'Terça-feira · Folga', 'Quarta-feira · Puxar 1', 'Quinta-feira · Folga', 'Sexta-feira · Pernas 1', 'Sábado · Folga', 'Domingo · Folga'];
    await waitFor(() => expect(week.getAllByRole('listitem').map((li) => li.getAttribute('aria-label'))).toEqual(labels));
    expect(week.getAllByRole('listitem').map((li) => li.textContent?.includes('–'))).toEqual([false, true, false, true, false, true, true]);
    expect(fake.state.library.plans.find((p) => p.active && p.memberId === 'm-guilherme')?.model).toBe('weekly');
  });

  it('[RF-SAU-TREINO-006] C02 Próximo treino', async () => {
    // Today is Tuesday 8 Dec 2026 at 19:42; Pull on Wednesday 18:00 is next.
    expect(nextInWeek([{ weekday: 'wed', workoutId: 'B', time: '18:00' }], '2026-12-08', 19 * 60 + 42)).toMatchObject({ day: { workoutId: 'B' }, inDays: 1 });
    await renderWorkouts('/workouts', { edit: weekly });
    expect(await screen.findByText(/Próximo treino · amanhã 18:00/)).toBeTruthy();
    // The tab of that workout names its weekday, as in the prototype.
    expect(screen.getByText('Qua · Puxar 1')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-006] C03 Folga', async () => {
    await renderWorkouts('/workouts', { edit: weekly });
    const week = within(await screen.findByRole('list', { name: 'Semana do plano' }));
    expect(week.getByLabelText('Domingo · Folga')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-006] C04 Sem lembrete', async () => {
    const fake = await renderWorkouts('/workouts', { edit: weekly });
    expect(await screen.findByRole('list', { name: 'Semana do plano' })).toBeTruthy();
    // No notification is scheduled in this phase: the module has no reminder port at all.
    expect(Object.keys(fake)).not.toContain('notifications');
    expect(screen.queryByText(/lembrete/i)).toBeNull();
  });

  it('[RF-SAU-TREINO-006] a second tap on "Por estrutura" while the first is on its way asks for the same cycle, and says no failure (DIV-2180)', async () => {
    const asked: unknown[] = [];
    let answer = () => {};
    const fake = await renderWorkouts('/workouts', {
      edit: (f) => {
        weekly(f);
        const library = f.library as { setWorkoutPlan: typeof f.library.setWorkoutPlan };
        const real = library.setWorkoutPlan;
        library.setWorkoutPlan = async (memberId, plan, planId) => {
          asked.push(plan.cycle);
          if (asked.length === 1) await new Promise<void>((resolve) => (answer = resolve));
          await real(memberId, plan, planId);
        };
      },
    });
    for (let tap = 0; tap < 2; tap++) {
      fireEvent.click(await button('Ações do plano de treino'));
      const choice = await button(/Por estrutura/);
      fireEvent.click(choice);
      // The menu closes with the tap: one more on it does nothing.
      fireEvent.click(choice);
    }
    await waitFor(() => expect(asked).toHaveLength(1));
    answer();
    await waitFor(() => expect(asked).toHaveLength(2));
    expect(asked[1]).toEqual(asked[0]);
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.cycle!.filter((d) => d.workoutId)).toHaveLength(3));
    expect(await screen.findByText(/Por estrutura · Ciclo de 7 dias/)).toBeTruthy();
    expect(screen.queryByText('Não foi possível salvar. Tente de novo.')).toBeNull();
  });
});
