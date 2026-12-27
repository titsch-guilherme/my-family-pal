// @vitest-environment jsdom
// RF-SAU-TREINO-018 — Planos de treino da família: arquivar, escolher e excluir.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME, MARINA, THEO } from '../src/adapters/outbound/fake-household.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);
const plansOf = (f: Awaited<ReturnType<typeof renderWorkouts>>) => f.state.library.plans;
const open = (path = '/workouts/plans') => renderWorkouts(path, { variant: 'planos', protoStates: false });

describe('RF-SAU-TREINO-018', () => {
  it('[RF-SAU-TREINO-018] C01 Tela de planos de treino', async () => {
    await renderWorkouts('/workouts', { variant: 'planos', protoStates: false });
    fireEvent.click(await button('Ações do plano de treino'));
    fireEvent.click(await screen.findByRole('link', { name: /^Planos de treino/ }));
    expect(await screen.findByRole('heading', { name: 'Plano de treino ativo' })).toBeTruthy();
    expect(screen.getByText('Empurrar, puxar e pernas')).toBeTruthy();
    expect(screen.getByText('Por estrutura · Ciclo de 8 dias · 6 treinos, 2 folgas')).toBeTruthy();
    const saved = within(screen.getByRole('list', { name: 'Planos guardados da família' }));
    expect(saved.getByRole('button', { name: /^Força em 5 dias.*Você · Por estrutura · Ciclo de 6 dias · 5 treinos, 1 folga · guardado em/ })).toBeTruthy();
    expect(saved.getByRole('button', { name: /^Corpo todo 3 vezes.*Marina · Por dia da semana · 3 treinos/ })).toBeTruthy();
    const free = within(screen.getByRole('list', { name: 'Treinos livres' }));
    expect(free.getByRole('link', { name: /Mobilidade de quadril.*5 exercícios · cerca de 20 min/ })).toBeTruthy();
  });

  it('[RF-SAU-TREINO-018] C02 Arquivar o plano ativo', async () => {
    const fake = await open();
    fireEvent.click(await button('Arquivar'));
    const d = within(await screen.findByRole('dialog', { name: 'Arquivar “Empurrar, puxar e pernas”?' }));
    expect(d.getByText('Ele fica nos planos guardados da família, e você pode voltar a ele quando quiser. Os 6 treinos continuam em Treinos livres.')).toBeTruthy();
    fireEvent.click(d.getByRole('button', { name: 'Arquivar' }));
    expect(await screen.findByText('Sem plano de treino')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Criar plano de treino' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Escolher plano de treino' })).toBeTruthy();
    expect(plansOf(fake).find((p) => p.planId === 'p-ppl')!.active).toBe(false);
    const free = within(await screen.findByRole('list', { name: 'Treinos livres' }));
    expect(free.getByRole('link', { name: /Empurrar 1/ })).toBeTruthy();
  });

  it('[RF-SAU-TREINO-018] C03 Escolher um plano guardado próprio', async () => {
    const fake = await open();
    fireEvent.click(await button(/^Força em 5 dias/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Força em 5 dias' }));
    expect(sheet.getByText('Ele volta como estava, com o histórico. O plano de treino de agora fica guardado.')).toBeTruthy();
    expect(sheet.getByText('Dia 4 · Folga')).toBeTruthy();
    fireEvent.click(sheet.getByRole('button', { name: 'Usar este plano de treino' }));
    await waitFor(() => expect(plansOf(fake).find((p) => p.planId === 'p-forca')!.active).toBe(true));
    expect(plansOf(fake).find((p) => p.planId === 'p-ppl')!.active).toBe(false);
    expect(plansOf(fake).find((p) => p.planId === 'p-forca')!.cycle!.map((c) => c.workoutId)).toEqual(['w-f-1', 'w-f-2', 'w-f-3', null, 'w-f-4', 'w-f-5']);
  });

  it('[RF-SAU-TREINO-018] C04 Escolher o plano guardado de outra pessoa', async () => {
    const fake = await open();
    const before = JSON.stringify(plansOf(fake).find((p) => p.planId === 'p-corpo-todo'));
    fireEvent.click(await button(/^Corpo todo 3 vezes/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Corpo todo 3 vezes' }));
    expect(sheet.getByText('Você recebe uma cópia independente, sem o histórico de Marina. O plano original não muda, e o seu de agora fica guardado.')).toBeTruthy();
    fireEvent.click(sheet.getByRole('button', { name: 'Usar uma cópia' }));
    await waitFor(() => expect(plansOf(fake).find((p) => p.memberId === GUILHERME && p.active)!.name).toBe('Corpo todo 3 vezes'));
    const copy = plansOf(fake).find((p) => p.memberId === GUILHERME && p.active)!;
    expect(copy.planId).not.toBe('p-corpo-todo');
    expect(copy.createdBy).toBe(MARINA);
    expect(JSON.stringify(plansOf(fake).find((p) => p.planId === 'p-corpo-todo'))).toBe(before);
    expect(plansOf(fake).find((p) => p.planId === 'p-ppl')!.active).toBe(false);
  });

  it('[RF-SAU-TREINO-018] C05 Excluir um plano guardado', async () => {
    const fake = await open();
    fireEvent.click(await button(/^Força em 5 dias/));
    fireEvent.click(await button('Excluir plano de treino'));
    const d = within(await screen.findByRole('alertdialog', { name: 'Excluir “Força em 5 dias”?' }));
    expect(d.getByText('O plano de treino some dos planos guardados. Os 5 treinos e as sessões ficam, em Treinos livres.')).toBeTruthy();
    fireEvent.click(d.getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(plansOf(fake).some((p) => p.planId === 'p-forca')).toBe(false));
    expect(fake.state.library.workouts.has('w-f-1')).toBe(true);
    const saved = within(await screen.findByRole('list', { name: 'Planos guardados da família' }));
    await waitFor(() => expect(saved.queryByRole('button', { name: /^Força em 5 dias/ })).toBeNull());
  });

  const failing = (method: string) => renderWorkouts('/workouts/plans', { variant: 'planos', protoStates: false, edit: (f) => void Object.assign(f.library, { [method]: () => Promise.reject(new Error('no answer')) }) });
  const said = async () => expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();

  it('[RF-SAU-TREINO-018] C02 Arquivar o plano ativo: quando falha, avisa, e o plano continua (DIV-2180)', async () => {
    const fake = await failing('archiveWorkoutPlan');
    fireEvent.click(await button('Arquivar'));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Arquivar' }));
    await said();
    expect(screen.getByRole('heading', { name: 'Plano de treino ativo' })).toBeTruthy();
    expect(plansOf(fake).find((p) => p.planId === 'p-ppl')!.active).toBe(true);
  });

  it('[RF-SAU-TREINO-018] C03 Escolher um plano guardado próprio: quando falha, avisa, e fica na tela dos planos (DIV-2180)', async () => {
    await failing('chooseWorkoutPlan');
    fireEvent.click(await button(/^Força em 5 dias/));
    fireEvent.click(await button('Usar este plano de treino'));
    await said();
    expect(screen.getByRole('button', { name: /^Força em 5 dias/ })).toBeTruthy();
  });

  it('[RF-SAU-TREINO-018] C05 Excluir um plano guardado: quando falha, avisa, e o plano continua (DIV-2180)', async () => {
    await failing('deleteWorkoutPlan');
    fireEvent.click(await button(/^Força em 5 dias/));
    fireEvent.click(await button('Excluir plano de treino'));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir' }));
    await said();
    expect(screen.getByRole('button', { name: /^Força em 5 dias/ })).toBeTruthy();
  });

  it('[RF-SAU-TREINO-018] C06 Dependente', async () => {
    await renderWorkouts(`/workouts/plans?member=${THEO}`, {
      variant: 'planos',
      protoStates: false,
      edit: (f) => {
        f.state.library.plans = f.state.library.plans.map((p) => (p.planId === 'p-theo' ? { ...p, active: false } : p));
      },
    });
    // The guardian sees Theo's saved plan (RN-SAU-TREINO-002).
    const saved = within(await screen.findByRole('list', { name: 'Planos guardados da família' }));
    expect(saved.getByRole('button', { name: /^Corpo todo.*Theo/ })).toBeTruthy();
  });

  it('[RF-SAU-TREINO-018] C01 Tela de planos de treino: os treinos livres feitos por último vêm primeiro, pelo instante', async () => {
    // 22:00 in São Paulo is after 23:00 UTC of the same date.
    const done = (workoutId: string, performedAt: string) => ({ sessionId: `s-${workoutId}`, memberId: GUILHERME, workoutId, workoutName: null, performedAt, planPosition: null, exercises: [] });
    await renderWorkouts('/workouts/plans', {
      variant: 'planos',
      protoStates: false,
      edit: (f) => {
        f.state.library.plans = f.state.library.plans.map((p) => ({ ...p, active: false }));
        f.state.library.sessions = [done('w-push-1', '2026-12-05T23:00:00Z'), done('w-legs-1', '2026-12-05T22:00:00-03:00')];
      },
    });
    const rows = within(await screen.findByRole('list', { name: 'Treinos livres' })).getAllByRole('listitem').map((x) => x.textContent);
    expect(rows[0]).toContain('Pernas 1');
    expect(rows[1]).toContain('Empurrar 1');
  });
});
