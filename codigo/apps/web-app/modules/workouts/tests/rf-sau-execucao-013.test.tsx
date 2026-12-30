// @vitest-environment jsdom
// RF-SAU-EXECUCAO-013 Carga na unidade do usuário, on the web-app over the fake gateways: the service keeps kg with two
// decimals, the screen shows and takes lb with up to one decimal (RN-SAU-EXECUCAO-016, DEC-647).
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MARINA } from '../src/adapters/outbound/fake-household.ts';
import { stepLoad, suggestLoad } from '../src/domain/load-suggestion.ts';
import { sessionsAt } from '../src/adapters/outbound/fake-session-gateway.ts';
import { button, renderWorkouts } from './harness.tsx';
import { click, heading, open, sessionOf, settle } from './session-helpers.ts';
import { forgetUnits, useUnits } from './units.ts';

afterEach(() => {
  cleanup();
  forgetUnits();
});

const stat = (label: string) => screen.getByText(label, { selector: 'dt' }).nextElementSibling?.textContent;
const value = (label: string) => (screen.getByRole('textbox', { name: label }) as HTMLInputElement).value;

describe('RF-SAU-EXECUCAO-013 Carga na unidade do usuário', () => {
  it('[RF-SAU-EXECUCAO-013] C01 Carga sugerida em libras', async () => {
    await useUnits();
    await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    // 14 kg por halter na última sessão.
    expect(value('Carga da série 1')).toBe('30,9');
    expect(screen.getByRole('columnheader', { name: 'lb' })).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-013] C01 Registrar a carga sugerida em libras não a muda', async () => {
    await useUnits();
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    // 30,9 lb read back would be 14,02 kg.
    await click('Registrar série');
    // The set already had 14 kg before it was logged, so only `completedAt` tells that this is the logged one.
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets[0]!.completedAt).toBeTruthy());
    expect(sessionOf(fake).exercises[3]!.sets[0]).toMatchObject({ loadKg: 14, reps: 12 });
  });

  it('[RF-SAU-EXECUCAO-013] C01 Corrigir só as repetições em libras não muda a carga', async () => {
    await useUnits();
    const fake = await open('/workouts/session?state=descanso');
    await heading('Pullover com halter');
    await click('Corrigir série 1');
    fireEvent.change(screen.getByRole('textbox', { name: 'Repetições da série 1' }), { target: { value: '11' } });
    await click('Salvar');
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets[0]).toMatchObject({ loadKg: 14, reps: 11 }));
  });

  it('[RF-SAU-EXECUCAO-013] C01 Corrigir só as repetições no resumo em libras não muda a carga', async () => {
    await useUnits();
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    const section = within(screen.getByRole('heading', { name: /Pullover com halter/ }).closest('section')!);
    fireEvent.click(section.getByRole('button', { name: /^Corrigir a série 1/ }));
    fireEvent.change(section.getByLabelText(/Repetições/), { target: { value: '201' } });
    expect((section.getByRole('button', { name: 'Pronto' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(section.getByLabelText(/Repetições/), { target: { value: '11' } });
    fireEvent.click(section.getByRole('button', { name: 'Pronto' }));
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets[0]).toMatchObject({ loadKg: 14, reps: 11 }));
  });

  it('[RF-SAU-EXECUCAO-013] C02 Registrar em libras', async () => {
    await useUnits();
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    fireEvent.change(screen.getByRole('textbox', { name: 'Carga da série 1' }), { target: { value: '135' } });
    await click('Registrar série');
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets[0]).toMatchObject({ loadKg: 61.23, reps: 12 }));
    // The set done shows again as typed.
    expect(await screen.findByRole('textbox', { name: 'Carga da série 2' })).toBeTruthy();
    expect(screen.getAllByText('135').length).toBeGreaterThan(0);
  });

  it('[RF-SAU-EXECUCAO-013] C02 Registrar em libras - corrigir a carga no resumo diz lb e guarda em kg (DIV-520)', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    const section = within(screen.getByRole('heading', { name: /Pullover com halter/ }).closest('section')!);
    fireEvent.click(section.getByRole('button', { name: /^Corrigir a série 1/ }));
    expect(section.getByLabelText('Série 1 · kg')).toBeTruthy();
    // The label follows the unit also when the preference arrives with the field open.
    await act(() => useUnits());
    expect(section.queryByLabelText('Série 1 · kg')).toBeNull();
    fireEvent.change(section.getByLabelText('Série 1 · lb'), { target: { value: '135' } });
    fireEvent.click(section.getByRole('button', { name: 'Pronto' }));
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets[0]).toMatchObject({ loadKg: 61.23, reps: 14 }));
    expect(section.getByText('135 lb × 14')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-013] C03 Botões de passo em libras', async () => {
    // 5 lb na barra e na máquina, 2 lb nos halteres; o passo é dado sobre a carga como a tela mostra.
    expect(stepLoad(61.23, 'barbell', 1, 'lb')).toBe(63.5);
    expect(Math.round((63.5 / 0.45359237) * 10) / 10).toBe(140);
    expect(stepLoad(61.23, 'machine', -1, 'lb')).toBe(58.97);
    expect(stepLoad(14, 'dumbbell_pair', 1, 'lb')).toBe(14.92);
    expect(stepLoad(14, 'dumbbell_pair', 1, 'kg')).toBe(15);
    const target = [12, 12, 12];
    expect(suggestLoad(sessionsAt(14, target, target, target), target, 'dumbbell_pair', 'lb')).toMatchObject({ kind: 'raise', loadKg: 14.92 });
    await useUnits();
    await open('/workouts/session?state=sugestaoCarga');
    expect(await screen.findByText('Sugestão: aumentar para 32,9 lb')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-013] C04 Alvo do treino em libras', async () => {
    await useUnits();
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    const list = within(await screen.findByRole('list', { name: 'Exercícios do dia' }));
    // 45 kg na cadeira extensora.
    expect(list.getByText('Cadeira extensora').closest('li')!.textContent).toContain('3 × 12 · 99,2 lb');
    fireEvent.click(await button('Ações de Agachamento livre'));
    fireEvent.click(await button(/Editar séries e descanso/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Agachamento livre · séries' }));
    expect(sheet.getByRole('columnheader', { name: /lb/ })).toBeTruthy();
    fireEvent.change(sheet.getByRole('textbox', { name: 'Carga da série 1' }), { target: { value: '225' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    await waitFor(() => expect(fake.state.library.workouts.get('w-legs-1')!.exercises.find((e) => e.exerciseId === 'back-squat')!.sets[0]!.loadKg).toBe(102.06));
    expect(await screen.findByText(/225 lb/)).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-013] C05 Volume e recordes em libras', async () => {
    await useUnits();
    await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    // 6.748 kg.
    expect(stat('Volume')).toBe('14.876,8 lb');
    cleanup();
    await renderWorkouts('/workouts/exercises/dumbbell-pullover/history');
    expect(await screen.findByRole('heading', { name: 'Recordes' })).toBeTruthy();
    // 1RM estimado de 19,5 kg, com 14 kg.
    expect(screen.getByText('43 lb')).toBeTruthy();
    expect(screen.getByText('com 30,9 lb · 2/12')).toBeTruthy();
  });

  it('[RF-SAU-EXECUCAO-013] C06 Treino de outro membro na unidade de quem vê', async () => {
    await useUnits();
    await renderWorkouts(`/workouts?member=${MARINA}&workout=w-marina`, {
      edit: (f) => {
        const legs = f.state.library.workouts.get('w-legs-1')!;
        f.state.library.workouts.set('w-marina', { ...legs, workoutId: 'w-marina', memberId: MARINA, name: 'Força Marina' });
      },
    });
    expect((await screen.findAllByText('Força Marina')).length).toBeGreaterThan(0);
    const list = within(await screen.findByRole('list', { name: 'Exercícios do dia' }));
    expect(list.getByText('Cadeira extensora').closest('li')!.textContent).toContain('3 × 12 · 99,2 lb');
  });

  // The load typed so far was in kg: saved after the preference arrives, it would be read as lb (RN-SAU-EXECUCAO-016).
  it('[RF-SAU-EXECUCAO-013] C02 Registrar em libras - a preferência que chega com a carga digitada limpa o campo e não registra', async () => {
    const fake = await open('/workouts/session?state=serie');
    await heading('Pullover com halter');
    fireEvent.change(screen.getByRole('textbox', { name: 'Carga da série 1' }), { target: { value: '60' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Repetições da série 1' }), { target: { value: '8' } });
    await act(() => useUnits());
    expect(value('Carga da série 1')).toBe('');
    expect(value('Repetições da série 1')).toBe('8');
    // Closing the keyboard logs only a filled set.
    fireEvent.blur(screen.getByRole('textbox', { name: 'Repetições da série 1' }));
    await settle();
    expect(sessionOf(fake).exercises[3]!.sets[0]!.completedAt).toBeFalsy();
  });

  it('[RF-SAU-EXECUCAO-013] C02 Registrar em libras - a preferência que chega ao corrigir no resumo volta à carga gravada, em libras', async () => {
    const fake = await open('/workouts/session/summary?state=resumo');
    await heading('Treino concluído');
    const section = within(screen.getByRole('heading', { name: /Pullover com halter/ }).closest('section')!);
    fireEvent.click(section.getByRole('button', { name: /^Corrigir a série 1/ }));
    fireEvent.change(section.getByLabelText(/^Série 1/), { target: { value: '60' } });
    await act(() => useUnits());
    expect((section.getByLabelText(/^Série 1/) as HTMLInputElement).value).toBe('30,9');
    fireEvent.change(section.getByLabelText(/Repetições/), { target: { value: '11' } });
    fireEvent.click(section.getByRole('button', { name: 'Pronto' }));
    await waitFor(() => expect(sessionOf(fake).exercises[3]!.sets[0]).toMatchObject({ loadKg: 14, reps: 11 }));
  });

  it('[RF-SAU-EXECUCAO-013] C04 Alvo do treino em libras - a carga digitada em kg aparece em libras quando a preferência chega', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    await screen.findByRole('list', { name: 'Exercícios do dia' });
    fireEvent.click(await button('Ações de Agachamento livre'));
    fireEvent.click(await button(/Editar séries e descanso/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Agachamento livre · séries' }));
    fireEvent.change(sheet.getByRole('textbox', { name: 'Carga da série 1' }), { target: { value: '100' } });
    await act(() => useUnits());
    expect(value('Carga da série 1')).toBe('220,5');
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    await waitFor(() => expect(fake.state.library.workouts.get('w-legs-1')!.exercises.find((e) => e.exerciseId === 'back-squat')!.sets[0]!.loadKg).toBe(100));
  });
});
