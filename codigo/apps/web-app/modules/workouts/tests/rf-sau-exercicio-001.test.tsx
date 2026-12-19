// @vitest-environment jsdom
// RF-SAU-EXERCICIO-001 — Buscar e filtrar exercícios na biblioteca.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { catalogExercises, searchLibrary } from '../src/domain/exercises.ts';
import { button, renderWorkouts } from './harness.tsx';

const results = async () => within(await screen.findByRole('list', { name: 'Exercícios' }));
const search = async (text: string) => fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar exercício' }), { target: { value: text } });

afterEach(() => {
  cleanup();
  document.documentElement.lang = 'pt-BR';
});

describe('RF-SAU-EXERCICIO-001', () => {
  it('[RF-SAU-EXERCICIO-001] C01 Buscar por nome', async () => {
    await renderWorkouts('/workouts/exercises');
    await search('remada');
    const list = await results();
    await waitFor(() => expect(list.getByText('Remada curvada com barra')).toBeTruthy());
    expect(list.getByText('Remada unilateral com halter')).toBeTruthy();
    expect(list.queryByText('Agachamento livre')).toBeNull();
    // By relevance: the names that start with the word come before the ones that only have it in the middle.
    const names = list.getAllByText(/remada/i).map((x) => x.textContent ?? '');
    expect(names[0]).toMatch(/^Remada/);
  });

  it('[RF-SAU-EXERCICIO-001] C01 o exercício unilateral termina a linha com "por lado" (RN-SAU-EXERCICIO-002)', async () => {
    await renderWorkouts('/workouts/exercises');
    await search('remada');
    const list = await results();
    await waitFor(() => expect(list.getByText('Costas · bíceps · halter único · por lado')).toBeTruthy());
    expect(list.getByText('Costas · bíceps, lombar · barra')).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-001] C06 Buscar com erro de digitação', async () => {
    await renderWorkouts('/workouts/exercises');
    await search('agachameto');
    const list = await results();
    await waitFor(() => expect(list.getAllByRole('listitem').slice(0, 3).some((x) => x.textContent?.includes('Agachamento livre'))).toBe(true));
  });

  it('[RF-SAU-EXERCICIO-001] C02 Filtrar por grupo muscular e equipamento', async () => {
    await renderWorkouts('/workouts/exercises');
    fireEvent.click(within(await screen.findByRole('group', { name: 'Filtrar por grupo muscular' })).getByRole('button', { name: /Costas/ }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Filtrar por equipamento' })).getByRole('button', { name: /Halteres/ }));
    const list = await results();
    await waitFor(() => expect(list.getByText('Pullover com halter')).toBeTruthy());
    expect(list.queryByText('Remada curvada com barra')).toBeNull();
    for (const meta of list.getAllByText(/Costas/)) expect(meta.textContent).toMatch(/halter/);
  });

  it('[RF-SAU-EXERCICIO-001] C02 um filtro escolhido logo depois de outro não desfaz o primeiro', async () => {
    // E2E journey 05 against dev (2026-12-14): the second change was built from the address as it was before the first.
    await renderWorkouts('/workouts/exercises');
    const groups = within(await screen.findByRole('group', { name: 'Filtrar por grupo muscular' }));
    const equipment = within(screen.getByRole('group', { name: 'Filtrar por equipamento' }));
    act(() => {
      groups.getByRole('button', { name: /Costas/ }).click();
      equipment.getByRole('button', { name: /Halteres/ }).click();
    });
    await waitFor(() => expect(equipment.getByRole('button', { name: /Halteres/ }).getAttribute('aria-pressed')).toBe('true'));
    expect(groups.getByRole('button', { name: /Costas/ }).getAttribute('aria-pressed')).toBe('true');
  });

  it('[RF-SAU-EXERCICIO-001] C03 Busca no idioma do app', () => {
    const en = searchLibrary(catalogExercises('en-US'), { text: 'squat' }, 'en-US').map((e) => e.name);
    expect(en).toContain('Barbell back squat');
    const pt = searchLibrary(catalogExercises('pt-BR'), { text: 'agachamento' }, 'pt-BR').map((e) => e.name);
    expect(pt).toContain('Agachamento livre');
    expect(searchLibrary(catalogExercises('pt-BR'), { text: 'squat' }, 'pt-BR').map((e) => e.name)).not.toContain('Barbell back squat');
  });

  it('[RF-SAU-EXERCICIO-001] C03 Busca no idioma do app na tela', async () => {
    document.documentElement.lang = 'en-US';
    await renderWorkouts('/workouts/exercises');
    fireEvent.change(await screen.findByRole('searchbox'), { target: { value: 'row' } });
    const english = catalogExercises('en-US').find((e) => e.exerciseId === 'barbell-bent-over-row')!.name;
    expect(await screen.findByText(english)).toBeTruthy();
    expect(screen.queryByText('Remada curvada com barra')).toBeNull();
    expect(await screen.findByText('Back · biceps · single dumbbell · per side')).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-001] C04 Nada encontrado', async () => {
    await renderWorkouts('/workouts/exercises?state=vazio');
    expect(await screen.findByText('Nenhum exercício com esse nome')).toBeTruthy();
    const create = screen.getByRole('link', { name: 'Criar exercício da família' });
    expect(create.getAttribute('href')).toContain('name=subida+no+caixote+com+mochila');
  });

  it('[RF-SAU-EXERCICIO-001] C05 Escolher vários para o treino', async () => {
    const fake = await renderWorkouts('/workouts/exercises?add=w-legs-1&day=3');
    await search('remada');
    const list = await results();
    fireEvent.click(await waitFor(() => list.getByRole('checkbox', { name: 'Escolher Remada curvada com barra' })));
    fireEvent.click(list.getByRole('checkbox', { name: 'Escolher Remada unilateral com halter' }));
    fireEvent.click(await button('Adicionar 2 ao Dia 3'));
    await waitFor(() => {
      const ids = fake.state.library.workouts.get('w-legs-1')!.exercises.map((e) => e.exerciseId);
      expect(ids.slice(-2).sort()).toEqual(['barbell-bent-over-row', 'one-arm-dumbbell-row']);
    });
  });

  it('[RF-SAU-EXERCICIO-001] C05 as escolhas ficam quando a busca muda, e entram com um alvo que o serviço aceita', async () => {
    // E2E journey 05 against dev (2026-12-14): after another search the button said "Adicionar 0", and the exercises
    // went in with sets without target, which the service refuses (RN-SAU-TREINO-003).
    const fake = await renderWorkouts('/workouts/exercises?add=w-legs-1&day=3');
    await search('remada curvada');
    fireEvent.click(await waitFor(async () => (await results()).getByRole('checkbox', { name: 'Escolher Remada curvada com barra' })));
    await search('prancha');
    fireEvent.click(await waitFor(async () => (await results()).getByRole('checkbox', { name: 'Escolher Prancha' })));
    fireEvent.click(await button('Adicionar 2 ao Dia 3'));
    await waitFor(() => {
      const added = fake.state.library.workouts.get('w-legs-1')!.exercises.slice(-2);
      expect(added.map((e) => e.exerciseId)).toEqual(['barbell-bent-over-row', 'plank']);
      expect(added[0]!.sets).toEqual([{ reps: 12 }, { reps: 12 }, { reps: 12 }]);
      expect(added[1]!.sets).toEqual([{ durationSeconds: 60 }, { durationSeconds: 60 }, { durationSeconds: 60 }]);
    });
  });
});
