// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { click, renderFoods } from './harness.tsx';

afterEach(cleanup);

const field = (name: string | RegExp) => screen.getByRole('textbox', { name });
const set = (name: string | RegExp, value: string) => fireEvent.change(field(name), { target: { value } });
const saveButton = () => screen.getByRole('button', { name: 'Salvar' }) as HTMLButtonElement;
/** Guilherme without a target, so the edit opens empty in grams. */
const noTarget = () => {
  const state = createFakeFoodsState();
  state.diary.targets.guilherme = { targets: null, history: [] };
  return state;
};

describe('RF-ALI-MACRO-001 Definir a própria meta de macros', () => {
  it('[RF-ALI-MACRO-001] C01 Meta completa', async () => {
    const h = await renderFoods('/diary/targets/edit', { state: noTarget() });
    await screen.findByRole('button', { name: 'Salvar' });
    set(/^Proteína/, '160');
    set(/^Carboidrato/, '300');
    set(/^Gordura/, '70');
    expect(screen.getByText(/^Total: 2\.470 kcal/)).toBeTruthy();
    // RN-ALI-MACRO-004: the notice shows on the first definition (DIV-327).
    expect(screen.getByText('A meta é um ponto de partida e não substitui a orientação de um profissional de saúde.')).toBeTruthy();
    await click('Salvar');
    await waitFor(() => expect(h.calls.setMemberMacroTargets).toHaveBeenCalled());
    expect(h.calls.setMemberMacroTargets.mock.calls[0]![2]).toMatchObject({ mode: 'grams', proteinG: 160, carbsG: 300, fatG: 70 });
    expect(await screen.findByText('2.470')).toBeTruthy();
  });

  it('[RF-ALI-MACRO-001] C02 Meta parcial', async () => {
    const h = await renderFoods('/diary/targets/edit', { state: noTarget() });
    await screen.findByRole('button', { name: 'Salvar' });
    set(/^Proteína/, '160');
    await click('Salvar');
    await waitFor(() => expect(h.calls.setMemberMacroTargets).toHaveBeenCalled());
    expect(h.calls.setMemberMacroTargets.mock.calls[0]![2]).toMatchObject({ proteinG: 160, carbsG: null, fatG: null, kcal: null });
    await screen.findByText('Meta diária');
    expect(screen.queryByText('kcal', { selector: '.mfp-nutri-big small' })).toBeNull();
  });

  it('[RF-ALI-MACRO-001] C03 Valor inválido', async () => {
    const h = await renderFoods('/diary/targets/edit', { state: noTarget() });
    await click('Salvar');
    expect(await screen.findByText('Preencha pelo menos um macro.')).toBeTruthy();
    set(/^Proteína/, '-5');
    await click('Salvar');
    expect(await screen.findByText(/^Use gramas inteiros/)).toBeTruthy();
    expect(h.calls.setMemberMacroTargets).not.toHaveBeenCalled();
  });
});

