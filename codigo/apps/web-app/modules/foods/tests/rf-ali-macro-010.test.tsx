// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { click, renderFoods } from './harness.tsx';

afterEach(cleanup);

const panel = () => screen.findByRole('region', { name: 'Meta sugerida' });
const choose = (name: string) => fireEvent.click(screen.getByRole('radio', { name: new RegExp(`^${name}`) }));
const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const pick = (label: RegExp, value: string) => fireEvent.change(screen.getByRole('combobox', { name: label }), { target: { value } });

/** Marina as in the Gherkin: 35 years, female, 165 cm and 72 kg, no weight goal (opened by her). */
const marina = () => {
  const state = createFakeFoodsState();
  state.context = { ...state.context!, memberId: 'marina' };
  state.diary.health['marina'] = {
    profile: { sex: 'female', birthDate: '1991-03-20', heightCm: 165, activityLevel: 'moderate', restingKcal: null },
    weights: [{ date: '2026-12-05', createdAt: '2026-12-05T08:00:00-03:00', kg: 72 }],
    goalTargetKg: null,
  };
  return state;
};

describe('RF-ALI-MACRO-010 Calcular uma meta sugerida a partir do objetivo de peso', () => {
  it('[RF-ALI-MACRO-010] C01 Perder peso', async () => {
    await renderFoods('/diary/targets/suggest', { state: marina() });
    await screen.findByRole('radio', { name: /^Perder peso/ });
    type(/^Peso alvo/, '68');
    const result = await panel();
    await waitFor(() => expect(within(result).getByText('1.800')).toBeTruthy());
    expect(within(result).getByText('Gasto estimado 2.190 kcal por dia (1.415 em repouso × 1,55, moderado), menos 396 kcal pelo ritmo (0,5% de 72 kg = 0,36 kg por semana)')).toBeTruthy();
    expect(within(result).getByText('203 g')).toBeTruthy();
    expect(screen.getByText(/não uma orientação profissional/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Usar esta meta' })).toBeTruthy();
    expect(within(result).getByRole('button', { name: 'Ajustar' })).toBeTruthy();
  });

  it('[RF-ALI-MACRO-010] C02 Usar a sugestão', async () => {
    const h = await renderFoods('/diary/targets/suggest', { state: marina() });
    await screen.findByRole('radio', { name: /^Perder peso/ });
    type(/^Peso alvo/, '68');
    await waitFor(async () => expect(within(await panel()).getByText('1.800')).toBeTruthy());
    await click('Usar esta meta');
    await waitFor(() => expect(h.calls.setMemberMacroTargets).toHaveBeenCalled());
    // The weight goal goes to the health area first, named as the health area names it (DIV-231), then the target as a new version with origin "suggested".
    expect(h.calls.writeSuggestionHealth.mock.calls[0]![2]).toEqual({ weightGoal: { initialKg: 72, targetKg: 68, title: 'Chegar a 68 kg' } });
    expect(h.calls.setMemberMacroTargets.mock.calls[0]![2]).toMatchObject({ kcal: 1800, mode: 'percent', origin: 'suggested' });
    expect(h.state.diary.health['marina']!.goalTargetKg).toBe(68);
  });

  it('[RF-ALI-MACRO-010] C03 Objetivo de peso já existe', async () => {
    await renderFoods('/diary/targets/suggest');
    // Guilherme has the active goal "Chegar a 78 kg" at 80 kg: the screen brings "Perder peso" and asks no weight.
    expect(((await screen.findByRole('radio', { name: /^Perder peso/ })) as HTMLInputElement).checked).toBe(true);
    expect(screen.queryByLabelText(/^Peso alvo/)).toBeNull();
    expect(screen.queryByLabelText(/^Peso atual/)).toBeNull();
    // The target of the goal is on the screen (DIV-232).
    expect(screen.getByText('Seu objetivo de peso: “Chegar a 78 kg”.')).toBeTruthy();
    await waitFor(async () => expect(within(await panel()).getByText('2.200')).toBeTruthy());
  });

  it('[RF-ALI-MACRO-010] C03 Objetivo de peso já existe, com o nome que o membro deu', async () => {
    const state = createFakeFoodsState();
    state.diary.health['guilherme']!.goalTitle = 'Voltar aos 78 kg';
    await renderFoods('/diary/targets/suggest', { state });
    await screen.findByRole('radio', { name: /^Perder peso/ });
    // The saved name, not the default one built from the target (review of PR 352, option B: read from the health goal query).
    expect(await screen.findByText('Seu objetivo de peso: “Voltar aos 78 kg”.')).toBeTruthy();
  });

  it('[RF-ALI-MACRO-010] C04 Gasto em repouso informado', async () => {
    const state = createFakeFoodsState();
    state.diary.health['guilherme']!.profile = { sex: null, birthDate: null, heightCm: null, activityLevel: 'moderate', restingKcal: null };
    await renderFoods('/diary/targets/suggest', { state });
    await screen.findByRole('radio', { name: /^Manter peso/ });
    choose('Manter peso');
    choose('Informar meu gasto em repouso');
    type(/^Gasto em repouso \(kcal/, '1750');
    await waitFor(async () => expect(within(await panel()).getByText('2.710')).toBeTruthy());
    expect(screen.queryByLabelText(/^Altura/)).toBeNull();
  });

  it('[RF-ALI-MACRO-010] C05 Ritmos aceitos', async () => {
    await renderFoods('/diary/targets/suggest');
    const pace = (await screen.findByRole('combobox', { name: /^Ritmo por semana/ })) as HTMLSelectElement;
    expect([...pace.options].map((o) => o.text)).toEqual(['0,5% do peso · 0,4 kg', '0,75% do peso · 0,6 kg', '1% do peso · 0,8 kg']);
    expect(pace.value).toBe('0.5');
    expect(screen.getByText('0,5% do peso por semana é o ritmo recomendado.')).toBeTruthy();
  });

  it('[RF-ALI-MACRO-010] C06 Manter o peso', async () => {
    await renderFoods('/diary/targets/suggest');
    await screen.findByRole('radio', { name: /^Manter peso/ });
    choose('Manter peso');
    expect(screen.queryByRole('combobox', { name: /^Ritmo por semana/ })).toBeNull();
    const result = await panel();
    await waitFor(() => expect(within(result).getByText('2.640')).toBeTruthy());
    expect(within(result).getByText('Gasto estimado 2.640 kcal por dia (1.703 em repouso × 1,55, moderado)')).toBeTruthy();
  });

  it('[RF-ALI-MACRO-010] C07 Piso de segurança', async () => {
    const state = marina();
    state.diary.health['marina']!.profile = { sex: 'female', birthDate: '1991-03-20', heightCm: 150, activityLevel: 'sedentary', restingKcal: null };
    state.diary.health['marina']!.weights = [{ date: '2026-12-05', createdAt: '2026-12-05T08:00:00-03:00', kg: 50 }];
    await renderFoods('/diary/targets/suggest', { state });
    await screen.findByRole('radio', { name: /^Perder peso/ });
    type(/^Peso alvo/, '45');
    pick(/^Ritmo por semana/, '1');
    const result = await panel();
    await waitFor(() => expect(within(result).getByText('1.200')).toBeTruthy());
    expect(within(result).getByText('O app não sugere menos que 1.200 kcal por dia. Com um ritmo menor, a conta fica acima desse piso.')).toBeTruthy();
  });

  it('[RF-ALI-MACRO-010] C08 Falta altura, sexo ou idade', async () => {
    const state = marina();
    state.diary.health['marina']!.profile.heightCm = null;
    await renderFoods('/diary/targets/suggest', { state });
    await screen.findByRole('radio', { name: /^Perder peso/ });
    type(/^Peso alvo/, '68');
    expect(await screen.findByLabelText(/^Altura/)).toBeTruthy();
    expect(screen.getByText(/O que você informar aqui fica no seu perfil de saúde/)).toBeTruthy();
    expect(screen.getByText('Sem esses dados, o cálculo não é feito. A meta manual continua disponível.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Usar esta meta' }) as HTMLButtonElement).disabled).toBe(true);
    type(/^Altura/, '165');
    await waitFor(async () => expect(within(await panel()).getByText('1.800')).toBeTruthy());
  });

  it('[RF-ALI-MACRO-010] C09 Dependente', async () => {
    await renderFoods('/diary/targets?member=lia');
    await screen.findByText('Meta da Lia. Todo adulto da família é responsável por ela. O My Family Pal não substitui a orientação de um pediatra ou nutricionista.', { exact: false });
    expect(screen.queryByText('Calcular uma meta sugerida')).toBeNull();
    expect(screen.queryByText('Calcular uma sugestão')).toBeNull();
  });

  it('[RF-ALI-MACRO-010] C09 Dependente com conta não vê a sugestão na própria meta (RN-ALI-MACRO-004)', async () => {
    const state = createFakeFoodsState('dependent');
    state.diary.targets.lia = { targets: createFakeFoodsState().diary.targets.guilherme!.targets!, history: [] };
    await renderFoods('/diary/targets', { state });
    expect(await screen.findByText('Alterar a meta')).toBeTruthy();
    expect(screen.queryByText('Calcular uma meta sugerida')).toBeNull();
  });
});

describe('RF-ALI-MACRO-012 Avisar quando a meta sugerida ficou antiga', () => {
  it('[RF-ALI-MACRO-012] C01 Peso mudou', async () => {
    const h = await renderFoods('/diary/targets', { persona: 'staleTarget' });
    expect(await screen.findByText('Sua meta sugerida usou o peso de 20 nov (84 kg). Hoje o registro é 81,4 kg. Quer recalcular?')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Recalcular' }).getAttribute('href')).toBe('/diary/targets/suggest');
    // The target never changes by itself; "Manter" hides the notice.
    expect(screen.getByText('2.200')).toBeTruthy();
    await click('Manter');
    expect(screen.queryByText(/Quer recalcular\?/)).toBeNull();
    expect(h.calls.setMemberMacroTargets).not.toHaveBeenCalled();
  });

  it('[RF-ALI-MACRO-012] C01 Peso registrado depois que a tela já leu a meta', async () => {
    // The target screen read the target, then a new weight arrives from the health area (DIV-233): opening the screen
    // again shows the notice at once, even while the read of a few seconds ago is still fresh (30 s, as in the app).
    const state = createFakeFoodsState('staleTarget');
    const health = state.diary.health['guilherme']!;
    health.weights = health.weights.filter((w) => w.kg === 84);
    await renderFoods('/diary/targets', { state, staleTime: 30_000 });
    await screen.findByText('2.200');
    expect(screen.queryByText(/Quer recalcular\?/)).toBeNull();
    health.weights = [...health.weights, { date: '2026-12-12', createdAt: '2026-12-12T09:00:00-03:00', kg: 82 }];
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    fireEvent.click(await screen.findByRole('link', { name: /^(Definir|Ajustar) meta$/ }));
    expect(await screen.findByText('Sua meta sugerida usou o peso de 20 nov (84 kg). Hoje o registro é 82 kg. Quer recalcular?', {}, { timeout: 3000 })).toBeTruthy();
  });

  it('[RF-ALI-MACRO-012] C02 Meta manual', async () => {
    const state = createFakeFoodsState('staleTarget');
    state.diary.targets['guilherme']!.targets = { ...state.diary.targets['guilherme']!.targets!, origin: 'manual' };
    state.diary.targets['guilherme']!.history[0] = { ...state.diary.targets['guilherme']!.history[0]!, targets: state.diary.targets['guilherme']!.targets! };
    await renderFoods('/diary/targets', { state });
    await screen.findByText('2.200');
    expect(screen.queryByText(/Quer recalcular\?/)).toBeNull();
  });
});
