// @vitest-environment jsdom
// RF-SAU-EXERCICIO-004 — Editar e excluir exercício da família.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-EXERCICIO-004', () => {
  it('[RF-SAU-EXERCICIO-004] C01 Editar', async () => {
    const fake = await renderWorkouts('/workouts/exercises/fx-remada-invertida');
    fireEvent.click(await screen.findByRole('link', { name: 'Editar exercício' }));
    const field = await screen.findByRole('textbox', { name: 'Nome' });
    await waitFor(() => expect((field as HTMLInputElement).value).toBe('Remada invertida na mesa'));
    fireEvent.change(field, { target: { value: 'Remada invertida na mesa baixa' } });
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(fake.state.library.family.find((e) => e.exerciseId === 'fx-remada-invertida')?.name).toBe('Remada invertida na mesa baixa'));
    // Workouts that use it show the new name.
    expect(fake.state.library.workouts.get('w-theo-b')!.exercises.find((e) => e.exerciseId === 'fx-remada-invertida')?.exerciseName).toBe('Remada invertida na mesa baixa');
  });

  it('[RF-SAU-EXERCICIO-004] C02 Excluir em uso', async () => {
    const fake = await renderWorkouts('/workouts/exercises/new?edit=fx-remada-invertida');
    fireEvent.click(await button('Excluir'));
    const d = within(await screen.findByRole('alertdialog'));
    expect(d.getByText(/^Ele sai de 1 treino\. As sessões já registradas ficam\.$/)).toBeTruthy();
    fireEvent.click(d.getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(fake.state.library.family.some((e) => e.exerciseId === 'fx-remada-invertida')).toBe(false));
    expect(fake.state.library.workouts.get('w-theo-b')!.exercises.some((e) => e.exerciseId === 'fx-remada-invertida')).toBe(false);
  });

  for (const [why, error] of [['o serviço recusa por outro motivo', Object.assign(new Error('conflict'), { status: 409 })], ['não há resposta', new Error('no answer')]] as const) {
    it(`[RF-SAU-EXERCICIO-004] C02 Excluir em uso: quando ${why}, avisa, e o exercício continua (DIV-2180)`, async () => {
      const fake = await renderWorkouts('/workouts/exercises/new?edit=fx-remada-invertida', { edit: (f) => void Object.assign(f.library, { deleteCustomExercise: () => Promise.reject(error) }) });
      fireEvent.click(await button('Excluir'));
      fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir' }));
      expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
      expect(screen.getByRole('textbox', { name: 'Nome' })).toBeTruthy();
      expect(fake.state.library.family.some((e) => e.exerciseId === 'fx-remada-invertida')).toBe(true);
    });
  }

  it('[RF-SAU-EXERCICIO-004] C02 Excluir em uso: o toque durante a contagem abre a confirmação quando ela chega', async () => {
    let arrive = () => {};
    await renderWorkouts('/workouts/exercises/new?edit=fx-remada-invertida', {
      edit: (fake) => {
        const count = fake.library.countWorkoutsUsing.bind(fake.library);
        const held = new Promise<void>((resolve) => (arrive = resolve));
        Object.assign(fake.library, { countWorkoutsUsing: (exerciseId: string) => held.then(() => count(exerciseId)) });
      },
    });
    fireEvent.click(await button('Excluir'));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    arrive();
    expect(within(await screen.findByRole('alertdialog')).getByText(/^Ele sai de 1 treino\./)).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-004] C02 Excluir em uso: sem a contagem, avisa em vez de dizer que não está em nenhum treino, e tocar de novo conta outra vez', async () => {
    let down = true;
    await renderWorkouts('/workouts/exercises/new?edit=fx-remada-invertida', {
      edit: (fake) => {
        const count = fake.library.countWorkoutsUsing.bind(fake.library);
        Object.assign(fake.library, { countWorkoutsUsing: async (exerciseId: string) => (down ? Promise.reject(new Error('unavailable')) : count(exerciseId)) });
      },
    });
    fireEvent.click(await button('Excluir'));
    expect(await screen.findByText('Não foi possível carregar')).toBeTruthy();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    down = false;
    fireEvent.click(await button('Excluir'));
    expect(within(await screen.findByRole('alertdialog')).getByText(/^Ele sai de 1 treino\./)).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-004] C03 Exercício base não é editável', async () => {
    await renderWorkouts('/workouts/exercises/back-squat');
    expect(await screen.findByRole('heading', { name: 'Agachamento livre' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Editar exercício' })).toBeNull();
    const dup = screen.getByRole('link', { name: 'Duplicar como exercício da família' });
    expect(dup.getAttribute('href')).toContain('from=back-squat');
  });

  it('[RF-SAU-EXERCICIO-004] C04 Excluir o único exercício de um treino', async () => {
    const fake = await renderWorkouts('/workouts/exercises/new?edit=fx-remada-invertida', {
      edit: (f) => {
        const workout = f.state.library.workouts.get('w-theo-b')!;
        f.state.library.workouts.set('w-theo-b', { ...workout, exercises: workout.exercises.filter((e) => e.exerciseId === 'fx-remada-invertida') });
      },
    });
    fireEvent.click(await button('Excluir'));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir' }));
    expect(await screen.findByText('“Remada invertida na mesa” é o único exercício de um treino. Edite ou exclua esse treino antes.')).toBeTruthy();
    expect(screen.queryByText('Não foi possível salvar. Tente de novo.')).toBeNull();
    expect(fake.state.library.family.some((e) => e.exerciseId === 'fx-remada-invertida')).toBe(true);
    expect(fake.state.library.workouts.get('w-theo-b')!.exercises).toHaveLength(1);
  });
});
