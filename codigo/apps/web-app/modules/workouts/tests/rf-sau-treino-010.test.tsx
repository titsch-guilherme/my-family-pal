// @vitest-environment jsdom
// RF-SAU-TREINO-010 — Plano de treino por estrutura (ciclo com folgas).
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { THEO } from '../src/adapters/outbound/fake-household.ts';
import { recordFakeSession } from '../src/adapters/outbound/fake-library-gateway.ts';
import { cycleCount, nextInCycle } from '../src/domain/plan.ts';
import { button, renderWorkouts } from './harness.tsx';

const days = async () => within(await screen.findByRole('list', { name: 'Dias do plano de treino' }));

afterEach(cleanup);

describe('RF-SAU-TREINO-010', () => {
  it('[RF-SAU-TREINO-010] C01 Plano por estrutura com folgas', async () => {
    await renderWorkouts('/workouts');
    expect(await screen.findByText('Empurrar, puxar e pernas')).toBeTruthy();
    expect(screen.getByText(/Ciclo de 8 dias · 6 treinos, 2 folgas/)).toBeTruthy();
    const list = await days();
    expect(list.getByText('Pernas 1')).toBeTruthy();
    expect(list.getByText('Pernas e glúteos · cerca de 1 h 02 · 7 exercícios')).toBeTruthy();
    expect(list.getAllByText('há 5 dias')[0]).toBeTruthy();
    expect(list.getAllByText('Folga')).toHaveLength(2);
  });

  it('[RF-SAU-TREINO-010] C02 Exemplos de estrutura', () => {
    const cycle = (s: string) => s.split(' ').map((x) => ({ workoutId: x === 'folga' ? null : x }));
    expect(cycleCount(cycle('A B C folga A B C folga')).days).toBe(8);
    expect(cycleCount(cycle('A B C D folga A B C D folga')).days).toBe(10);
    expect(cycleCount(cycle('A B C D E')).days).toBe(5);
  });

  for (const [structure, text] of [
    ['1 2 3 - 1 2 3 -', /Ciclo de 8 dias · 6 treinos, 2 folgas/],
    ['1 2 3 4 - 1 2 3 4 -', /Ciclo de 10 dias · 8 treinos, 2 folgas/],
    ['1 2 3 4 5', /Ciclo de 5 dias · 5 treinos/],
    ['1', /Ciclo de 1 dia · 1 treino, 0 folgas/],
  ] as const) {
    it(`[RF-SAU-TREINO-010] C02 Exemplos de estrutura na tela: ${structure}`, async () => {
      const ids = ['w-push-1', 'w-pull-1', 'w-legs-1', 'w-push-2', 'w-pull-2'];
      await renderWorkouts('/workouts', {
        edit: (f) => {
          const plan = f.state.library.plans.find((p) => p.planId === 'p-ppl')!;
          Object.assign(plan, { cycle: structure.split(' ').map((x) => ({ workoutId: x === '-' ? null : ids[Number(x) - 1]! })) });
        },
      });
      expect(await screen.findByText(text)).toBeTruthy();
      expect((await days()).getAllByRole('listitem')).toHaveLength(structure.split(' ').length);
    });
  }

  it('[RF-SAU-TREINO-010] C03 ciclo de <tamanho> dias', async () => {
    await renderWorkouts('/workouts');
    expect(await screen.findByText(/Ciclo de 8 dias/)).toBeTruthy();
    expect((await days()).getAllByRole('listitem')).toHaveLength(8);
  });

  it('[RF-SAU-TREINO-010] C04 Próximo treino pula a folga', async () => {
    // Last done: Pernas 2 (position 7); position 8 is a rest, so the next is Empurrar 1 (position 1).
    const fake = await renderWorkouts('/workouts', {
      edit: (f) => recordFakeSession(f.state.library, { sessionId: 's-x', memberId: 'm-guilherme', workoutId: 'w-legs-2', workoutName: 'Pernas 2', performedAt: new Date(2026, 11, 8, 7).toISOString(), planPosition: 6, exercises: [] }),
    });
    void fake;
    const list = await days();
    const next = await waitFor(() => list.getByText('Próximo'));
    expect(next.closest('a')?.textContent).toContain('Empurrar 1');
    expect(list.getByText('Folga sugerida; depois, o ciclo recomeça no Dia 1')).toBeTruthy();
    expect(nextInCycle([{ workoutId: 'A' }, { workoutId: 'B' }, { workoutId: 'C' }, { workoutId: null }, { workoutId: 'A' }], 2)).toEqual({ position: 4, restsBefore: 1 });
    expect((await button('Iniciar treino · Dia 1'))).toBeTruthy();
  });

  it('[RF-SAU-TREINO-010] C05 Dias livres', async () => {
    // Empurrar 1 (Dia 1) was yesterday and nothing since: the next stays Dia 2 no matter how many days pass.
    await renderWorkouts('/workouts', { edit: (f) => { f.state.household.now += 3 * 86_400_000; f.state.household.today = '2026-12-11'; } });
    const list = await days();
    expect((await waitFor(() => list.getByText('Próximo'))).closest('a')?.textContent).toContain('Puxar 1');
  });

  it('[RF-SAU-TREINO-010] C06 Volta ao início', () => {
    expect(nextInCycle([{ workoutId: 'A' }, { workoutId: 'B' }, { workoutId: 'C' }], 2)).toEqual({ position: 0, restsBefore: 0 });
  });

  it('[RF-SAU-TREINO-010] C06 Volta ao início na tela', async () => {
    // Pernas 2 is the last workout of the cycle: after it, the first day is next again.
    await renderWorkouts('/workouts', {
      edit: (f) => {
        const plan = f.state.library.plans.find((p) => p.planId === 'p-ppl')!;
        Object.assign(plan, { cycle: plan.cycle!.slice(0, 7) });
        recordFakeSession(f.state.library, { sessionId: 's-x', memberId: 'm-guilherme', workoutId: 'w-legs-2', workoutName: 'Pernas 2', performedAt: new Date(2026, 11, 8, 7).toISOString(), planPosition: 6, exercises: [] });
      },
    });
    const list = await days();
    expect((await waitFor(() => list.getByText('Próximo'))).closest('a')?.textContent).toContain('Empurrar 1');
    expect(await button('Iniciar treino · Dia 1')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-010] C07 Reordenar o ciclo', async () => {
    const fake = await renderWorkouts('/workouts');
    const list = await days();
    await waitFor(() => list.getAllByRole('listitem'));
    const items = list.getAllByRole('listitem');
    fireEvent.dragStart(items[3]!);
    fireEvent.dragOver(items[1]!);
    fireEvent.drop(items[1]!);
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.cycle!.map((c) => c.workoutId)).toEqual(['w-push-1', null, 'w-pull-1', 'w-legs-1', 'w-push-2', 'w-pull-2', 'w-legs-2', null]));
    expect(fake.state.library.sessions.length).toBeGreaterThan(0);
  });

  const cycleOf = (fake: Awaited<ReturnType<typeof renderWorkouts>>) => fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.cycle!.map((c) => c.workoutId);
  const drag = async (from: number, to: number) => {
    const items = (await days()).getAllByRole('listitem');
    fireEvent.dragStart(items[from]!);
    fireEvent.dragOver(items[to]!);
    fireEvent.drop(items[to]!);
  };
  /** The service answers each new order when the test says so. */
  const slowPlan = () => {
    const calls: Array<{ readonly ids: Array<string | null>; readonly answer: (ok: boolean) => void }> = [];
    const edit: NonNullable<Parameters<typeof renderWorkouts>[1]>['edit'] = (f) => {
      const real = f.library.setWorkoutPlan.bind(f.library);
      f.library.setWorkoutPlan = async (memberId, plan, planId) => {
        await new Promise<void>((resolve, reject) => calls.push({ ids: plan.cycle!.map((c) => c.workoutId), answer: (ok) => (ok ? resolve() : reject(new Error('down'))) }));
        return real(memberId, plan, planId);
      };
    };
    return { calls, edit };
  };

  it('[RF-SAU-TREINO-010] C07 Reordenar o ciclo: duas mudanças rápidas saem uma de cada vez, e a segunda parte da primeira (DIV-2083)', async () => {
    const { calls, edit } = slowPlan();
    const fake = await renderWorkouts('/workouts', { edit });
    await waitFor(async () => expect((await days()).getAllByRole('listitem')).toHaveLength(8));
    await drag(3, 1);
    await drag(0, 2);
    const first = ['w-push-1', null, 'w-pull-1', 'w-legs-1', 'w-push-2', 'w-pull-2', 'w-legs-2', null];
    const second = [null, 'w-pull-1', 'w-push-1', 'w-legs-1', 'w-push-2', 'w-pull-2', 'w-legs-2', null];
    await waitFor(() => expect(calls).toHaveLength(1));
    // No day is marked while the service has not said which one is next.
    expect((await days()).queryByText('Próximo')).toBeNull();
    calls[0]!.answer(true);
    await waitFor(() => expect(calls).toHaveLength(2));
    expect(calls.map(({ ids }) => ids)).toEqual([first, second]);
    // The read after the first one does not bring its order back to the screen.
    expect((await days()).getAllByRole('listitem')[0]!.textContent).toContain('Folga');
    calls[1]!.answer(true);
    await waitFor(() => expect(cycleOf(fake)).toEqual(second));
    await waitFor(async () => expect((await days()).getByText('Próximo')).toBeTruthy());
    expect((await days()).getAllByRole('listitem')[0]!.textContent).toContain('Folga');
  });

  it('[RF-SAU-TREINO-010] C07 Reordenar o ciclo: a ordem que não foi salva sai da tela, com aviso', async () => {
    const { calls, edit } = slowPlan();
    const fake = await renderWorkouts('/workouts', { edit });
    await waitFor(async () => expect((await days()).getAllByRole('listitem')).toHaveLength(8));
    const before = cycleOf(fake);
    await drag(3, 0);
    expect((await days()).getAllByRole('listitem')[0]!.textContent).toContain('Folga');
    await waitFor(() => expect(calls).toHaveLength(1));
    calls[0]!.answer(false);
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    await waitFor(async () => expect((await days()).getAllByRole('listitem')[0]!.textContent).toContain('Empurrar 1'));
    expect(cycleOf(fake)).toEqual(before);
  });

  it('[RF-SAU-TREINO-010] C07 Reordenar o ciclo: tirar um dia espera a ordem que está a caminho, e ele não volta à tela', async () => {
    const { calls, edit } = slowPlan();
    const fake = await renderWorkouts('/workouts', { edit, protoStates: false });
    await waitFor(async () => expect((await days()).getAllByRole('listitem')).toHaveLength(8));
    await drag(0, 1);
    await waitFor(() => expect(calls).toHaveLength(1));
    fireEvent.click((await days()).getByRole('link', { name: /Pernas 1/ }));
    fireEvent.click(await button('Ações do treino'));
    fireEvent.click(await button(/^Tirar do plano/));
    fireEvent.click(within(await screen.findByRole('alertdialog', { name: 'Tirar “Pernas 1” do plano?' })).getByRole('button', { name: 'Tirar do plano' }));
    expect(cycleOf(fake)).toHaveLength(8);
    calls[0]!.answer(true);
    await waitFor(() => expect(cycleOf(fake)).toEqual(['w-pull-1', 'w-push-1', null, 'w-push-2', 'w-pull-2', 'w-legs-2', null]));
    await waitFor(async () => expect((await days()).getAllByRole('listitem')).toHaveLength(7));
  });

  it('[RF-SAU-TREINO-010] C07 Reordenar o ciclo: excluir um treino espera a ordem que está a caminho, e o dia dele sai da tela', async () => {
    const { calls, edit } = slowPlan();
    const fake = await renderWorkouts('/workouts', { edit, protoStates: false });
    await waitFor(async () => expect((await days()).getAllByRole('listitem')).toHaveLength(8));
    expect(screen.getByText(/Ciclo de 8 dias.*próximo/i)).toBeTruthy();
    await drag(0, 1);
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(screen.queryByText(/Ciclo de 8 dias.*próximo/i)).toBeNull();
    fireEvent.click((await days()).getByRole('link', { name: /Pernas 1/ }));
    fireEvent.click(await button('Ações do treino'));
    fireEvent.click(await button('Excluir treino'));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir' }));
    expect(fake.state.library.workouts.has('w-legs-1')).toBe(true);
    calls[0]!.answer(true);
    await waitFor(() => expect(cycleOf(fake)).toEqual(['w-pull-1', 'w-push-1', null, 'w-push-2', 'w-pull-2', 'w-legs-2', null]));
    await waitFor(async () => expect((await days()).getAllByRole('listitem')).toHaveLength(7));
  });

  it('[RF-SAU-TREINO-010] C08 Trocar o modelo do plano', async () => {
    const fake = await renderWorkouts('/workouts');
    fireEvent.click(await button('Ações do plano de treino'));
    fireEvent.click(await button('Por dia da semana'));
    const sheet = await screen.findByRole('dialog', { name: 'Por dia da semana' });
    expect(within(sheet).getByLabelText('Segunda-feira')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.active && p.memberId === 'm-guilherme')!.model).toBe('weekly'));
    expect([...fake.state.library.workouts.values()].filter((w) => w.memberId === 'm-guilherme')).toHaveLength(6);
    void THEO;
  });

  const openCreate = async () => {
    fireEvent.click(await button('Criar plano de treino'));
    return within(await screen.findByRole('dialog', { name: 'Criar plano de treino' }));
  };
  const active = (fake: Awaited<ReturnType<typeof renderWorkouts>>) => fake.state.library.plans.find((p) => p.active && p.memberId === 'm-guilherme');
  /** The first workout of a new plan: the sheet, one exercise and "Salvar". */
  const makeFirst = async () => {
    fireEvent.click(within(await screen.findByRole('dialog', { name: 'Novo treino' })).getByRole('button', { name: 'Escolher exercícios' }));
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar exercício' }), { target: { value: 'prancha' } });
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Escolher Prancha' }));
    fireEvent.click(await button(/^Adicionar 1/));
    fireEvent.click(await button('Salvar'));
  };

  it('[RF-SAU-TREINO-010] C09 Criar plano de treino (pedido de 2026-12-15, TRE-08 e TRE-09)', async () => {
    const fake = await renderWorkouts('/workouts', { variant: 'semPlano', protoStates: false });
    const d = await openCreate();
    expect((d.getByRole('radio', { name: 'Por estrutura' })).getAttribute('aria-checked')).toBe('true');
    expect(d.getByText('Treinos e folgas numa sequência que você segue no seu ritmo, sem dia fixo.')).toBeTruthy();
    fireEvent.click(d.getByRole('radio', { name: 'Por dia da semana' }));
    expect(d.getByText('Cada treino num dia fixo da semana, com horário se quiser.')).toBeTruthy();
    expect(d.queryByText(/sem dia fixo/)).toBeNull();
    fireEvent.change(d.getByRole('textbox', { name: 'Nome' }), { target: { value: 'Minha semana' } });
    fireEvent.click(d.getByRole('button', { name: 'Salvar' }));
    // The weekly plan is only saved with a workout on some day, under the name just typed.
    const week = within(await screen.findByRole('dialog', { name: 'Por dia da semana' }));
    fireEvent.click(week.getByRole('button', { name: 'Salvar' }));
    expect(week.getByRole('alert').textContent).toBe('O plano precisa de ao menos um treino');
    expect(active(fake)).toBeUndefined();
    fireEvent.change(week.getByRole('combobox', { name: 'Segunda-feira' }), { target: { value: 'w-bracos' } });
    fireEvent.click(week.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(active(fake)).toMatchObject({ name: 'Minha semana', model: 'weekly' }));
  });

  it('[RF-SAU-TREINO-010] C09 por estrutura, o ciclo começa com os treinos que já existem', async () => {
    const fake = await renderWorkouts('/workouts', { variant: 'semPlano', protoStates: false });
    const d = await openCreate();
    fireEvent.change(d.getByRole('textbox', { name: 'Nome' }), { target: { value: 'Tudo' } });
    fireEvent.click(d.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(active(fake)).toMatchObject({ name: 'Tudo', model: 'cycle' }));
    expect(active(fake)!.cycle!.length).toBe([...fake.state.library.workouts.values()].filter((w) => w.memberId === 'm-guilherme').length);
  });

  it('[RF-SAU-TREINO-010] C09 sem nenhum treino, o plano é criado com o primeiro', async () => {
    const fake = await renderWorkouts('/workouts', { variant: 'vazio', protoStates: false });
    const d = await openCreate();
    fireEvent.change(d.getByRole('textbox', { name: 'Nome' }), { target: { value: 'ABC' } });
    fireEvent.click(d.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('Entra no fim do plano de treino, como Dia 1.')).toBeTruthy();
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(active(fake)).toBeUndefined();
    // The plan fails once after the workout was saved: saving again does not make a second workout.
    const setPlan = fake.library.setWorkoutPlan.bind(fake.library);
    let fails = 1;
    fake.library.setWorkoutPlan = async (...a) => {
      if (fails-- > 0) throw Object.assign(new Error('unavailable'), { status: 503 });
      return setPlan(...a);
    };
    await makeFirst();
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(active(fake)).toMatchObject({ name: 'ABC', model: 'cycle' }));
    const mine = [...fake.state.library.workouts.values()].filter((w) => w.memberId === 'm-guilherme');
    expect(mine).toHaveLength(1);
    expect(active(fake)!.cycle).toEqual([{ workoutId: mine[0]!.workoutId }]);
  });

  it('[RF-SAU-TREINO-010] C09 depois de o plano falhar, o que muda no treino é salvo no mesmo treino', async () => {
    // Review of PR 432: the second save kept the first version, and passing by the library made a second workout.
    const fake = await renderWorkouts('/workouts', { variant: 'vazio', protoStates: false });
    const d = await openCreate();
    fireEvent.change(d.getByRole('textbox', { name: 'Nome' }), { target: { value: 'ABC' } });
    fireEvent.click(d.getByRole('button', { name: 'Salvar' }));
    const setPlan = fake.library.setWorkoutPlan.bind(fake.library);
    let fails = 1;
    fake.library.setWorkoutPlan = async (...a) => {
      if (fails-- > 0) throw Object.assign(new Error('unavailable'), { status: 503 });
      return setPlan(...a);
    };
    await makeFirst();
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    fireEvent.change(screen.getByRole('textbox', { name: 'Nome do treino' }), { target: { value: 'Peito' } });
    fireEvent.click(screen.getByRole('link', { name: 'Adicionar exercício' }));
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar exercício' }), { target: { value: 'supino reto com barra' } });
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Escolher Supino reto com barra' }));
    fireEvent.click(await button(/^Adicionar 1/));
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(active(fake)).toMatchObject({ name: 'ABC', model: 'cycle' }));
    const mine = [...fake.state.library.workouts.values()].filter((w) => w.memberId === 'm-guilherme');
    expect(mine.map((w) => [w.name, w.exercises.length])).toEqual([['Peito', 2]]);
    expect(active(fake)!.cycle).toEqual([{ workoutId: mine[0]!.workoutId }]);
  });

  it('[RF-SAU-TREINO-010] C09 sem nenhum treino, o plano semanal começa no dia escolhido', async () => {
    const fake = await renderWorkouts('/workouts', { variant: 'vazio', protoStates: false });
    const d = await openCreate();
    fireEvent.click(d.getByRole('radio', { name: 'Por dia da semana' }));
    fireEvent.change(d.getByRole('textbox', { name: 'Nome' }), { target: { value: 'Semana' } });
    fireEvent.click(d.getByRole('button', { name: 'Salvar' }));
    await makeFirst();
    await waitFor(() => expect(active(fake)).toMatchObject({ name: 'Semana', model: 'weekly' }));
    expect(active(fake)!.days!.filter((x) => x.workoutId)).toHaveLength(1);
  });

  it.each([
    [27, true],
    [28, false],
  ])('[RF-SAU-TREINO-010] com %i dias no ciclo, "Adicionar folga" e "Usar um treino que já existe" só aparecem quando cabem (DIV-2176)', async (length, fits) => {
    await renderWorkouts('/workouts', {
      protoStates: false,
      edit: (f) => {
        f.state.library.plans = f.state.library.plans.map((p) => (p.planId === 'p-ppl' ? { ...p, cycle: Array.from({ length }, () => ({ workoutId: 'w-push-1' })) } : p));
      },
    });
    const add = await button('Adicionar treino');
    expect(!!screen.queryByRole('button', { name: 'Adicionar folga' })).toBe(fits);
    fireEvent.click(add);
    const sheet = within(await screen.findByRole('dialog', { name: 'Novo treino' }));
    expect(!!sheet.queryByRole('button', { name: 'Usar um treino que já existe' })).toBe(fits);
  });

  it('[RF-SAU-TREINO-010] a folga que completa 28 dias tira "Adicionar folga" da tela (DIV-2176)', async () => {
    const fake = await renderWorkouts('/workouts', {
      protoStates: false,
      edit: (f) => {
        f.state.library.plans = f.state.library.plans.map((p) => (p.planId === 'p-ppl' ? { ...p, cycle: Array.from({ length: 27 }, () => ({ workoutId: 'w-push-1' })) } : p));
      },
    });
    fireEvent.click(await button('Adicionar folga'));
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.cycle).toHaveLength(28));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Adicionar folga' })).toBeNull());
  });
});
