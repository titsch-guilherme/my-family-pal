// @vitest-environment jsdom
// RF-SAU-EXERCICIO-003 — Criar exercício da família.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);
const name = () => screen.findByRole('textbox', { name: 'Nome' });

describe('RF-SAU-EXERCICIO-003', () => {
  it('[RF-SAU-EXERCICIO-003] C01 Criar', async () => {
    const fake = await renderWorkouts('/workouts/exercises/new?add=w-legs-1&day=3&exercise=Subida%20no%20caixote%20com%20mochila', { variant: 'criar' });
    expect(((await name()) as HTMLInputElement).value).toBe('Subida no caixote com mochila');
    fireEvent.click(screen.getByRole('button', { name: 'Quadríceps' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Como registrar' }), { target: { value: 'weight_reps' } });
    fireEvent.click(await button('Salvar e adicionar'));
    await waitFor(() => {
      const created = fake.state.library.family.find((e) => e.name === 'Subida no caixote com mochila');
      expect(created?.origin).toBe('family');
      expect(created?.primaryMuscles).toEqual(['quadriceps']);
      expect(fake.state.library.workouts.get('w-legs-1')!.exercises.at(-1)?.exerciseId).toBe(created?.exerciseId);
    });
  });

  it('[RF-SAU-EXERCICIO-003] C01 se só a entrada no treino falha, tentar de novo não cria outro exercício (DIV-2084)', async () => {
    const fake = await renderWorkouts('/workouts/exercises/new?add=w-legs-1&day=3&exercise=Subida%20no%20caixote%20com%20mochila', { variant: 'criar' });
    const update = fake.library.updateWorkout.bind(fake.library);
    let fails = 1;
    fake.library.updateWorkout = async (...a) => {
      if (fails-- > 0) throw new Error('unavailable');
      return update(...a);
    };
    await name();
    fireEvent.click(screen.getByRole('button', { name: 'Quadríceps' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Como registrar' }), { target: { value: 'weight_reps' } });
    fireEvent.click(await button('Salvar e adicionar'));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    fireEvent.click(await button('Salvar e adicionar'));
    await waitFor(() => {
      const created = fake.state.library.family.filter((e) => e.name === 'Subida no caixote com mochila');
      expect(created).toHaveLength(1);
      expect(fake.state.library.workouts.get('w-legs-1')!.exercises.at(-1)?.exerciseId).toBe(created[0]!.exerciseId);
    });
  });

  it('[RF-SAU-EXERCICIO-003] C01 o exercício criado abre mesmo com a leitura atrasada', async () => {
    // E2E journey 05 against dev (2026-12-14): the detail of the exercise just created said "Não foi possível carregar",
    // because the read model did not have it yet.
    const fake = await renderWorkouts('/workouts/exercises/new', { variant: 'criar' });
    const read = fake.library.getExercise.bind(fake.library);
    let misses = 2;
    fake.library.getExercise = async (id, options) => {
      if (fake.state.library.family.some((e) => e.exerciseId === id) && misses-- > 0) throw Object.assign(new Error('exercise-not-found'), { status: 404 });
      return read(id, options);
    };
    fireEvent.change(await name(), { target: { value: 'Remada no banco' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Como registrar' }), { target: { value: 'weight_reps' } });
    fireEvent.click(await button('Salvar'));
    expect(await screen.findByRole('heading', { name: 'Remada no banco' }, { timeout: 4000 })).toBeTruthy();
    expect(screen.queryByText('Não foi possível carregar')).toBeNull();
    expect(misses).toBeLessThanOrEqual(0);
  });

  it('[RF-SAU-EXERCICIO-003] C02 Campos mínimos', async () => {
    const fake = await renderWorkouts('/workouts/exercises/new', { variant: 'criar' });
    fireEvent.change(await name(), { target: { value: '' } });
    fireEvent.click(await button('Salvar'));
    expect(await screen.findByText('Digite um nome de 1 a 80 caracteres.')).toBeTruthy();
    expect(screen.getByText('Escolha como registrar.')).toBeTruthy();
    expect(fake.state.library.family.some((e) => e.name === '')).toBe(false);
  });

  it('[RF-SAU-EXERCICIO-003] C03 Sem grupo muscular', async () => {
    const fake = await renderWorkouts('/workouts/exercises/new', { variant: 'criar' });
    fireEvent.change(await name(), { target: { value: 'Prancha com toque no ombro' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Como registrar' }), { target: { value: 'reps' } });
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(fake.state.library.family.find((e) => e.name === 'Prancha com toque no ombro')?.primaryMuscles).toEqual([]));
    void within;
  });

  it('[RF-SAU-EXERCICIO-003] C04 Atalho na busca (pedido de 2026-12-15, EXR-02)', async () => {
    await renderWorkouts('/workouts/exercises?add=w-legs-1&day=3');
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar exercício' }), { target: { value: 'agachamento' } });
    // Next to "Filtros", with the hint, while the search still has results.
    expect(await screen.findByText('Agachamento livre')).toBeTruthy();
    expect(screen.getByText('Não achou? Crie um exercício da família.')).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Criar exercício da família' }));
    expect(((await name()) as HTMLInputElement).value).toBe('agachamento');
    expect(await button('Salvar e adicionar')).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-003] C04 num treino em criação, o atalho não troca o nome do treino com o do exercício', async () => {
    // Without a search, the name of the workout being created is not the name of the exercise.
    await renderWorkouts('/workouts/exercises?add=new&name=Treino%20A');
    fireEvent.click(await screen.findByRole('link', { name: 'Criar exercício da família' }));
    expect(((await name()) as HTMLInputElement).value).toBe('');
    cleanup();

    // With a search, the exercise takes its text and the workout keeps its own name.
    await renderWorkouts('/workouts/exercises?add=new&name=Treino%20A');
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar exercício' }), { target: { value: 'agachamento' } });
    await waitFor(() => expect(screen.getByRole('link', { name: 'Criar exercício da família' }).getAttribute('href')).toContain('agachamento'));
    fireEvent.click(screen.getByRole('link', { name: 'Criar exercício da família' }));
    expect(((await name()) as HTMLInputElement).value).toBe('agachamento');
    fireEvent.change(screen.getByRole('combobox', { name: 'Como registrar' }), { target: { value: 'weight_reps' } });
    fireEvent.click(await button('Salvar e adicionar'));
    expect(((await screen.findByRole('textbox', { name: 'Nome do treino' })) as HTMLInputElement).value).toBe('Treino A');
  });

  it('[RF-SAU-EXERCICIO-003] C05 Exercício por tempo (proposta, 2026-12-24)', async () => {
    const fake = await renderWorkouts('/workouts/exercises/new?add=w-legs-1&day=3', { variant: 'criar' });
    fireEvent.change(await name(), { target: { value: 'Cadeirinha na parede' } });
    const how = screen.getByRole('combobox', { name: 'Como registrar' });
    expect(within(how).getAllByRole('option').map((o) => o.textContent).filter(Boolean)).toEqual(['Carga e repetições', 'Só repetições', 'Tempo com contagem regressiva', 'Tempo com cronômetro', 'Distância e tempo (cronômetro)']);
    fireEvent.change(how, { target: { value: 'stopwatch' } });
    expect(screen.getByText('O tempo é o resultado: conta para cima até você parar, como a corrida.')).toBeTruthy();
    fireEvent.change(how, { target: { value: 'countdown' } });
    expect(screen.getByText('O tempo é a meta: conta para baixo e avisa no fim, como a prancha.')).toBeTruthy();
    fireEvent.click(await button('Salvar e adicionar'));
    await waitFor(() => {
      const created = fake.state.library.family.find((e) => e.name === 'Cadeirinha na parede');
      expect(created).toMatchObject({ logType: 'duration', timerMode: 'countdown' });
      // In the workout, its sets count down from the target (RF-SAU-EXECUCAO-016).
      expect(fake.state.library.workouts.get('w-legs-1')!.exercises.at(-1)).toMatchObject({ exerciseId: created!.exerciseId, timerMode: 'countdown', sets: [{ durationSeconds: 60 }, { durationSeconds: 60 }, { durationSeconds: 60 }] });
    });
    // Editing opens with the way it is counted now.
    const id = fake.state.library.family.find((e) => e.name === 'Cadeirinha na parede')!.exerciseId;
    cleanup();
    await renderWorkouts(`/workouts/exercises/new?edit=${id}`, { fake });
    await waitFor(() => expect(screen.getByRole<HTMLSelectElement>('combobox', { name: 'Como registrar' }).value).toBe('countdown'));
  });
});
