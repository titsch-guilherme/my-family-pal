// @vitest-environment jsdom
// RF-APP-NAV-003 (RN-APP-NAV-004): what was filled in the food forms is still there after visiting another destination
// (DIV-160). The shell goes back to the same address; here the screen is drawn again.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);
const comeBack = async (path: string) => {
  cleanup();
  return renderFoods(path, { keepDrafts: true });
};
const field = (label: string | RegExp) => screen.getByLabelText(label) as HTMLInputElement;

describe('RF-APP-NAV-003 Trocar de destino sem perder o lugar: formulários de alimento', () => {
  it('[RF-APP-NAV-003] RN-APP-NAV-004 "Novo alimento" volta com o que foi digitado, só na memória', async () => {
    await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Granola da casa');
    type('Calorias', '410');
    expect(JSON.stringify({ ...sessionStorage, ...localStorage })).not.toContain('Granola da casa');
    await comeBack('/foods/new');
    await formReady();
    expect(field('Nome').value).toBe('Granola da casa');
    expect(field('Calorias').value).toBe('410');
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 pelos ingredientes também volta, no mesmo modo, e trocar o modo não perde nada', async () => {
    await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Vitamina');
    fireEvent.click(screen.getByText('Pelos ingredientes'));
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type(/^Nome da porção/, 'copo');
    await comeBack('/foods/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    expect(field('Nome').value).toBe('Vitamina');
    expect(field(/^Nome da porção/).value).toBe('copo');
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 "Voltar", a lista de alimentos e salvar encerram o rascunho', async () => {
    await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Granola da casa');
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    await heading('Alimentos');
    await comeBack('/foods/new');
    await formReady();
    expect(field('Nome').value).toBe('');

    type('Nome', 'Granola da casa');
    for (const [label, value] of [['Calorias', '410'], ['Carboidrato', '60'], ['Proteína', '10'], ['Gordura', '12']] as const) type(label, value);
    await click('Salvar');
    await heading('Alimentos');
    await comeBack('/foods/new');
    await formReady();
    expect(field('Nome').value).toBe('');
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 "Editar alimento" volta com o que foi mudado, e só no mesmo endereço', async () => {
    await renderFoods('/foods/alimento-granola-caseira/edit');
    await formReady();
    type('Nome', 'Granola de forno');
    await comeBack('/foods/new');
    await formReady();
    expect(field('Nome').value).toBe('');
    await comeBack('/foods/alimento-granola-caseira/edit');
    await waitFor(() => expect(field('Nome').value).toBe('Granola de forno'));
  });
});
