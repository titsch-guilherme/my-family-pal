// @vitest-environment jsdom
// RF-SAU-EXECUCAO-005 Navegar, trocar, adicionar e pular exercícios durante a sessão, on the web-app over the fakes.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { click, heading, open, sessionOf, settle, type } from './session-helpers.ts';

afterEach(cleanup);

describe('RF-SAU-EXECUCAO-005 Navegar, trocar, adicionar e pular exercícios durante a sessão', () => {
  it('[RF-SAU-EXECUCAO-005] C01 Ir para outro exercício', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    const before = sessionOf(fake).exercises[3]!.sets;
    await click('Exercício 1 de 7: Barra fixa (feito)');
    expect(await heading('Barra fixa')).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).current).toBe(0));
    expect(sessionOf(fake).exercises[3]!.sets).toEqual(before);
    await click('Exercício 4 de 7: Pullover com halter (1 de 3 séries feitas)');
    expect(await heading('Pullover com halter')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Corrigir série 1' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-005] C02 Trocar na hora', async () => {
    const updateWorkout = vi.fn();
    const fake = await open('/workouts/session?state=serie', { edit: (f) => ((f.library as { updateWorkout: unknown }).updateWorkout = updateWorkout) });
    await heading('Pullover com halter');
    await click('Mais ações do exercício');
    await click(/Trocar só hoje/);
    const sheet = await screen.findByRole('dialog', { name: 'Trocar Pullover com halter' });
    // RN-SAU-TREINO-014: more primary muscles in common, then the same equipment, then the name; without the exercise
    // itself and the ones already in the session.
    expect(within(sheet).getByText('Mesmos músculos · costas e peito')).toBeTruthy();
    // The catalog generated from the free-exercise-db (ADR-0074) brings more exercises with the same muscles and
    // equipment, so the three suggestions are no longer the curated ones; the order rule is checked in exercises.test.
    let first = '';
    await waitFor(() => {
      const titles = within(sheet).getAllByRole('button', { name: /·/ }).map((b) => b.querySelector('.mfp-list-item__title')?.textContent ?? '');
      expect(titles).toHaveLength(3);
      expect(titles).not.toContain('Pullover com halter');
      first = titles[0]!;
    });
    await click(new RegExp(`^${first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    expect(await heading(first)).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).exercises[3]).toMatchObject({ exerciseName: first, swappedFrom: { exerciseName: 'Pullover com halter' } }));
    expect(sessionOf(fake).exercises[3]!.sets).toHaveLength(3);
    expect(updateWorkout).not.toHaveBeenCalled();
  });

  it('[RF-SAU-EXECUCAO-005] C02 Trocar na hora: buscar outro exercício na própria folha', async () => {
    await open('/workouts/session?state=trocarNaHora');
    const sheet = await screen.findByRole('dialog', { name: 'Trocar Pullover com halter' });
    await click('Buscar outro exercício');
    type('Buscar exercício', 'supino');
    // The search keeps the swap order: Supino inclinado (same equipment as the Pullover) before Supino reto.
    await waitFor(() => {
      const titles = within(sheet).getAllByRole('button', { name: /·/ }).map((b) => b.querySelector('.mfp-list-item__title')?.textContent ?? '');
      expect(titles.indexOf('Supino inclinado com halteres')).toBeGreaterThanOrEqual(0);
      expect(titles.indexOf('Supino inclinado com halteres')).toBeLessThan(titles.indexOf('Supino reto com barra'));
    });
    // Other bench presses of the catalog share this line (FB-EXR-04), so it is checked on the Supino reto row.
    const reto = within(sheet).getAllByRole('button', { name: /·/ }).find((b) => b.querySelector('.mfp-list-item__title')?.textContent === 'Supino reto com barra');
    expect(reto?.textContent).toContain('Peito · tríceps, ombros · barra');
  });

  it('[RF-SAU-EXECUCAO-005] C14 Busca sem resultado durante o treino', async () => {
    const fake = await open('/workouts/session?state=trocarNaHora');
    const before = JSON.stringify(sessionOf(fake).exercises);
    const none = () => screen.queryByText('Nenhum exercício com esse nome');
    await screen.findByRole('dialog', { name: 'Trocar Pullover com halter' });
    await click('Buscar outro exercício');
    expect(none()).toBeNull();
    type('Buscar exercício', 'trampolim');
    await waitFor(() => expect(none()).toBeTruthy());
    expect(screen.queryByText(/Criar exercício/)).toBeNull();
    type('Buscar exercício', 'supino');
    await waitFor(() => expect(none()).toBeNull());
    await click('Fechar');
    await click('Mais ações do exercício');
    await click(/Adicionar exercício depois deste/);
    type('Buscar exercício', 'trampolim');
    await waitFor(() => expect(none()).toBeTruthy());
    expect(screen.queryByText(/Criar exercício/)).toBeNull();
    expect(JSON.stringify(sessionOf(fake).exercises)).toBe(before);
  });

  it('[RF-SAU-EXECUCAO-005] C14 uma busca que falhou não diz que o exercício não existe', async () => {
    const fake = await open('/workouts/session?state=trocarNaHora');
    await screen.findByRole('dialog', { name: 'Trocar Pullover com halter' });
    (fake.session as { exerciseChoices: unknown }).exerciseChoices = async () => Promise.reject(new Error('down'));
    await click('Buscar outro exercício');
    type('Buscar exercício', 'trampolim');
    await waitFor(() => expect(screen.queryAllByRole('button', { name: /·/ })).toHaveLength(0));
    expect(screen.queryByText('Nenhum exercício com esse nome')).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-005] C15 Buscar um exercício que já está no treino', async () => {
    const fake = await open('/workouts/session?state=trocarNaHora');
    const before = JSON.stringify(sessionOf(fake).exercises);
    const row = (name: string) => screen.getAllByRole('button').find((b) => b.querySelector('.mfp-list-item__title')?.textContent === name);
    const isThere = async (name: string) => {
      await waitFor(() => expect(row(name)?.textContent).toContain('Já está no treino'));
      expect(row(name)!.getAttribute('aria-disabled')).toBe('true');
      expect(row(name)!.textContent).not.toContain('Costas');
      fireEvent.click(row(name)!);
      expect(screen.getByRole('dialog')).toBeTruthy();
    };
    await screen.findByRole('dialog', { name: 'Trocar Pullover com halter' });
    // Without a name typed, the suggestions still leave it out.
    expect(row('Remada unilateral com halter')).toBeUndefined();
    await click('Buscar outro exercício');
    type('Buscar exercício', 'remada unilateral');
    await isThere('Remada unilateral com halter');
    expect(screen.queryByText('Nenhum exercício com esse nome')).toBeNull();
    // The one being swapped is in the workout too, and the ones that are not go on being offered.
    type('Buscar exercício', 'pullover');
    await isThere('Pullover com halter');
    expect(screen.getAllByRole('button', { name: /·/ }).some((b) => !b.hasAttribute('aria-disabled'))).toBe(true);
    await click('Fechar');
    await click('Mais ações do exercício');
    await click(/Adicionar exercício depois deste/);
    type('Buscar exercício', 'remada unilateral');
    await isThere('Remada unilateral com halter');
    expect(JSON.stringify(sessionOf(fake).exercises)).toBe(before);
  });

  const swapTo = async (name: string) => {
    await click('Mais ações do exercício');
    await click(/Trocar só hoje/);
    await click('Buscar outro exercício');
    type('Buscar exercício', name);
    const title = await waitFor(() => [...document.querySelectorAll('.mfp-list-item__title')].find((x) => x.textContent === name) ?? Promise.reject(new Error(`no ${name}`)));
    fireEvent.click(title);
  };

  it('[RF-SAU-EXECUCAO-005] C09 Trocar com séries já feitas', async () => {
    const fake = await open('/workouts/session?state=descanso', {
      edit: (f) => {
        const gateway = f.session as { exerciseChoices: typeof f.session.exerciseChoices; exerciseHistory: typeof f.session.exerciseHistory };
        const { exerciseChoices, exerciseHistory } = f.session;
        gateway.exerciseChoices = async (...args) => (await exerciseChoices(...args)).map(({ exercise }) => ({ exercise }));
        gateway.exerciseHistory = async (memberId, exerciseId, call) =>
          exerciseId === 'incline-dumbbell-press' ? [{ sessionId: 'old', performedAt: '2026-12-01T10:00:00.000Z', sets: [{ setIndex: 0, reps: 9, loadKg: 22 }] }] as never : exerciseHistory(memberId, exerciseId, call);
      },
    });
    await heading('Pullover com halter');
    const before = sessionOf(fake).exercises[3]!;
    const done = before.sets.filter((x) => x.completedAt);
    expect([done.length, before.sets.length]).toEqual([1, 3]);
    await swapTo('Supino inclinado com halteres');
    expect(await heading('Supino inclinado com halteres')).toBeTruthy();
    // The one swapped stays with the set done; the new one comes right after, with the two left and the values of its last session.
    expect(screen.getByRole('button', { name: 'Exercício 4 de 8: Pullover com halter (feito)' })).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).exercises[4]).toMatchObject({ exerciseName: 'Supino inclinado com halteres', sets: [{ reps: 9, loadKg: 22 }, { reps: 9, loadKg: 22 }], swappedFrom: { exerciseName: 'Pullover com halter' } }));
    expect(sessionOf(fake).exercises[3]).toMatchObject({ exerciseName: 'Pullover com halter', sets: done, replaced: true });
    // Back to the first one: its sets are together again.
    await click(/^Exercício 5 de 8: Supino inclinado com halteres/);
    await heading('Supino inclinado com halteres');
    await swapTo('Pullover com halter');
    expect(await heading('Pullover com halter')).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).exercises).toHaveLength(7));
    expect(sessionOf(fake).exercises[3]!.sets).toHaveLength(3);
  });

  it('[RF-SAU-EXECUCAO-005] C12 Exercício trocado que ficou na sessão', async () => {
    await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    await swapTo('Supino inclinado com halteres');
    await heading('Supino inclinado com halteres');
    // On the exercise swapped there is nothing left to add, skip or swap.
    await click('Exercício 4 de 8: Pullover com halter (feito)');
    expect(await heading('Pullover com halter')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Adicionar série' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Pular exercício' })).toBeNull();
    await click('Mais ações do exercício');
    expect(await screen.findByRole('button', { name: /Adicionar exercício depois deste/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Trocar só hoje/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /superset/i })).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-005] C03 Adicionar exercício na hora', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Mais ações do exercício');
    await click('Adicionar exercício depois deste');
    type('Buscar exercício', 'Encolhimento');
    await click(/^Encolhimento com halteres/);
    expect(await heading('Encolhimento com halteres')).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).exercises[4]).toMatchObject({ exerciseName: 'Encolhimento com halteres', added: true }));
    expect(sessionOf(fake).exercises[4]!.sets).toHaveLength(3);
    expect(sessionOf(fake).exercises).toHaveLength(8);
  });

  it('[RF-SAU-EXECUCAO-005] C04 Pular exercício', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    // Visible on the screen, without opening the menu.
    await click('Pular exercício');
    expect(await heading('Puxada na polia')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Exercício 4 de 7: Pullover com halter (pulado)' })).toBeTruthy();
    expect(screen.getByText('Exercício 5 de 7 · Pulado: Pullover com halter')).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.skipped).toBe(true));
  });

  it('[RF-SAU-EXECUCAO-005] C05 Deslizar entre exercícios', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    const swipe = (from: number, to: number) => {
      const body = document.querySelector('.mfp-sx-body')!;
      fireEvent.touchStart(body, { touches: [{ clientX: from, clientY: 300 }] });
      fireEvent.touchEnd(body, { changedTouches: [{ clientX: to, clientY: 310 }] });
    };
    // The horizontal drag is the page's: otherwise Chrome takes it as "back" and leaves the session (DIV-2015).
    expect(document.querySelector<HTMLElement>('.mfp-sx-body')!.style.touchAction).toBe('pan-y pinch-zoom');
    swipe(300, 120);
    expect(await heading('Puxada na polia')).toBeTruthy();
    swipe(120, 300);
    expect(await heading('Pullover com halter')).toBeTruthy();
    // A short drag is not a swipe.
    swipe(200, 170);
    expect(await heading('Pullover com halter')).toBeTruthy();
    // The same without the gesture.
    await click('Próximo exercício');
    expect(await heading('Puxada na polia')).toBeTruthy();
    await click('Exercício anterior');
    expect(await heading('Pullover com halter')).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).current).toBe(3));
  });

  it('[RF-SAU-EXECUCAO-005] C06 Exercício com registro e não concluído', async () => {
    await open('/workouts/session?state=superset');
    await heading('Rosca direta');
    const step = (name: string) => screen.getByRole('button', { name }).closest('li')!.className;
    expect(step('Exercício 2 de 7: Remada curvada com barra (2 de 3 séries feitas)')).toContain('--partial');
    expect(step('Exercício 1 de 7: Barra fixa (feito)')).toContain('--done');
    expect(step('Exercício 5 de 7: Puxada na polia (pulado)')).toContain('--skipped');
    expect(step('Exercício 6 de 7: Rosca direta (atual)')).toContain('--current');
  });

  it('[RF-SAU-EXECUCAO-005] C07 Mudar o superset na sessão', async () => {
    const fake = await open('/workouts/session?state=superset');
    await heading('Rosca direta');
    await click('Mais ações do exercício');
    await click(/^Desfazer superset/);
    await waitFor(() => expect(screen.queryByText(/^Superset · 1 de 2/)).toBeNull());
    await click('Mais ações do exercício');
    await click(/^Fazer em superset com o próximo/);
    expect(await screen.findByText(/^Superset · 1 de 2: Rosca direta → Tríceps corda/)).toBeTruthy();
    await click('Registrar série');
    expect(await heading('Tríceps corda')).toBeTruthy();
    expect(screen.getByText(/^Superset · 2 de 2: Rosca direta → Tríceps corda/)).toBeTruthy();
    expect(screen.queryByRole('timer')).toBeNull();
    await click('Registrar série');
    expect(await screen.findByRole('timer', { name: 'Descanso: faltam 150 segundos' })).toBeTruthy();
    await waitFor(() => expect(sessionOf(fake).regrouped).toBe(true));
    cleanup();
    // Together again, as in the workout: there is nothing to take to it.
    await open('/workouts/session/summary', { fake });
    expect(await screen.findByRole('button', { name: /^Salvar treino/ })).toBeTruthy();
    expect(screen.queryByText(/^Superset/)).toBeNull();
    expect(screen.queryByRole('checkbox', { name: /Atualizar o treino com essas mudanças/ })).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-005] C07 Mudar o superset na sessão: o resumo diz o que foi desfeito', async () => {
    const fake = await open('/workouts/session?state=superset');
    await heading('Rosca direta');
    await click('Mais ações do exercício');
    await click(/^Desfazer superset/);
    await waitFor(() => expect(sessionOf(fake).regrouped).toBe(true));
    cleanup();
    await open('/workouts/session/summary', { fake });
    expect(await screen.findByText('Superset desfeito · Rosca direta e Tríceps corda')).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: /Atualizar o treino com essas mudanças/ })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-005] C07 Mudar o superset na sessão: o grupo tem no máximo 4 exercícios', async () => {
    const groups: Array<[string, number | null]> = [['pull-up', null], ['barbell-bent-over-row', 1], ['one-arm-dumbbell-row', 1], ['dumbbell-pullover', 1], ['lat-pulldown', 1], ['barbell-curl', null], ['triceps-rope-pushdown', null]];
    await open('/workouts/session?state=serie', {
      edit: (f) => {
        const library = f.library as { getWorkout: typeof f.library.getWorkout };
        library.getWorkout = (async () => ({ workoutId: 'w-pull-1', name: 'Puxar 1', exercises: groups.map(([exerciseId, supersetGroup]) => ({ exerciseId, supersetGroup })) })) as unknown as typeof library.getWorkout;
      },
    });
    await screen.findByText(/^Superset · 3 de 4/);
    await click('Exercício 1 de 7: Barra fixa (feito)');
    await heading('Barra fixa');
    await click('Mais ações do exercício');
    expect(await screen.findByRole('button', { name: /^Trocar só hoje/ })).toBeTruthy();
    // With the next one it would be a superset of 5, which the service refuses (RN-SAU-TREINO-013).
    expect(screen.queryByRole('button', { name: /^Fazer em superset com o próximo/ })).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-005] C08 Ver o detalhe do exercício', async () => {
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    await click('Pullover com halter', 'link');
    expect(await screen.findByText('Halteres em par (carga por halter)')).toBeTruthy();
    fake.state.household.now += 10_000;
    await click('Voltar', 'link');
    expect(await heading('Pullover com halter')).toBeTruthy();
    expect(await screen.findByLabelText('Carga da série 2')).toBeTruthy();
    expect(screen.getByRole('timer', { name: 'Descanso: faltam 48 segundos' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Pausar o treino' }).textContent).toBe('32:24 de treino');
  });

  it('[RF-SAU-EXECUCAO-005] C08 Ver o detalhe do exercício, com a troca de página ainda a caminho do serviço', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    const { saveDraft } = fake.session;
    (fake.session as { saveDraft: unknown }).saveDraft = async (s: never) => {
      await new Promise((r) => setTimeout(r, 300));
      return saveDraft(s);
    };
    await click('Próximo exercício');
    const name = screen.getByRole('heading', { level: 1 }).textContent!;
    expect(name).not.toBe('Pullover com halter');
    await click(name, 'link');
    await click('Voltar', 'link');
    expect(await heading(name)).toBeTruthy();
    await settle();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(name);
  });

  it('[RF-SAU-EXECUCAO-005] C02 Trocar na hora: a carga digitada e não registrada não passa para o novo exercício', async () => {
    await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    type('Carga da série 1', '33');
    await click('Trocar exercício');
    const sheet = within(await screen.findByRole('dialog', { name: 'Trocar Pullover com halter' }));
    fireEvent.click((await sheet.findAllByRole('button', { name: /·/ }))[0]!);
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 }).textContent).not.toBe('Pullover com halter'));
    expect((screen.getByLabelText('Carga da série 1') as HTMLInputElement).value).not.toBe('33');
  });

  it('[RF-SAU-EXECUCAO-005] C03 Adicionar exercício na hora: o que foi digitado fica no exercício em que foi digitado', async () => {
    await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    await click('Próximo exercício');
    await heading('Puxada na polia');
    type('Carga da série 1', '33');
    await click('Exercício anterior');
    await heading('Pullover com halter');
    await click('Mais ações do exercício');
    await click('Adicionar exercício depois deste');
    type('Buscar exercício', 'Encolhimento');
    await click(/^Encolhimento com halteres/);
    await heading('Encolhimento com halteres');
    expect((screen.getByLabelText('Carga da série 1') as HTMLInputElement).value).not.toBe('33');
    await click('Próximo exercício');
    await heading('Puxada na polia');
    expect((screen.getByLabelText('Carga da série 1') as HTMLInputElement).value).toBe('33');
  });
});
