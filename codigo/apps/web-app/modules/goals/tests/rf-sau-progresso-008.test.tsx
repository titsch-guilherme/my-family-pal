// @vitest-environment jsdom
// RF-SAU-PROGRESSO-008 Gordura corporal estimada pelas dobras, on the web-app over the fake health gateway: sex and
// date of birth come from the health profile, checked or entered before calculating (RN-SAU-PROGRESSO-010, -011).
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME, MARINA, THEO } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click, pickDate, type } from './steps.ts';

afterEach(cleanup);

const PROFILE_BANNER = /Para estimar a gordura, a conta usa o sexo e a data de nascimento do seu perfil de saúde\./;

describe('RF-SAU-PROGRESSO-008 Gordura corporal estimada pelas dobras', () => {
  const threeSkinfolds = async () => {
    await click('Continuar');
    type('Peitoral', '12,0');
    type('Abdominal', '22,5');
    type('Coxa', '15,0');
    await click('Salvar avaliação');
  };
  const confirmSave = () => fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Salvar' }));

  it('[RF-SAU-PROGRESSO-008] C01 Estimativa a partir de 3 dobras', async () => {
    const { state } = await renderGoals('/measurements/assessment');
    await threeSkinfolds();
    expect(await screen.findByText(PROFILE_BANNER)).toBeTruthy();
    await click('Calcular e salvar');
    confirmSave();
    expect(await screen.findByText('Gordura corporal · estimado')).toBeTruthy();
    expect(screen.getAllByText('14,9%').length).toBeGreaterThan(0);
    expect(state.entries.filter((e) => e.source === 'estimated_from_skinfolds' && e.value === 14.9)).toHaveLength(2);
  });

  it('[RF-SAU-PROGRESSO-008] C02 Falta sexo ou data de nascimento', async () => {
    const { state } = await renderGoals(`/measurements/assessment?member=${MARINA}`);
    await threeSkinfolds();
    // Asks both and explains what they are for.
    expect(await screen.findByText(PROFILE_BANNER)).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Masculino' }).getAttribute('aria-checked')).toBe('false');
    expect(screen.getByRole('radio', { name: 'Feminino' }).getAttribute('aria-checked')).toBe('false');
    expect(screen.getByRole('button', { name: /^Data de nascimento/ }).textContent).toMatch(/Escolher data/);
    // What the person informs goes into the health profile.
    fireEvent.click(screen.getByRole('radio', { name: 'Masculino' }));
    pickDate('Data de nascimento', '1990-05-02');
    await click('Calcular e salvar');
    confirmSave();
    expect(await screen.findByText('Gordura corporal · estimado')).toBeTruthy();
    expect(state.profiles.get(MARINA)).toMatchObject({ sex: 'male', birthDate: '1990-05-02' });
  });

  it('[RF-SAU-PROGRESSO-008] C02 Falta sexo ou data de nascimento: without them the skinfolds are saved without the estimate', async () => {
    const { state } = await renderGoals(`/measurements/assessment?member=${MARINA}`);
    await threeSkinfolds();
    await screen.findByText(PROFILE_BANNER);
    // Only the sex: it is kept in the profile, and nothing is estimated.
    fireEvent.click(screen.getByRole('radio', { name: 'Masculino' }));
    await click('Calcular e salvar');
    expect(within(screen.getByRole('dialog')).getByText(/Cada medida vira um registro no histórico\.$/)).toBeTruthy();
    confirmSave();
    await waitFor(() => expect(state.entries.filter((e) => e.memberId === MARINA && e.measureId?.startsWith('skinfold'))).toHaveLength(3));
    expect(state.entries.some((e) => e.memberId === MARINA && e.source === 'estimated_from_skinfolds')).toBe(false);
    expect(state.profiles.get(MARINA)).toMatchObject({ sex: 'male', birthDate: null });
  });

  it('[RF-SAU-PROGRESSO-008] C03 Perfil de saúde já preenchido', async () => {
    const { state } = await renderGoals('/measurements/assessment');
    await threeSkinfolds();
    await screen.findByText(PROFILE_BANNER);
    // Both filled in to check or change.
    expect(screen.getByRole('radio', { name: 'Masculino' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('button', { name: /^Data de nascimento/ }).textContent).toMatch(/14 de mar\.? de 1996|14 mar\.? 1996/);
    // A change made there is kept in the health profile.
    pickDate('Data de nascimento', '1996-04-20');
    await click('Calcular e salvar');
    confirmSave();
    expect(await screen.findByText('Gordura corporal · estimado')).toBeTruthy();
    expect(state.profiles.get(GUILHERME)).toMatchObject({ sex: 'male', birthDate: '1996-04-20' });
  });

  it('[RF-SAU-PROGRESSO-008] C04 Dependente', async () => {
    const { state, gateway } = await renderGoals(`/measurements/assessment?member=${THEO}`);
    await threeSkinfolds();
    expect(screen.queryByText(PROFILE_BANNER)).toBeNull();
    expect(screen.queryByRole('button', { name: /^Data de nascimento/ })).toBeNull();
    confirmSave();
    await waitFor(() => expect(state.entries.filter((e) => e.memberId === THEO && e.measureId?.startsWith('skinfold'))).toHaveLength(3));
    expect(state.entries.some((e) => e.memberId === THEO && e.source === 'estimated_from_skinfolds')).toBe(false);
    await expect(gateway.getHealthProfile(THEO)).rejects.toMatchObject({ status: 422 });
  });

  it('[RF-SAU-PROGRESSO-008] C05 Sempre estimado', async () => {
    await renderGoals('/measurements/assessment/a-1');
    expect(await screen.findByText('Gordura corporal · estimado')).toBeTruthy();
    expect(screen.getByText(/É uma estimativa, não um diagnóstico\./)).toBeTruthy();
    expect(screen.getByText('estimado pelas dobras')).toBeTruthy();
    cleanup();
    await renderGoals('/measurements');
    expect(await screen.findByText('14,9% estimado')).toBeTruthy();
  });

  it('B10 a date of birth under 18 on the assessment date is refused on the screen', async () => {
    const { state } = await renderGoals(`/measurements/assessment?member=${MARINA}`);
    await threeSkinfolds();
    await screen.findByText(PROFILE_BANNER);
    fireEvent.click(screen.getByRole('radio', { name: 'Feminino' }));
    pickDate('Data de nascimento', '2008-12-09');
    expect(await screen.findByText('A estimativa é só para quem tem 18 anos ou mais na data da avaliação.')).toBeTruthy();
    await click('Calcular e salvar');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(state.entries.some((e) => e.memberId === MARINA && e.measureId?.startsWith('skinfold'))).toBe(false);
    // Turning 18 on the assessment date is accepted.
    pickDate('Data de nascimento', '2008-12-08');
    expect(screen.queryByText('A estimativa é só para quem tem 18 anos ou mais na data da avaliação.')).toBeNull();
  });

  it('choosing the other sex before calculating goes back to the 3 skinfolds of that sex', async () => {
    await renderGoals(`/measurements/assessment?member=${MARINA}`);
    await threeSkinfolds();
    await screen.findByText(PROFILE_BANNER);
    fireEvent.click(screen.getByRole('radio', { name: 'Feminino' }));
    pickDate('Data de nascimento', '1990-05-02');
    await click('Calcular e salvar');
    expect(await screen.findByText('Passo 2 de 2 · 3 dobras (mulheres)')).toBeTruthy();
    expect(screen.getByLabelText('Tríceps')).toBeTruthy();
  });

  it('RN-SAU-PROGRESSO-009 excluir a avaliação: quando falha, avisa, e a avaliação continua na tela (DIV-2180)', async () => {
    await renderGoals('/measurements/assessment/a-1', { gateway: () => ({ deleteBodyAssessment: () => Promise.reject(new Error('no answer')) }) });
    await click('Excluir avaliação');
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Excluir' }));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Excluir avaliação' })).toBeTruthy();
  });

  it('RN-SAU-PROGRESSO-009 excluir a avaliação: volta às medidas sem dizer que não carregou, com a leitura já em dia (DIV-2345)', async () => {
    const alerts = new Set<string>();
    const observer = new MutationObserver(() => screen.queryAllByRole('alert').forEach((alert) => alerts.add(alert.textContent ?? '')));
    // The goals answer after the history, as two requests do: the screen is still open in between.
    const { state } = await renderGoals('/measurements/assessment/a-1', {
      gateway: (real) => ({
        listGoals: async (...args) => {
          if (!state.entries.some((e) => e.assessmentId === 'a-1')) await new Promise((resolve) => setTimeout(resolve, 100));
          return real.listGoals(...args);
        },
      }),
    });
    await click('Excluir avaliação');
    observer.observe(document.body, { childList: true, subtree: true });
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Excluir avaliação' })).toBeNull());
    expect(await screen.findByText('Circunferências')).toBeTruthy();
    observer.disconnect();
    expect([...alerts]).toEqual([]);
  });
});
