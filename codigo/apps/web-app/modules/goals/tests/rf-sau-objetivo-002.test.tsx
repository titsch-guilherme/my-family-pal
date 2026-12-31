// @vitest-environment jsdom
// RF-SAU-OBJETIVO-002 Criar objetivo, on the web-app over the fake health gateway.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MARINA, toGoal } from '../src/adapters/outbound/fake-health-gateway.ts';
import { renderGoals } from './harness.tsx';
import { click, pickDate, type } from './steps.ts';

afterEach(cleanup);

const goalOf = (state: Parameters<typeof toGoal>[0], title: string) => {
  const stored = state.goals.find((g) => g.title === title);
  return stored ? toGoal(state, stored) : undefined;
};

describe('RF-SAU-OBJETIVO-002 Criar objetivo', () => {
  it('[RF-SAU-OBJETIVO-002] C01 Objetivo de peso', async () => {
    const { state } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click('Continuar');
    type('Valor de partida', '86');
    type('Alvo', '78');
    pickDate('Prazo', '2027-06-30');
    expect((screen.getByLabelText('Nome do objetivo') as HTMLInputElement).value).toBe('Chegar a 78 kg');
    await click('Criar objetivo');
    await waitFor(() => expect(goalOf(state, 'Chegar a 78 kg' ) && state.goals.some((g) => g.memberId === MARINA)).toBe(true));
    const goal = state.goals.find((g) => g.memberId === MARINA)!;
    expect(goal.status).toBe('active');
    expect(goal.deadline).toBe('2027-06-30');
    const first = state.entries.filter((e) => e.memberId === MARINA);
    expect(first.map((e) => [e.value, e.date])).toEqual([[86, state.today]]);
  });

  it('[RF-SAU-OBJETIVO-002] C01 de volta à lista, o objetivo criado aparece mesmo com a leitura atrasada', async () => {
    // E2E journey 06 against dev (2026-12-14): the list read right after CMD-CreateGoal still said "Nenhum objetivo ainda".
    let behind = 0;
    await renderGoals('/goals', {
      edit: (s) => (s.viewerMemberId = MARINA),
      gateway: (real) => ({
        createGoal: async (...args) => {
          const created = await real.createGoal(...args);
          behind = 2;
          return created;
        },
        listGoals: async (...args) => (behind-- > 0 ? [] : real.listGoals(...args)),
      }),
    });
    await click('Criar o primeiro objetivo');
    await click('Continuar');
    type('Valor de partida', '86');
    type('Alvo', '78');
    await click('Criar objetivo');
    expect(await screen.findByRole('heading', { name: 'Objetivos', level: 1 })).toBeTruthy();
    expect(await screen.findByRole('link', { name: /Chegar a 78 kg/ }, { timeout: 4500 })).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-002] C02 Medida corporal', async () => {
    const { state } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click(/Medida corporal/, 'radio');
    await click('Continuar');
    await click(/^Cintura/, 'radio');
    await click('Continuar');
    type('Valor de partida', '96');
    type('Alvo', '86');
    expect((screen.getByLabelText('Nome do objetivo') as HTMLInputElement).value).toBe('Reduzir a cintura para 86 cm');
    await click('Criar objetivo');
    await waitFor(() => expect(state.goals.find((g) => g.memberId === MARINA)?.measureId).toBe('circumference-waist'));
    expect(state.goals.find((g) => g.memberId === MARINA)?.targetValue).toBe(86);
  });

  it('[RF-SAU-OBJETIVO-002] C03 Desempenho', async () => {
    const { state } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click(/^Desempenho/, 'radio');
    await click('Continuar');
    type('Nome do desempenho', 'Corrida 5 km');
    type('Unidade', 'min');
    type('Valor de partida', '36');
    type('Alvo', '28');
    await click('Criar objetivo');
    await waitFor(() => expect(state.goals.find((g) => g.memberId === MARINA)).toMatchObject({ type: 'performance', performanceName: 'Corrida 5 km', unit: 'min', targetValue: 28 }));
  });

  const filled = () => ['Valor de partida', 'Alvo'].map((label) => (screen.getByLabelText(label) as HTMLInputElement).value);
  const blur = (label: string) => fireEvent.blur(screen.getByLabelText(label));

  it('[RF-SAU-OBJETIVO-002] C07 Voltar um passo', async () => {
    await renderGoals('/goals', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click('Criar o primeiro objetivo');
    await click(/Medida corporal/, 'radio');
    await click('Continuar');
    await click(/^Cintura/, 'radio');
    await click('Continuar');
    type('Valor de partida', '96');
    type('Alvo', '86');
    await click('Voltar');
    expect(((await screen.findByRole('radio', { name: /^Cintura/ })) as HTMLInputElement).checked).toBe(true);
    await click('Continuar');
    expect(await screen.findByLabelText('Alvo')).toBeTruthy();
    expect(filled()).toEqual(['96', '86']);
    // Only the first step leaves the form.
    await click('Voltar');
    await screen.findByRole('radio', { name: /^Cintura/ });
    await click('Voltar');
    expect(((await screen.findByRole('radio', { name: /Medida corporal/ })) as HTMLInputElement).checked).toBe(true);
    await click('Voltar', 'link');
    expect(await screen.findByRole('heading', { name: 'Objetivos', level: 1 })).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-002] C07 Voltar um passo: o voltar do navegador faz o mesmo, e o peso volta direto ao tipo', async () => {
    const { back } = await renderGoals('/goals', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click('Criar o primeiro objetivo');
    await click('Continuar');
    type('Alvo', '78');
    back();
    expect(((await screen.findByRole('radio', { name: /Peso corporal/ })) as HTMLInputElement).checked).toBe(true);
    await click('Continuar');
    expect(await screen.findByLabelText('Alvo')).toBeTruthy();
    expect(filled()[1]).toBe('78');
    back();
    await screen.findByRole('radio', { name: /Peso corporal/ });
    back();
    expect(await screen.findByRole('heading', { name: 'Objetivos', level: 1 })).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-002] C07 Voltar um passo: aberto de uma medida, os valores são o primeiro passo', async () => {
    await renderGoals('/goals/new?measure=circumference-waist');
    expect(await screen.findByLabelText('Alvo')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Voltar' })).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-002] C08 Trocar a medida', async () => {
    await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click(/^Desempenho/, 'radio');
    await click('Continuar');
    type('Nome do desempenho', 'Correr');
    type('Unidade', 'min');
    type('Valor de partida', '36');
    type('Alvo', '28');
    // Case and spaces at the ends are the same name.
    type('Nome do desempenho', ' correr ');
    blur('Nome do desempenho');
    expect(filled()).toEqual(['36', '28']);
    type('Nome do desempenho', 'Correr na rua');
    blur('Nome do desempenho');
    expect(filled()).toEqual(['', '']);
    type('Valor de partida', '36');
    type('Alvo', '28');
    type('Unidade', 'km');
    blur('Unidade');
    expect(filled()).toEqual(['', '']);
  });

  it('[RF-SAU-OBJETIVO-002] C08 Trocar a medida: enviado do teclado, o objetivo não leva o alvo do outro nome', async () => {
    const { state } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click(/^Desempenho/, 'radio');
    await click('Continuar');
    // The values before the name: naming it is no change.
    type('Valor de partida', '36');
    type('Alvo', '28');
    type('Nome do desempenho', 'Correr');
    type('Unidade', 'min');
    blur('Unidade');
    expect(filled()).toEqual(['36', '28']);
    type('Nome do desempenho', 'Correr na rua');
    await click('Criar objetivo');
    await waitFor(() => expect(filled()).toEqual(['', '']));
    expect(state.goals.some((g) => g.memberId === MARINA)).toBe(false);
  });

  it('[RF-SAU-OBJETIVO-002] C08 Trocar a medida: do peso para a cintura', async () => {
    await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click('Continuar');
    type('Valor de partida', '81,4');
    type('Alvo', '78');
    await click('Voltar');
    await click(/Medida corporal/, 'radio');
    await click('Continuar');
    await click(/^Cintura/, 'radio');
    await click('Continuar');
    expect(await screen.findByLabelText('Alvo')).toBeTruthy();
    expect(filled()).toEqual(['', '']);
  });

  it('[RF-SAU-OBJETIVO-002] C08 Trocar a medida: pelo voltar e pelo avançar do navegador', async () => {
    const { back, forward } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click(/Medida corporal/, 'radio');
    await click('Continuar');
    await click(/^Cintura/, 'radio');
    await click('Continuar');
    type('Valor de partida', '96');
    type('Alvo', '86');
    back();
    await click(/gordura/i, 'radio');
    forward();
    expect(await screen.findByLabelText('Alvo')).toBeTruthy();
    expect(filled()).toEqual(['', '']);
  });

  it('[RF-SAU-OBJETIVO-002] C01 depois de criar, o voltar do navegador não abre o formulário vazio', async () => {
    const { back, state } = await renderGoals('/goals', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click('Criar o primeiro objetivo');
    await click(/Medida corporal/, 'radio');
    await click('Continuar');
    await click(/^Cintura/, 'radio');
    await click('Continuar');
    type('Valor de partida', '96');
    type('Alvo', '86');
    await click('Criar objetivo');
    expect(await screen.findByRole('heading', { name: 'Objetivos', level: 1 })).toBeTruthy();
    expect(state.goals.filter((g) => g.memberId === MARINA)).toHaveLength(1);
    back();
    expect(await screen.findByRole('heading', { name: 'Objetivos', level: 1 })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Continuar' })).toBeNull();
  });

  it('[RF-SAU-OBJETIVO-002] C04 Alvo igual ao valor atual', async () => {
    const { state } = await renderGoals('/goals/new', { edit: (s) => (s.viewerMemberId = MARINA) });
    await click('Continuar');
    type('Valor de partida', '86');
    type('Alvo', '86');
    await click('Criar objetivo');
    expect(await screen.findByText('O alvo precisa ser diferente do valor de partida.')).toBeTruthy();
    expect(state.goals.some((g) => g.memberId === MARINA)).toBe(false);
  });

  it('[RF-SAU-OBJETIVO-002] C06 Outro objetivo da mesma medida', async () => {
    // The screen reads the goals after the second one is created: both cards show the value it started with.
    let created: Promise<unknown> | undefined;
    await renderGoals('/goals', {
      gateway: (real) => ({
        listGoals: async (...args) => {
          await (created ??= real.createGoal({ memberId: 'm-guilherme', type: 'body_weight', measureId: 'body-weight', unit: 'kg', title: 'Chegar a 75 kg', initialValue: 80.5, targetValue: 75 }));
          return real.listGoals(...args);
        },
      }),
    });
    expect(await screen.findByText('Chegar a 75 kg')).toBeTruthy();
    expect(screen.getByText('faltam 2,5 kg')).toBeTruthy();
    expect(screen.getByText('faltam 5,5 kg')).toBeTruthy();
  });

  it('[RF-SAU-OBJETIVO-002] C06 Outro objetivo da mesma medida: a partida dele só conta para o que já existia se o serviço diz que conta (DIV-2336)', async () => {
    // The start of the other goal is the newest entry of the measure, and it is past the target of this one.
    const card = async (goalIds?: readonly string[]) => {
      await renderGoals('/goals', {
        gateway: (real) => ({
          getProgressHistory: async (query, call) => {
            const { items, ...rest } = await real.getProgressHistory(query, call);
            const weight = items.find((e) => e.measureId === 'body-weight')!;
            const start = { ...weight, entryId: 'e-other-start', value: 77, date: '2026-12-08', createdAt: '2026-12-08T23:00:00Z', isGoalInitial: true, ...(goalIds ? { goalIds } : {}) };
            return { ...rest, items: [...items, start] };
          },
        }),
      });
      const text = (await screen.findByText('Chegar a 78 kg')).closest('.mfp-goals-card')!.textContent!;
      cleanup();
      return { now: /81,4\s?kg/.test(text), remaining: text.includes('faltam 3,4 kg'), percent: text.includes('58% concluído'), reached: /alvo atingido/i.test(text) };
    };
    const own = { now: true, remaining: true, percent: true, reached: false };
    const other = { now: false, remaining: false, percent: false, reached: true };
    expect(await card(['g-other'])).toEqual(own);
    expect(await card(['g-other', 'g-weight'])).toEqual(other);
    // An older service does not say it: the newest entry of the measure, as before.
    expect(await card()).toEqual(other);
  });

  it('[RF-SAU-OBJETIVO-002] C05 Dependente com conta vinculada', async () => {
    await renderGoals('/goals', { variant: 'theoViewer' });
    expect(await screen.findByText('Nadar 50 m contínuos')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Guilherme|Marina/ })).toBeNull();
    await click('Novo objetivo');
    expect(await screen.findByRole('heading', { name: 'Novo objetivo' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  /** The weight recorded a moment ago, which the read of the history on its way brings and the one on screen lacks. */
  const weightOnItsWay = async (target: string) => {
    let arrive = () => {};
    const arrived = new Promise<void>((resolve) => (arrive = resolve));
    const { state } = await renderGoals('/goals/new?measure=body-weight', {
      edit: (s) => {
        s.viewerMemberId = MARINA;
        s.entries.push({ entryId: 'e-now', memberId: MARINA, measureId: 'body-weight', performanceName: null, value: 86, unit: 'kg', date: s.today, source: 'manual', createdBy: MARINA, createdAt: `${s.today}T10:00:00Z`, editedAt: null });
      },
      gateway: (real) => ({ getProgressHistory: async (query) => (await arrived, real.getProgressHistory(query)) }),
    });
    await screen.findByLabelText('Alvo');
    type('Alvo', target);
    expect((screen.getByLabelText('Valor de partida') as HTMLInputElement).value).toBe('');
    await click('Criar objetivo');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(state.goals.some((g) => g.memberId === MARINA)).toBe(false);
    arrive();
    return state;
  };

  it('[RF-SAU-OBJETIVO-002] C01 "Criar objetivo" antes de o último peso chegar espera por ele e cria (DIV-2085)', async () => {
    const state = await weightOnItsWay('78');
    expect(await screen.findByText('Objetivo criado: Chegar a 78 kg.')).toBeTruthy();
    expect(state.goals.filter((g) => g.memberId === MARINA)).toHaveLength(1);
    expect(state.entries.filter((e) => e.memberId === MARINA).map((e) => e.value)).toEqual([86]);
  });

  it('[RF-SAU-OBJETIVO-002] C04 o último peso que chega depois do toque é igual ao alvo: recusa e explica (DIV-2085)', async () => {
    const state = await weightOnItsWay('86');
    expect(await screen.findByText('O alvo precisa ser diferente do valor de partida.')).toBeTruthy();
    expect(state.goals.some((g) => g.memberId === MARINA)).toBe(false);
  });

  it('[RF-SAU-OBJETIVO-002] o serviço não responde: avisa, e o que foi digitado fica (DIV-2085)', async () => {
    let fails = true;
    const { state } = await renderGoals('/goals/new', {
      edit: (s) => (s.viewerMemberId = MARINA),
      gateway: (real) => ({ createGoal: async (goal) => (fails ? Promise.reject(new Error('network')) : real.createGoal(goal)) }),
    });
    await click('Continuar');
    type('Valor de partida', '86');
    type('Alvo', '78');
    await click('Criar objetivo');
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect((screen.getByLabelText('Alvo') as HTMLInputElement).value).toBe('78');
    fails = false;
    await click('Criar objetivo');
    await waitFor(() => expect(state.goals.filter((g) => g.memberId === MARINA)).toHaveLength(1));
  });

  it('[RF-SAU-OBJETIVO-002] sem valor de partida nem alvo, diz o que falta em vez de não fazer nada (DIV-2085)', async () => {
    const { state } = await renderGoals('/goals/new?measure=body-weight', { edit: (s) => (s.viewerMemberId = MARINA) });
    await screen.findByLabelText('Alvo');
    await click('Criar objetivo');
    await waitFor(() => expect(screen.getAllByText('Informe um valor maior que 0.')).toHaveLength(2));
    type('Alvo', '78');
    type('Valor de partida', '86');
    expect(screen.queryByText('Informe um valor maior que 0.')).toBeNull();
    await click('Criar objetivo');
    await waitFor(() => expect(state.goals.filter((g) => g.memberId === MARINA)).toHaveLength(1));
  });
});