describe('RF-ALI-MACRO-002 Definir a meta de macros de um dependente', () => {
  it('[RF-ALI-MACRO-002] C01 Responsável define a meta', async () => {
    const h = await renderFoods('/diary/targets/edit?member=lia');
    expect(await screen.findByText(/^Meta da Lia\./)).toBeTruthy();
    set(/^Proteína/, '30');
    await click('Salvar');
    await waitFor(() => expect(h.calls.setMemberMacroTargets).toHaveBeenCalled());
    expect(h.calls.setMemberMacroTargets.mock.calls[0]!.slice(1, 3)).toMatchObject(['lia', { proteinG: 30 }]);
  });

  it('[RF-ALI-MACRO-002] C01 a meta salva aparece logo, antes da projeção (DIV-214)', async () => {
    // The read side lags: every read still has no target for Lia.
    await renderFoods('/diary/targets/edit?member=lia', {
      gateway: { getMemberMacroTargets: async () => ({ targets: null, staleSuggestion: false, history: [] }) },
    });
    await screen.findByText(/^Meta da Lia\./);
    set(/^Proteína/, '30');
    await click('Salvar');
    expect(await screen.findByText('30 g')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Definir em gramas' })).toBeNull();
  });

  it('[RF-ALI-MACRO-002] C01 só com proteína não mostra calorias derivadas e lembra que o app não sugere meta de dependente (RN-ALI-MACRO-002, -004, DIV-325)', async () => {
    await renderFoods('/diary/targets/edit?member=lia');
    await screen.findByText(/^Meta da Lia\./);
    set(/^Proteína/, '30');
    expect(screen.queryByText(/^Total:/)).toBeNull();
    expect(screen.getByText(/^Para dependentes o app não calcula sugestão/)).toBeTruthy();
    set(/^Carboidrato/, '100');
    set(/^Gordura/, '20');
    expect(screen.getByText(/^Total: 700 kcal/)).toBeTruthy();
  });

  it('[RF-ALI-MACRO-002] C02 Outro adulto da família', async () => {
    await renderFoods('/diary/targets?member=lia');
    expect(await screen.findByText(/^Meta da Lia\. Todo adulto da família é responsável por ela/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Definir em gramas' })).toBeTruthy();
  });

  it('quem é responsável vê quem alterou a meta do dependente e quando; a de outro adulto segue sem a linha (DIV-1340)', async () => {
    const state = createFakeFoodsState();
    const targets = state.diary.targets.guilherme!.targets!;
    const history = [{ targets, changedBy: 'marina', changedAt: '2026-11-20T16:10:00-03:00' }];
    state.diary.targets.lia = { targets, history };
    state.diary.targets.marina = { targets, history };
    await renderFoods('/diary/targets?member=lia', { state });
    expect(await screen.findByText('Última alteração: 20 nov · Marina')).toBeTruthy();
    cleanup();
    await renderFoods('/diary/targets?member=marina', { state });
    await screen.findByText('Meta diária');
    expect(screen.queryByText(/^Última alteração/)).toBeNull();
  });

  it('[RF-ALI-MACRO-002] C03 Dependente com conta vinculada', async () => {
    const h = await renderFoods('/diary/targets/edit', { persona: 'dependent' });
    await screen.findByRole('button', { name: 'Salvar' });
    set(/^Proteína/, '35');
    await click('Salvar');
    await waitFor(() => expect(h.calls.setMemberMacroTargets).toHaveBeenCalled());
    expect(h.calls.setMemberMacroTargets.mock.calls[0]![1]).toBe('lia');
    expect(await screen.findByText(/^Última alteração: .* · você$/)).toBeTruthy();
  });
});

describe('RF-ALI-MACRO-003 Ver meta de macros', () => {
  it('[RF-ALI-MACRO-003] C01 Ver a própria meta', async () => {
    await renderFoods('/diary/targets');
    expect(await screen.findByText('2.200')).toBeTruthy();
    expect(screen.getByText('248 g')).toBeTruthy();
    // A suggested target says when and from which weight goal (prototype MetaNutricional `ver`).
    expect(screen.getByText("Definida por calorias e %. Sugerida em 20 nov a partir do objetivo “Chegar a 78 kg”.")).toBeTruthy();
  });

  it('[RF-ALI-MACRO-003] C02 Sem meta', async () => {
    await renderFoods('/diary/targets', { state: noTarget() });
    expect(await screen.findByRole('heading', { name: 'Você ainda não tem meta' })).toBeTruthy();
    expect(screen.getByText(/o cardápio calcula as suas porções/)).toBeTruthy();
  });
});

describe('RF-ALI-MACRO-004 Alterar meta de macros', () => {
  it('[RF-ALI-MACRO-004] C01 Alteração', async () => {
    const h = await renderFoods('/diary/targets/edit?member=marina');
    await screen.findByRole('button', { name: 'Salvar' });
    expect((field(/^Proteína/) as HTMLInputElement).value).toBe('110');
    set(/^Proteína/, '120');
    await click('Salvar');
    await waitFor(() => expect(h.calls.setMemberMacroTargets).toHaveBeenCalled());
    expect(h.calls.setMemberMacroTargets.mock.calls[0]!.slice(1, 3)).toMatchObject(['marina', { proteinG: 120, carbsG: 200, fatG: 62 }]);
  });
});

describe('RF-ALI-MACRO-005 Remover meta de macros', () => {
  it('[RF-ALI-MACRO-005] C01 Remoção', async () => {
    // The owner removes their own target (prototype MetaNutricional `ver` and `remover`).
    const h = await renderFoods('/diary/targets');
    await click('Remover a meta');
    const dialog = await screen.findByRole('alertdialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Remover' }));
    await waitFor(() => expect(h.calls.deleteMemberMacroTargets).toHaveBeenCalledWith('familia-guilherme', 'guilherme'));
    expect(await screen.findByText('Meta removida.')).toBeTruthy();
  });
});

describe('RF-ALI-MACRO-008 Histórico de alterações da meta', () => {
  it('[RF-ALI-MACRO-008] C01 Histórico', async () => {
    await renderFoods('/diary/targets');
    fireEvent.click(await screen.findByRole('link', { name: 'Histórico de alterações' }));
    expect(await screen.findByRole('heading', { name: 'Histórico da meta', level: 1 })).toBeTruthy();
    const items = await screen.findAllByRole('listitem');
    expect(items.length).toBeGreaterThanOrEqual(2);
    expect(items[0]!.textContent).toContain('2.200 kcal · 45/25/30');
    // The target was created in grams (prototype, state `historico`).
    expect(items.at(-1)!.textContent).toContain('Meta criada: 250 g C · 120 g P · 80 g G');
  });
});

describe('RF-ALI-MACRO-009 Definir a meta por calorias e distribuição em %', () => {
  it('[RF-ALI-MACRO-009] C01 Meta por calorias', async () => {
    const h = await renderFoods('/diary/targets/edit?member=marina');
    await screen.findByRole('button', { name: 'Salvar' });
    fireEvent.click(screen.getByRole('radio', { name: 'Calorias e %' }));
    set(/^Calorias por dia/, '2000');
    set(/^Carboidrato/, '50');
    set(/^Proteína/, '20');
    set(/^Gordura/, '30');
    expect(screen.getByText('Soma 100%. Em gramas: 250 g · 100 g · 67 g.')).toBeTruthy();
    await click('Salvar');
    await waitFor(() => expect(h.calls.setMemberMacroTargets).toHaveBeenCalled());
    expect(h.calls.setMemberMacroTargets.mock.calls[0]![2]).toMatchObject({ mode: 'percent', kcal: 2000, carbsG: 250, proteinG: 100, fatG: 67, percent: { carbs: 50, protein: 20, fat: 30 } });
  });

  it('[RF-ALI-MACRO-009] C02 Soma diferente de 100%', async () => {
    await renderFoods('/diary/targets/edit');
    await screen.findByRole('button', { name: 'Salvar' });
    set(/^Carboidrato/, '50');
    set(/^Proteína/, '25');
    set(/^Gordura/, '30');
    expect(screen.getByText('Ajuste para somar 100%')).toBeTruthy();
    expect(screen.getByRole('img', { name: /^105%\. Carboidrato 50%/ })).toBeTruthy();
    expect(screen.getByText('105%')).toBeTruthy();
    expect(saveButton().disabled).toBe(true);
  });

  it('[RF-ALI-MACRO-009] C03 Mudar só as calorias', async () => {
    await renderFoods('/diary/targets/edit');
    await screen.findByRole('button', { name: 'Salvar' });
    set(/^Calorias por dia/, '1800');
    expect((field(/^Carboidrato/) as HTMLInputElement).value).toBe('45');
    expect(screen.getByText('Soma 100%. Em gramas: 203 g · 113 g · 60 g.')).toBeTruthy();
  });

  it('[RF-ALI-MACRO-009] C04 Trocar de modo', async () => {
    await renderFoods('/diary/targets/edit');
    await screen.findByRole('button', { name: 'Salvar' });
    fireEvent.click(screen.getByRole('radio', { name: 'Gramas' }));
    expect((field(/^Carboidrato/) as HTMLInputElement).value).toBe('248');
    expect((field(/^Proteína/) as HTMLInputElement).value).toBe('138');
    expect((field(/^Gordura/) as HTMLInputElement).value).toBe('73');
  });
});

describe('RF-ALI-MACRO-011 Restaurar a distribuição padrão', () => {
  /** What the three fields show, in the order of the screen. */
  const shown = () => [/^Carboidrato/, /^Proteína/, /^Gordura/].map((label) => (field(label) as HTMLInputElement).value);

  it('[RF-ALI-MACRO-011] C01 Restaurar', async () => {
    // Guilherme is losing weight, so his split is the one of that goal, not the one of keeping it (RN-ALI-MACRO-012).
    await renderFoods('/diary/targets/edit');
    await screen.findByRole('button', { name: 'Salvar' });
    const kcal = (field('Calorias por dia') as HTMLInputElement).value;
    set(/^Carboidrato/, '40');
    set(/^Proteína/, '30');
    await click('Restaurar a distribuição do objetivo (45/25/30)');
    expect(shown()).toEqual(['45', '25', '30']);
    expect((field('Calorias por dia') as HTMLInputElement).value).toBe(kcal);
  });

  it('[RF-ALI-MACRO-011] C01 Restaurar: without a weight goal, the split is the one of "Manter peso"', async () => {
    const state = createFakeFoodsState();
    state.diary.health['guilherme']!.goalTargetKg = null;
    await renderFoods('/diary/targets/edit', { state });
    await screen.findByRole('button', { name: 'Salvar' });
    await click('Restaurar a distribuição do objetivo (50/20/30)');
    expect(shown()).toEqual(['50', '20', '30']);
  });

  it('[RF-ALI-MACRO-011] C02 Meta calculada', async () => {
    await renderFoods('/diary/targets/edit');
    await screen.findByRole('button', { name: 'Salvar' });
    set(/^Carboidrato/, '40');
    set(/^Proteína/, '30');
    await click(/^Restaurar a distribuição/);
    // Back on the goal's split, the restore offer goes away. The calories are still to come (DIV-1950).
    expect(screen.queryByRole('button', { name: /^Restaurar a distribuição/ })).toBeNull();
  });
});
