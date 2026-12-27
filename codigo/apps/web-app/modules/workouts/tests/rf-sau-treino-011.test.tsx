// @vitest-environment jsdom
// RF-SAU-TREINO-011 — Séries com alvos diferentes.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-TREINO-011', () => {
  it('[RF-SAU-TREINO-011] C01 Séries diferentes', async () => {
    await renderWorkouts('/workouts?workout=w-pull-1');
    const list = within(await screen.findByRole('list', { name: 'Exercícios do dia' }));
    expect(list.getByText('Remada curvada com barra').closest('li')!.textContent).toContain('4 × 13, 9, 11, 11 · 40 kg');
  });

  it('[RF-SAU-TREINO-011] C02 Séries iguais', async () => {
    await renderWorkouts('/workouts?workout=w-legs-1');
    const list = within(await screen.findByRole('list', { name: 'Exercícios do dia' }));
    expect(list.getByText('Cadeira extensora').closest('li')!.textContent).toContain('3 × 12 · 45 kg');
  });

  it('[RF-SAU-TREINO-011] C03 uma leitura atrasada não desfaz o ajuste na alteração seguinte', async () => {
    // E2E journey 05 against dev (2026-12-14): the read after the command still had the old sets, the screen went back
    // to them, and the next change (a superset) was saved without the load just set.
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    await button('Ações de Agachamento livre');
    const before = structuredClone(fake.state.library.workouts.get('w-legs-1')!);
    const read = fake.library.getWorkout.bind(fake.library);
    let stale = 0;
    fake.library.getWorkout = async (id, options) => (id === 'w-legs-1' && stale-- > 0 ? before : read(id, options));
    fireEvent.click(await button('Ações de Agachamento livre'));
    fireEvent.click(await button(/Editar séries e descanso/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Agachamento livre · séries' }));
    fireEvent.change(sheet.getByRole('textbox', { name: 'Carga da série 1' }), { target: { value: '70' } });
    stale = 1;
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    await waitFor(() => expect(fake.state.library.workouts.get('w-legs-1')!.exercises[0]!.sets[0]!.loadKg).toBe(70));
    await waitFor(() => expect(stale).toBeLessThanOrEqual(0));
    fireEvent.click(await button('Ações de Agachamento livre'));
    fireEvent.click(await button('Mover para baixo'));
    await waitFor(() => expect(fake.state.library.workouts.get('w-legs-1')!.exercises[1]!.exerciseId).toBe('back-squat'));
    expect(fake.state.library.workouts.get('w-legs-1')!.exercises[1]!.sets[0]!.loadKg).toBe(70);
  });

  it('[RF-SAU-TREINO-011] C03 desfazer uma alteração com a leitura atrasada não traz a alteração de volta na seguinte', async () => {
    // E2E journey 05 against dev (2026-12-14, after PR 173): superset made and undone while the read was still at the
    // workout from before both. What the undo saved looks the same as that old read, the screen took the old read as
    // the confirmation, and the next read (the superset, on its way) came back to the screen: the swap that followed
    // was saved with the superset.
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    await button('Ações de Agachamento livre');
    const saved = () => fake.state.library.workouts.get('w-legs-1')!;
    const before = structuredClone(saved());
    const read = fake.library.getWorkout.bind(fake.library);
    let behind: ReturnType<typeof saved> | null = before;
    let lateReads = 0;
    // The service stamps the workout at every change (`updatedAt`); the in-memory one has a fixed clock.
    const update = fake.library.updateWorkout.bind(fake.library);
    let changes = 0;
    fake.library.updateWorkout = async (...args) => {
      const result = await update(...args);
      changes += 1;
      fake.state.library.workouts.set('w-legs-1', { ...saved(), updatedAt: new Date(Date.parse(before.updatedAt) + changes * 1000).toISOString() });
      return result;
    };
    const groups = (w: ReturnType<typeof saved>) => w.exercises.map((e) => e.supersetGroup ?? null);
    fake.library.getWorkout = async (id, options) => {
      if (id !== 'w-legs-1' || !behind) return read(id, options);
      if (behind !== before) lateReads += 1;
      return behind;
    };
    fireEvent.click(await button('Ações de Agachamento livre'));
    fireEvent.click(await button(/Fazer superset com/));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: new RegExp(`^${before.exercises[1]!.exerciseName}`) }));
    await waitFor(() => expect(saved().exercises[0]!.supersetGroup ?? null).not.toBeNull());
    const withSuperset = structuredClone(saved());
    fireEvent.click((await screen.findAllByRole('button', { name: 'Desfazer superset' }))[0]!);
    await waitFor(() => expect(groups(saved())).toEqual(groups(before)));
    // The read catches up one change at a time: now it brings the superset.
    behind = withSuperset;
    await waitFor(() => expect(lateReads).toBeGreaterThan(0), { timeout: 4000 });
    expect(screen.getAllByRole('list', { name: 'Superset' })).toHaveLength(1);
    fireEvent.click(await button(`Ações de ${before.exercises[2]!.exerciseName}`));
    fireEvent.click(await button('Mover para baixo'));
    await waitFor(() => expect(saved().exercises[3]!.exerciseId).toBe(before.exercises[2]!.exerciseId));
    expect(saved().exercises[0]!.supersetGroup ?? null).toBeNull();
    expect(saved().exercises[1]!.supersetGroup ?? null).toBeNull();
  });

  it('[RF-SAU-TREINO-011] C03 duas alterações seguidas vão ao serviço uma de cada vez, e a que falha não fica na tela', async () => {
    // E2E journey 05 against dev (2026-12-14): two changes in a row reached the service together, one failed with 500
    // and the screen kept showing it as if it had been saved.
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    await button('Ações de Agachamento livre');
    const first = fake.state.library.workouts.get('w-legs-1')!.exercises[0]!.exerciseName;
    const second = fake.state.library.workouts.get('w-legs-1')!.exercises[1]!.exerciseName;
    const update = fake.library.updateWorkout.bind(fake.library);
    let running = 0;
    let together = 0;
    let fail = false;
    fake.library.updateWorkout = async (...args) => {
      running += 1;
      together = Math.max(together, running);
      await new Promise((resolve) => setTimeout(resolve, 30));
      running -= 1;
      if (fail) throw new Error('refused');
      return update(...args);
    };
    const names = () => within(screen.getByRole('list', { name: 'Exercícios do dia' })).getAllByRole('listitem').map((li) => li.querySelector('p')?.textContent);
    fireEvent.click(await button(`Ações de ${first}`));
    fireEvent.click(await button('Mover para baixo'));
    fireEvent.click(await button(`Ações de ${first}`));
    fireEvent.click(await button('Mover para cima'));
    await waitFor(() => expect(running).toBe(0));
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(together).toBe(1);
    expect(fake.state.library.workouts.get('w-legs-1')!.exercises[0]!.exerciseName).toBe(first);
    // A refused change goes back to what is saved.
    fail = true;
    fireEvent.click(await button(`Ações de ${first}`));
    fireEvent.click(await button('Mover para baixo'));
    await waitFor(() => expect(names()[0]).toBe(second));
    await waitFor(() => expect(names()[0]).toBe(first));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-011] C03 uma alteração que falha e entra com a seguinte não avisa (DIV-2180)', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    const [first, second] = fake.state.library.workouts.get('w-legs-1')!.exercises.map((e) => e.exerciseName);
    const update = fake.library.updateWorkout.bind(fake.library);
    let calls = 0;
    // The first change only fails once the second is made, however slow the machine.
    let answer = () => undefined as void;
    const answered = new Promise<void>((resolve) => (answer = resolve));
    fake.library.updateWorkout = async (...args) => {
      calls += 1;
      if (calls > 1) return update(...args);
      await answered;
      throw new Error('no answer');
    };
    fireEvent.click(await button(`Ações de ${first}`));
    fireEvent.click(await button('Mover para baixo'));
    fireEvent.click(await button(`Ações de ${first}`));
    fireEvent.click(await button('Mover para baixo'));
    answer();
    await waitFor(() => expect(fake.state.library.workouts.get('w-legs-1')!.exercises[2]!.exerciseName).toBe(first));
    expect(fake.state.library.workouts.get('w-legs-1')!.exercises[0]!.exerciseName).toBe(second);
    expect(calls).toBe(2);
    expect(screen.queryByText('Não foi possível salvar. Tente de novo.')).toBeNull();
  });

  it('[RF-SAU-TREINO-011] tirar um exercício: quando falha, avisa, e não diz que ele saiu (DIV-2180)', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1', { protoStates: false, edit: (f) => void Object.assign(f.library, { updateWorkout: () => Promise.reject(new Error('no answer')) }) });
    const { exerciseName } = fake.state.library.workouts.get('w-legs-1')!.exercises[0]!;
    fireEvent.click(await button(`Ações de ${exerciseName}`));
    fireEvent.click(await button(/^(Remover|Tirar|Excluir)/));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(screen.queryByText(new RegExp(`${exerciseName} saiu`))).toBeNull();
    expect(await button(`Ações de ${exerciseName}`)).toBeTruthy();
  });

  it('[RF-SAU-TREINO-011] C03 Ajuste em lote', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    fireEvent.click(await button('Ações de Agachamento livre'));
    fireEvent.click(await button(/Editar séries e descanso/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Agachamento livre · séries' }));
    fireEvent.change(sheet.getByRole('textbox', { name: 'Carga da série 1' }), { target: { value: '70' } });
    fireEvent.click(sheet.getByRole('checkbox', { name: /Aplicar às séries seguintes/ }));
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    await waitFor(() => expect(fake.state.library.workouts.get('w-legs-1')!.exercises[0]!.sets.map((s) => s.loadKg)).toEqual([70, 70, 70, 70]));
  });

  it('[RF-SAU-TREINO-011] C01 Séries diferentes: a carga aceita vírgula e duas casas decimais', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    fireEvent.click(await button('Ações de Agachamento livre'));
    fireEvent.click(await button(/Editar séries e descanso/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Agachamento livre · séries' }));
    const load = sheet.getByRole('textbox', { name: 'Carga da série 1' }) as HTMLInputElement;
    // Key by key: each value the field shows is what the next key adds to.
    load.focus();
    fireEvent.change(load, { target: { value: '' } });
    for (const char of '23,75') fireEvent.change(load, { target: { value: load.value + char } });
    expect(load.value).toBe('23,75');
    fireEvent.blur(load);
    expect(load.value).toBe('23,75');
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    await waitFor(() => expect(fake.state.library.workouts.get('w-legs-1')!.exercises[0]!.sets[0]!.loadKg).toBe(23.75));
    expect(await screen.findByText(/· 23,75 a \d+ kg/)).toBeTruthy();
  });
});
