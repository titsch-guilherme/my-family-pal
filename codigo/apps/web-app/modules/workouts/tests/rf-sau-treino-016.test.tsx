// @vitest-environment jsdom
// RF-SAU-TREINO-016 — Copiar treino ou plano para outro membro.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME, MARINA, THEO } from '../src/adapters/outbound/fake-household.ts';
import { copyTargets } from '../src/domain/members.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);
const ofMember = (f: Awaited<ReturnType<typeof renderWorkouts>>, memberId: string) => [...f.state.library.workouts.values()].filter((w) => w.memberId === memberId);

describe('RF-SAU-TREINO-016', () => {
  it('[RF-SAU-TREINO-016] C01 Copiar para outro adulto', async () => {
    const fake = await renderWorkouts('/workouts');
    fireEvent.click(await button('Ações do plano de treino'));
    fireEvent.click(await button('Copiar para…'));
    const d = within(await screen.findByRole('dialog', { name: /Copiar “Empurrar, puxar e pernas” para…/ }));
    fireEvent.click(d.getByRole('radio', { name: /^Marina/ }));
    fireEvent.click(d.getByRole('button', { name: 'Copiar' }));
    expect(await screen.findByText('Plano de treino copiado para Marina. As mudanças daqui em diante não se propagam.')).toBeTruthy();
    const plan = fake.state.library.plans.find((p) => p.memberId === MARINA && p.active)!;
    expect(plan.createdBy).toBe(GUILHERME);
    // Her own 3 workouts (Semana ABC, kept) plus the 6 copies.
    expect(ofMember(fake, MARINA)).toHaveLength(9);
    expect(fake.state.library.sessions.filter((s) => s.memberId === MARINA && s.workoutId && ofMember(fake, MARINA).some((w) => w.workoutId === s.workoutId && !w.workoutId.startsWith('w-marina-')))).toHaveLength(0);
  });

  it('[RF-SAU-TREINO-016] C02 Copiar para um dependente', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    fireEvent.click(await button('Ações do treino'));
    fireEvent.click(await button('Copiar para…'));
    const d = within(await screen.findByRole('dialog', { name: /Copiar “Pernas 1” para…/ }));
    fireEvent.click(d.getByRole('radio', { name: /^Theo/ }));
    fireEvent.click(d.getByRole('button', { name: 'Copiar' }));
    await waitFor(() => expect(ofMember(fake, THEO).some((w) => w.name === 'Pernas 1')).toBe(true));
    const copy = ofMember(fake, THEO).find((w) => w.name === 'Pernas 1')!;
    expect(copy.exercises.flatMap((e) => e.sets).every((s) => s.loadKg === undefined)).toBe(true);
  });

  it('[RF-SAU-TREINO-016] C02 Copiar para um dependente sem treinos o plano dos adultos, também o de quem copia', async () => {
    const fake = await renderWorkouts(`/workouts?member=${THEO}`, {
      protoStates: false,
      edit: (f) => {
        f.state.library.plans = f.state.library.plans.filter((p) => p.memberId !== THEO).map((p) => ({ ...p, createdBy: GUILHERME }));
        for (const w of ofMember(f, THEO)) f.state.library.workouts.delete(w.workoutId);
      },
    });
    fireEvent.click(await button('Copiar de alguém da família'));
    const sheet = within(await screen.findByRole('dialog', { name: 'Copiar de alguém da família' }));
    const own = await sheet.findByRole('button', { name: /Empurrar, puxar e pernas/ });
    // Both built by Guilherme, the one who copies: his own and the one he made for Marina.
    expect(sheet.getAllByRole('listitem')).toHaveLength(2);
    expect(sheet.getByText(/Marina/)).toBeTruthy();
    fireEvent.click(own);
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.memberId === THEO && p.active)?.name).toBe('Empurrar, puxar e pernas'));
  });

  const refuseCopy = (f: Parameters<NonNullable<NonNullable<Parameters<typeof renderWorkouts>[1]>['edit']>>[0]) => void Object.assign(f.library, { copyWorkout: () => Promise.reject(new Error('no answer')) });

  it.each([
    ['o plano', '/workouts', 'Ações do plano de treino'],
    ['um treino', '/workouts?workout=w-legs-1', 'Ações do treino'],
  ])('[RF-SAU-TREINO-016] C01 Copiar %s para outro adulto: quando falha, avisa (DIV-2180)', async (_what, route, menu) => {
    await renderWorkouts(route, { protoStates: false, edit: refuseCopy });
    fireEvent.click(await button(menu));
    fireEvent.click(await button('Copiar para…'));
    const d = within(await screen.findByRole('dialog', { name: /^Copiar/ }));
    fireEvent.click(d.getByRole('radio', { name: /^Marina/ }));
    fireEvent.click(d.getByRole('button', { name: 'Copiar' }));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(screen.queryByText(/copiado para Marina/)).toBeNull();
  });

  it('[RF-SAU-TREINO-016] C02 Copiar de alguém da família: quando falha, avisa (DIV-2180)', async () => {
    await renderWorkouts(`/workouts?member=${THEO}`, {
      protoStates: false,
      edit: (f) => {
        f.state.library.plans = f.state.library.plans.filter((p) => p.memberId !== THEO);
        for (const w of ofMember(f, THEO)) f.state.library.workouts.delete(w.workoutId);
        refuseCopy(f);
      },
    });
    fireEvent.click(await button('Copiar de alguém da família'));
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Copiar de alguém da família' })).findByRole('button', { name: /Empurrar, puxar e pernas/ }));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(screen.queryByText(/copiado para Theo/)).toBeNull();
  });

  it('[RF-SAU-TREINO-016] C03 Cópia independente', async () => {
    const fake = await renderWorkouts('/workouts');
    const [workoutId] = (await fake.library.copyWorkout('workout', 'w-legs-1', MARINA)).workoutIds;
    const original = fake.state.library.workouts.get('w-legs-1')!;
    await fake.library.updateWorkout('w-legs-1', { name: 'Pernas 1 novo', exercises: original.exercises.slice(1) as never });
    const copy = fake.state.library.workouts.get(workoutId!)!;
    expect(copy.name).toBe('Pernas 1');
    expect(copy.exercises).toHaveLength(7);
  });

  it('[RF-SAU-TREINO-016] C04 Sem permissão', async () => {
    const fake = await renderWorkouts('/workouts');
    fake.state.household.viewerMemberId = THEO;
    const household = await fake.household.getHousehold();
    expect(copyTargets(household, THEO).map((m) => m.memberId)).toEqual([THEO]);
  });

  it('[RF-SAU-TREINO-016] C03 Cópia independente na tela', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    fireEvent.click(await button('Ações do treino'));
    fireEvent.click(await button('Copiar para…'));
    const d = within(await screen.findByRole('dialog', { name: /Copiar “Pernas 1” para…/ }));
    fireEvent.click(d.getByRole('radio', { name: /^Marina/ }));
    fireEvent.click(d.getByRole('button', { name: 'Copiar' }));
    await waitFor(() => expect(ofMember(fake, MARINA).some((w) => w.name === 'Pernas 1')).toBe(true));
    fireEvent.click(await button('Ações de Leg press 45°'));
    fireEvent.click(await button('Remover do dia'));
    await waitFor(() => expect(fake.state.library.workouts.get('w-legs-1')!.exercises).toHaveLength(6));
    expect(ofMember(fake, MARINA).find((w) => w.name === 'Pernas 1')!.exercises).toHaveLength(7);
  });

  it('[RF-SAU-TREINO-016] C04 Sem permissão na tela: um dependente só vê a si', async () => {
    await renderWorkouts('/workouts', { edit: (f) => { f.state.household.viewerMemberId = THEO; } });
    fireEvent.click(await button('Ações do plano de treino'));
    fireEvent.click(await button('Copiar para…'));
    const d = within(await screen.findByRole('dialog', { name: /^Copiar/ }));
    expect(d.queryByRole('radio', { name: /^(Guilherme|Marina)/ })).toBeNull();
  });
});
