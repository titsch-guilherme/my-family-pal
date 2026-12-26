// @vitest-environment jsdom
// RF-APP-NAV-003 (RN-APP-NAV-004): what was typed in "Novo exercício" and in the name of "Novo treino" is still there
// after visiting another destination (DIV-160). The shell goes back to the same address; here the screen is drawn again.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);
const comeBack = async (path: string, options: Parameters<typeof renderWorkouts>[1] = {}) => {
  cleanup();
  return renderWorkouts(path, { ...options, keepDrafts: true });
};
const name = async () => (await screen.findByRole('textbox', { name: 'Nome' })) as HTMLInputElement;
const howToLog = () => screen.getByRole('combobox', { name: 'Como registrar' }) as HTMLSelectElement;
const type = async (value: string) => fireEvent.change(await name(), { target: { value } });

describe('RF-APP-NAV-003 Trocar de destino sem perder o lugar: "Novo exercício"', () => {
  const NEW = '/workouts/exercises/new';
  const start = async (path = NEW) => {
    const fake = await renderWorkouts(path);
    await type('Prancha com toque no ombro');
    fireEvent.click(screen.getByRole('button', { name: 'Quadríceps' }));
    fireEvent.change(howToLog(), { target: { value: 'reps' } });
    return fake;
  };

  it('[RF-APP-NAV-003] RN-APP-NAV-004 o que foi preenchido continua ao voltar, e nada é gravado no navegador', async () => {
    await start();
    expect(JSON.stringify({ ...sessionStorage, ...localStorage })).not.toContain('Prancha');
    await comeBack(NEW);
    await waitFor(async () => expect((await name()).value).toBe('Prancha com toque no ombro'));
    expect(howToLog().value).toBe('reps');
    expect(screen.getByRole('button', { name: 'Quadríceps' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 "Duplicar" volta com o que foi mudado, e só para o mesmo exercício', async () => {
    const from = `${NEW}?from=dumbbell-pullover`;
    await renderWorkouts(from);
    await waitFor(async () => expect((await name()).value).not.toBe(''));
    await type('Pullover no banco inclinado');
    await comeBack(from);
    await waitFor(async () => expect((await name()).value).toBe('Pullover no banco inclinado'));
    await comeBack(NEW);
    expect((await name()).value).toBe('');
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 voltar à biblioteca encerra o rascunho', async () => {
    await start();
    await comeBack('/workouts/exercises');
    await screen.findByRole('searchbox');
    await comeBack(NEW);
    expect((await name()).value).toBe('');
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 depois de salvar, a tela abre vazia', async () => {
    const fake = await start();
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(fake.state.library.family.some((e) => e.name === 'Prancha com toque no ombro')).toBe(true));
    await screen.findByRole('heading', { name: 'Prancha com toque no ombro' });
    await comeBack(NEW);
    expect((await name()).value).toBe('');
  });
});

describe('RF-APP-NAV-003 Trocar de destino sem perder o lugar: nome do "Novo treino"', () => {
  const workoutName = async () => (await screen.findByRole('textbox', { name: 'Nome do treino' })) as HTMLInputElement;
  const rename = async (value: string) => fireEvent.change(await workoutName(), { target: { value } });
  const NEW = '/workouts/new?ex=dumbbell-pullover&name=Puxar%203';

  it('[RF-APP-NAV-003] RN-APP-NAV-004 o nome mudado no editor continua ao voltar', async () => {
    await renderWorkouts(NEW);
    expect((await workoutName()).value).toBe('Puxar 3');
    await rename('Costas em casa');
    await comeBack(NEW);
    expect((await workoutName()).value).toBe('Costas em casa');
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 voltar à raiz de Treinos encerra o rascunho', async () => {
    await renderWorkouts(NEW);
    await rename('Costas em casa');
    await comeBack('/workouts');
    await screen.findByText('Empurrar, puxar e pernas');
    await comeBack(NEW);
    expect((await workoutName()).value).toBe('Puxar 3');
  });
});
