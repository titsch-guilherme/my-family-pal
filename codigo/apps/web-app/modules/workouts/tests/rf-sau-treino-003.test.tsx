// @vitest-environment jsdom
// RF-SAU-TREINO-003 — Criar treino.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MARINA, THEO } from '../src/adapters/outbound/fake-household.ts';
import { copyTargets } from '../src/domain/members.ts';
import { firstRestDay, nextLetter } from '../src/domain/new-workout.ts';
import type { Plan } from '../src/domain/workouts.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);
const newWorkouts = (fake: Awaited<ReturnType<typeof renderWorkouts>>, name: string) => [...fake.state.library.workouts.values()].filter((w) => w.name === name);

describe('RF-SAU-TREINO-003', () => {
  it('[RF-SAU-TREINO-003] C01 Treino válido', async () => {
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20A');
    expect(await screen.findByText('Supino reto com barra')).toBeTruthy();
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(newWorkouts(fake, 'Treino A')).toHaveLength(1));
    const w = newWorkouts(fake, 'Treino A')[0]!;
    expect(w.memberId).toBe('m-guilherme');
    expect(w.exercises[0]).toMatchObject({ exerciseId: 'barbell-bench-press', restSeconds: 90 });
  });

  it('[RF-SAU-TREINO-003] C01 o treino salvo aparece na lista mesmo com a leitura atrasada', async () => {
    // E2E journey 05 against dev (2026-12-14): the list still said "Nenhum treino ainda" after the workout was saved.
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20Z');
    await screen.findByText('Supino reto com barra');
    const list = fake.library.listWorkouts.bind(fake.library);
    let stale = 1;
    // The first read after the command still lacks the new workout, like a projection that has not caught up.
    fake.library.listWorkouts = async (memberId, options) => {
      const all = await list(memberId, options);
      return newWorkouts(fake, 'Treino Z').length > 0 && stale-- > 0 ? all.filter((w) => w.name !== 'Treino Z') : all;
    };
    fireEvent.click(await button('Salvar'));
    expect((await screen.findAllByText('Treino Z', undefined, { timeout: 4000 })).length).toBeGreaterThan(0);
    expect(stale).toBeLessThanOrEqual(0);
  });

  for (const [what, path, command] of [
    ['novo', '/workouts/new?ex=barbell-bench-press&name=Treino%20A', 'createWorkout'],
    ['editado', '/workouts/w-legs-1/edit', 'updateWorkout'],
  ] as const) {
    it(`[RF-SAU-TREINO-003] C01 quem sai com o treino ${what} ainda sendo salvo fica onde está`, async () => {
      let arrive = () => {};
      let answered = false;
      await renderWorkouts(path, {
        edit: (f) => {
          const library = f.library as unknown as Record<typeof command, (...args: unknown[]) => Promise<unknown>>;
          const send = library[command].bind(f.library);
          library[command] = async (...args) => {
            await new Promise<void>((resolve) => (arrive = resolve));
            const result = await send(...args);
            answered = true;
            return result;
          };
        },
      });
      await screen.findAllByRole('listitem');
      const library = await screen.findByRole('link', { name: 'Biblioteca de exercícios' });
      fireEvent.click(await button('Salvar'));
      fireEvent.click(library);
      const search = await screen.findByRole('searchbox', { name: 'Buscar exercício' });
      arrive();
      await waitFor(() => expect(answered).toBe(true));
      await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
      expect(search.isConnected).toBe(true);
      expect(screen.queryByRole('heading', { level: 1, name: 'Treinos' })).toBeNull();
    });
  }

  for (const [when, late] of [
    ['com a primeira gravação ainda a caminho', true],
    ['com a primeira gravação já respondida', false],
  ] as const) {
    it(`[RF-SAU-TREINO-003] C01 sair para a Biblioteca, voltar e salvar de novo muda o mesmo treino, ${when}`, async () => {
      let arrive = () => {};
      let created = 0;
      const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20A', {
        edit: (f) => {
          const create = f.library.createWorkout.bind(f.library);
          f.library.createWorkout = async (...args) => {
            created += 1;
            await new Promise<void>((resolve) => (arrive = resolve));
            return create(...args);
          };
        },
      });
      const library = await screen.findByRole('link', { name: 'Biblioteca de exercícios' });
      fireEvent.click(await button('Salvar'));
      await waitFor(() => expect(created).toBe(1));
      fireEvent.click(library);
      await screen.findByRole('searchbox', { name: 'Buscar exercício' });
      if (!late) {
        arrive();
        await waitFor(() => expect(newWorkouts(fake, 'Treino A')).toHaveLength(1));
      }
      fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
      fireEvent.change(await screen.findByLabelText('Nome do treino'), { target: { value: 'Treino B' } });
      fireEvent.click(await button('Salvar'));
      if (late) arrive();
      await waitFor(() => expect(newWorkouts(fake, 'Treino B')).toHaveLength(1));
      expect(newWorkouts(fake, 'Treino A')).toHaveLength(0);
      expect(created).toBe(1);
      expect(await screen.findByRole('heading', { level: 1, name: 'Treinos' })).toBeTruthy();
    });
  }

  it('[RF-SAU-TREINO-003] C01 série sem repetições nem duração é recusada, como no serviço', async () => {
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20A');
    await screen.findByText('Supino reto com barra');
    const bench = { exerciseId: 'barbell-bench-press', sets: [{}, {}, {}], restSeconds: 90, supersetGroup: null };
    await expect(fake.library.createWorkout('m-guilherme', { name: 'Sem alvo', exercises: [bench] as never })).rejects.toThrow('set-target-required');
  });

  it('[RF-SAU-TREINO-003] C01 as séries já ajustadas ficam ao voltar da biblioteca com mais um exercício', async () => {
    // E2E journey 05 against dev (2026-12-14): adding a second exercise brought the first one back to the default sets.
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20B');
    fireEvent.click(await button('Ações de Supino reto com barra'));
    fireEvent.click(await button(/Editar séries e descanso/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Supino reto com barra · séries' }));
    fireEvent.change(sheet.getByRole('textbox', { name: 'Repetições da série 1' }), { target: { value: '8' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    fireEvent.click(await screen.findByRole('link', { name: 'Adicionar exercício' }));
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar exercício' }), { target: { value: 'prancha' } });
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Escolher Prancha' }));
    fireEvent.click(await button(/^Adicionar 1/));
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(newWorkouts(fake, 'Treino B')).toHaveLength(1));
    const [bench, plank] = newWorkouts(fake, 'Treino B')[0]!.exercises;
    expect(bench!.sets.map((x) => x.reps)).toEqual([8, 12, 12]);
    expect(plank!.sets.map((x) => x.durationSeconds)).toEqual([60, 60, 60]);
  });

  it('[RF-SAU-TREINO-003] C04 as séries ajustadas no treino novo de um membro não aparecem no treino novo de outro', async () => {
    // Review of PR 146: the draft of the new workout was one for the whole module.
    await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Meu');
    fireEvent.click(await button('Ações de Supino reto com barra'));
    fireEvent.click(await button(/Editar séries e descanso/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Supino reto com barra · séries' }));
    fireEvent.change(sheet.getByRole('textbox', { name: 'Repetições da série 1' }), { target: { value: '8' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    expect((await screen.findByText('Supino reto com barra')).closest('li')!.textContent).toContain('3 × 8, 12, 12');
    cleanup();
    await renderWorkouts(`/workouts/new?ex=barbell-bench-press&name=Dele&member=${THEO}`);
    expect((await screen.findByText('Supino reto com barra')).closest('li')!.textContent).toContain('3 × 12');
    expect(screen.getByText('Supino reto com barra').closest('li')!.textContent).not.toContain('8, 12, 12');
  });

  it('[RF-SAU-TREINO-003] C02 Exercício por duração', async () => {
    const fake = await renderWorkouts('/workouts/new?ex=plank&name=Core');
    expect(await screen.findByText('Prancha')).toBeTruthy();
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(newWorkouts(fake, 'Core')).toHaveLength(1));
    // A duration exercise is saved without repetitions; "Prancha, 3 séries, 45 segundos" is accepted.
    for (const s of newWorkouts(fake, 'Core')[0]!.exercises[0]!.sets) expect(s.reps).toBeUndefined();
    const plank = { exerciseId: 'plank', sets: [45, 45, 45].map((durationSeconds) => ({ durationSeconds })), restSeconds: 60, supersetGroup: null };
    const { workoutId } = await fake.library.createWorkout('m-guilherme', { name: 'Prancha 3 × 45 s', exercises: [plank] as never });
    expect(fake.state.library.workouts.get(workoutId)!.exercises[0]!.sets.map((s) => s.durationSeconds)).toEqual([45, 45, 45]);
  });

  it('[RF-SAU-TREINO-003] C03 Treino sem exercícios', async () => {
    const fake = await renderWorkouts('/workouts/new?name=Vazio');
    fireEvent.click(await button('Salvar'));
    expect(await screen.findByText('Escolha ao menos um exercício.')).toBeTruthy();
    expect(newWorkouts(fake, 'Vazio')).toHaveLength(0);
  });

  it('[RF-SAU-TREINO-003] C04 Dependente com conta vinculada', async () => {
    const fake = await renderWorkouts('/workouts', { edit: (f) => { f.state.household.viewerMemberId = THEO; } });
    expect(await screen.findByText('Corpo todo')).toBeTruthy();
    // Theo only sees his own profile: no member chips for the others, and new workouts are his.
    expect(screen.queryByRole('link', { name: /Marina/ })).toBeNull();
    const household = await fake.household.getHousehold();
    expect(copyTargets(household, THEO).map((m) => m.memberId)).toEqual([THEO]);
  });

  const plan = (fake: Awaited<ReturnType<typeof renderWorkouts>>, planId: string) => fake.state.library.plans.find((p) => p.planId === planId)!;
  const newSheet = async () => within(await screen.findByRole('dialog', { name: 'Novo treino' }));
  const nameField = (sheet: Awaited<ReturnType<typeof newSheet>>) => sheet.getByRole('textbox', { name: 'Nome do treino' }) as HTMLInputElement;
  /** From the sheet to the saved workout, with one exercise. */
  const makeIt = async (sheet: Awaited<ReturnType<typeof newSheet>>, name: string) => {
    fireEvent.change(nameField(sheet), { target: { value: name } });
    fireEvent.click(sheet.getByRole('button', { name: 'Escolher exercícios' }));
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar exercício' }), { target: { value: 'prancha' } });
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Escolher Prancha' }));
    fireEvent.click(await button(/^Adicionar 1/));
    fireEvent.click(await button('Salvar'));
  };

  it('[RF-SAU-TREINO-003] C05 Nome antes dos exercícios (pedido de 2026-12-15, TRE-07)', async () => {
    const fake = await renderWorkouts('/workouts', { variant: 'novoTreino', protoStates: false });
    fireEvent.click(await button('Adicionar treino'));
    const sheet = await newSheet();
    const name = nameField(sheet);
    expect(name.value).toBe('Treino D');
    await waitFor(() => expect(document.activeElement).toBe(name));
    expect([name.selectionStart, name.selectionEnd]).toEqual([0, 'Treino D'.length]);
    fireEvent.change(name, { target: { value: ' ' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Escolher exercícios' }));
    expect(sheet.getByText('Digite um nome de 1 a 60 caracteres.')).toBeTruthy();
    fireEvent.change(name, { target: { value: 'Treino D' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Escolher exercícios' }));
    // The library opens with the name on top, and nothing is saved until there is an exercise.
    expect(await screen.findByRole('searchbox', { name: 'Buscar exercício' })).toBeTruthy();
    expect(screen.getByText('Treino D')).toBeTruthy();
    expect(newWorkouts(fake, 'Treino D')).toHaveLength(0);
    expect((await button(/^Adicionar 0/) as HTMLButtonElement).disabled).toBe(true);
  });

  it('[RF-SAU-TREINO-003] C05 a próxima letra livre e o primeiro dia de folga', () => {
    expect(nextLetter(['Treino A', 'B — Pernas', 'c'], 'Treino')).toBe('D');
    expect(nextLetter(['Treino A', 'Treino C'], 'Treino')).toBe('B');
    expect(nextLetter(['Abdômen', 'Braços', 'A pé'], 'Treino')).toBe('A');
    expect(nextLetter([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], 'Treino')).toBeNull();
    const all = { planId: 'p', name: 'Semana', model: 'weekly' as const };
    expect(firstRestDay({ ...all, days: [{ weekday: 'tue', workoutId: 'w' }] }, '2026-12-01')).toBe('wed');
    expect(firstRestDay({ ...all, days: (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((weekday) => ({ weekday, workoutId: 'w' })) }, '2026-12-01')).toBe('tue');
  });

  it('[RF-SAU-TREINO-003] C05 o endereço do treino novo sem nome abre a folha', async () => {
    await renderWorkouts('/workouts/new', { protoStates: false });
    expect(nameField(await newSheet()).value).toBe('Treino A');
  });

  it('[RF-SAU-TREINO-003] C06 Entra no plano por padrão (decidido em 2026-12-15, TRE-06)', async () => {
    const fake = await renderWorkouts('/workouts', { protoStates: false });
    fireEvent.click(await button('Adicionar treino'));
    const sheet = await newSheet();
    expect(sheet.getByText('Entra no fim do plano de treino, como Dia 9.')).toBeTruthy();
    await makeIt(sheet, 'Braços');
    await waitFor(() => expect(newWorkouts(fake, 'Braços')).toHaveLength(1));
    expect(plan(fake, 'p-ppl').cycle).toHaveLength(9);
    expect(plan(fake, 'p-ppl').cycle![8]!.workoutId).toBe(newWorkouts(fake, 'Braços')[0]!.workoutId);
    const days = within(await screen.findByRole('list', { name: 'Dias do plano de treino', hidden: true }));
    await waitFor(() => expect(days.getAllByRole('listitem', { hidden: true })).toHaveLength(9));
  });

  it('[RF-SAU-TREINO-003] C06 com 28 dias no ciclo, o treino novo fica livre', async () => {
    const fake = await renderWorkouts('/workouts', {
      protoStates: false,
      edit: (f) => {
        f.state.library.plans = f.state.library.plans.map((p) => (p.planId === 'p-ppl' ? { ...p, cycle: Array.from({ length: 28 }, () => ({ workoutId: 'w-push-1' })) } : p));
      },
    });
    fireEvent.click(await button('Adicionar treino'));
    const sheet = await newSheet();
    expect(sheet.getByText('O plano de treino já tem 28 dias. Este fica em Treinos livres.')).toBeTruthy();
    expect(sheet.queryByRole('checkbox', { name: /Treino livre/ })).toBeNull();
    await makeIt(sheet, 'Braços');
    await waitFor(() => expect(newWorkouts(fake, 'Braços')).toHaveLength(1));
    expect(plan(fake, 'p-ppl').cycle).toHaveLength(28);
  });

  it('[RF-SAU-TREINO-003] C07 Dia da semana no plano semanal', async () => {
    const fake = await renderWorkouts(`/workouts?member=${MARINA}`, { protoStates: false });
    fireEvent.click(await button('Adicionar treino'));
    const sheet = await newSheet();
    const days = within(sheet.getByRole('radiogroup', { name: 'Dia no plano de treino' }));
    expect(days.getAllByRole('radio').map((x) => x.textContent)).toEqual(['Seg · A', 'Ter', 'Qua · B', 'Qui', 'Sex · C', 'Sáb', 'Dom']);
    expect(days.getByRole('radio', { checked: true }).textContent).toBe('Ter');
    expect(nameField(sheet).value).toBe('Treino D');
    await makeIt(sheet, 'Treino D');
    await waitFor(() => expect(newWorkouts(fake, 'Treino D')).toHaveLength(1));
    const { workoutId, memberId } = newWorkouts(fake, 'Treino D')[0]!;
    expect(memberId).toBe(MARINA);
    expect(plan(fake, 'p-marina').days!.find((d) => d.weekday === 'tue')!.workoutId).toBe(workoutId);
  });

  it('[RF-SAU-TREINO-003] C07 num dia que já tem treino, o novo toma o lugar e o antigo fica livre', async () => {
    const fake = await renderWorkouts(`/workouts?member=${MARINA}`, { protoStates: false });
    fireEvent.click(await button('Adicionar treino'));
    const sheet = await newSheet();
    fireEvent.click(sheet.getByRole('radio', { name: /^Quarta/i }));
    await makeIt(sheet, 'Treino D');
    await waitFor(() => expect(newWorkouts(fake, 'Treino D')).toHaveLength(1));
    expect(plan(fake, 'p-marina').days!.find((d) => d.weekday === 'wed')).toMatchObject({ workoutId: newWorkouts(fake, 'Treino D')[0]!.workoutId, time: '18:00' });
    expect(fake.state.library.workouts.has('w-marina-b')).toBe(true);
  });

  it.each([
    ['C06', 'end', 'o ciclo encheu', <P extends Plan>(p: P): P => ({ ...p, cycle: Array.from({ length: 28 }, () => p.cycle![0]!) })],
    ['C07', 'tue', 'o plano ativo virou por estrutura', <P extends Plan>(p: P): P => p],
  ])('[RF-SAU-TREINO-003] %s lugar recusado pelo serviço (%s: %s): avisa e guarda como treino livre', async (_case, place, _why, change) => {
    // The plan was changed on another device after the place was chosen (review of PR 432, finding 3).
    const fake = await renderWorkouts(`/workouts/new?ex=barbell-bench-press&name=Bra%C3%A7os&place=${place}`, { protoStates: false });
    await screen.findByText('Supino reto com barra');
    fake.state.library.plans = fake.state.library.plans.map((p) => (p.planId === 'p-ppl' ? change(p) : p));
    const before = plan(fake, 'p-ppl').cycle;
    fireEvent.click(await button('Salvar'));
    expect(await screen.findByText('O plano de treino mudou e o lugar escolhido não existe mais. Salve de novo para guardar como treino livre.')).toBeTruthy();
    expect(newWorkouts(fake, 'Braços')).toHaveLength(0);
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(newWorkouts(fake, 'Braços')).toHaveLength(1));
    expect(plan(fake, 'p-ppl').cycle).toEqual(before);
  });

  it('[RF-SAU-TREINO-003] C08 Treino livre', async () => {
    const fake = await renderWorkouts('/workouts', { protoStates: false });
    fireEvent.click(await button('Adicionar treino'));
    const sheet = await newSheet();
    fireEvent.click(sheet.getByRole('checkbox', { name: /Treino livre/ }));
    expect(sheet.queryByText(/Entra no fim do plano de treino/)).toBeNull();
    await makeIt(sheet, 'Braços');
    await waitFor(() => expect(newWorkouts(fake, 'Braços')).toHaveLength(1));
    expect(plan(fake, 'p-ppl').cycle).toHaveLength(8);
    cleanup();
    await renderWorkouts('/workouts/plans', { protoStates: false, fake });
    expect(within(await screen.findByRole('list', { name: 'Treinos livres' })).getByText('Braços')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-003] C09 Sem plano de treino ativo', async () => {
    const fake = await renderWorkouts('/workouts', { variant: 'vazio', protoStates: false });
    fireEvent.click(await button('Novo treino'));
    const sheet = await newSheet();
    expect(sheet.getByText('Você ainda não tem um plano de treino. Ele fica em Treinos livres.')).toBeTruthy();
    expect(sheet.queryByRole('checkbox')).toBeNull();
    await makeIt(sheet, 'Treino A');
    await waitFor(() => expect(newWorkouts(fake, 'Treino A')).toHaveLength(1));
    expect(fake.state.library.plans.some((p) => p.memberId === 'm-guilherme' && p.active)).toBe(false);
  });
});
