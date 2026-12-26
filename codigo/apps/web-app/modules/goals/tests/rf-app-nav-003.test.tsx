// @vitest-environment jsdom
// RF-APP-NAV-003 (RN-APP-NAV-004): what was filled in the forms of Saúde is still there after visiting another
// destination (DIV-160). The shell goes back to the same address; here the screen is drawn again.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderGoals } from './harness.tsx';
import { click, type } from './steps.ts';

afterEach(cleanup);
const comeBack = (path: string) => {
  cleanup();
  return renderGoals(path, { keepDrafts: true });
};
const field = async (label: string) => (await screen.findByLabelText(label)) as HTMLInputElement;

describe('RF-APP-NAV-003 Trocar de destino sem perder o lugar: formulários de Saúde', () => {
  const startGoal = async () => {
    await renderGoals('/goals/new');
    await click('Continuar');
    await field('Alvo');
    type('Alvo', '78');
    type('Nome do objetivo', 'Correr 5 km');
  };

  it('[RF-APP-NAV-003] RN-APP-NAV-004 "Novo objetivo" volta no mesmo passo, com o que foi digitado', async () => {
    await startGoal();
    expect(JSON.stringify({ ...sessionStorage, ...localStorage })).not.toContain('Correr 5 km');
    await comeBack('/goals/new');
    expect((await field('Alvo')).value).toBe('78');
    expect((await field('Nome do objetivo')).value).toBe('Correr 5 km');
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 voltar aos Objetivos e salvar encerram o rascunho', async () => {
    await startGoal();
    await comeBack('/goals');
    await screen.findByRole('heading', { name: 'Objetivos' });
    await comeBack('/goals/new');
    expect(await screen.findByRole('button', { name: 'Continuar' })).toBeTruthy();
    expect(screen.queryByLabelText('Alvo')).toBeNull();
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 "Editar objetivo" volta com o que foi mudado, e só no mesmo objetivo', async () => {
    await renderGoals('/goals/g-weight/edit');
    const saved = (await field('Nome do objetivo')).value;
    type('Nome do objetivo', 'Peso de maio');
    await comeBack('/goals/g-weight/edit');
    await waitFor(async () => expect((await field('Nome do objetivo')).value).toBe('Peso de maio'));
    await click('Salvar');
    await screen.findAllByText('Peso de maio');
    await comeBack('/goals/g-weight/edit');
    expect((await field('Nome do objetivo')).value).toBe(saved);
  });

  it('[RF-APP-NAV-003] RN-APP-NAV-004 "Nova avaliação" volta com as medidas digitadas', async () => {
    await renderGoals('/measurements/assessment');
    await click('Continuar');
    const first = (await screen.findAllByRole('textbox'))[0] as HTMLInputElement;
    const id = first.id;
    type(document.querySelector(`label[for="${id}"]`)!.textContent!, '12');
    await comeBack('/measurements/assessment');
    await waitFor(() => expect((document.getElementById(id) as HTMLInputElement | null)?.value).toBe('12'));
  });
});
