// Journey 14 of module 03 — The training defaults. Black box against the real dev environment (ADR-0066): one empty test
// account builds a workout with the defaults of the app, changes them in Preferências and builds another one. Nothing is
// mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-TREINO-019 · C02 Exercício por tempo; C03 Sem preferência; C06 Valor fora do limite; C08 Exercício com
//                       cronômetro
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
const dayExercise = (page, name) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem').filter({ has: page.getByText(name, { exact: true }) });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const SETTLED = { timeout: 20_000 };

const pick = async (page, names) => {
  for (const name of names) {
    await search(page).fill(name);
    await tick(page.getByRole('checkbox', { name: new RegExp(`^Escolher ${name}$`) }));
  }
  await page.getByRole('button', { name: new RegExp(`^Adicionar ${names.length}`) }).click();
};

test('[RF-SAU-TREINO-019] 14 padrões de treino', async ({ page, env, accounts }) => {
  test.setTimeout(240_000);
  page.setDefaultTimeout(30_000);
  const account = await accounts.create('Ana Teste');

  await test.step('pré-voo: conta vazia com a família', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await button(page, 'Aceitar e criar conta').click();
    await button(page, 'Criar família').click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  });

  await test.step('sem mudar os padrões, entra com 3 × 12, ou 3 × 60 s por tempo, e descanso de 1:30 (TREINO-019 C03)', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await button(page, 'Novo treino').click();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await pick(page, ['Supino reto com barra', 'Prancha']);
    await expect(dayExercise(page, 'Supino reto com barra')).toContainText('3 × 12');
    await expect(dayExercise(page, 'Prancha')).toContainText('3 × 60 s');
    await button(page, 'Ações de Prancha').click();
    await dialog(page).getByRole('button', { name: /Editar séries e descanso/ }).click();
    await expect(dialog(page).getByRole('textbox', { name: 'Descanso entre séries' })).toHaveValue('1:30');
    await dialog(page).getByRole('button', { name: 'Pronto' }).click();
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill('Sem preferência');
    await button(page, 'Salvar').click();
    await expect(workouts(page).filter({ hasText: 'Sem preferência' })).toBeVisible(SETTLED);
  });

  await test.step('padrões de treino: 25 séries não salva; 4 séries e 45 s por tempo salvam (TREINO-019 C06)', async () => {
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: /Conta Google ·|\(você\)/ }).first().click();
    await page.getByRole('link', { name: /^Preferências/ }).click();
    const row = main(page).getByRole('button', { name: /^Padrões de treino/ });
    await expect(row).toContainText('3 × 12 · 3 × 60 s por tempo · descanso 1:30');
    await row.click();
    const sheet = page.getByRole('dialog', { name: 'Padrões de treino' });
    await sheet.getByRole('textbox', { name: 'Séries', exact: true }).fill('25');
    await sheet.getByRole('button', { name: 'Salvar' }).click();
    await expect(sheet.getByText('Use de 1 a 20 séries.')).toBeVisible();
    await expect(row).toContainText('3 × 12 · 3 × 60 s por tempo · descanso 1:30');
    await sheet.getByRole('textbox', { name: 'Séries', exact: true }).fill('4');
    await sheet.getByRole('textbox', { name: /^Tempo por série/ }).fill('45');
    await sheet.getByRole('button', { name: 'Salvar' }).click();
    await expect(sheet).toHaveCount(0);
    await expect(row).toContainText('4 × 12 · 4 × 45 s por tempo · descanso 1:30');
  });

  await test.step('os próximos exercícios entram com os padrões; o de cronômetro, com 1 × 20:00 (TREINO-019 C02 e C08)', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await button(page, 'Novo treino').click();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await pick(page, ['Supino reto com barra', 'Prancha', 'Corrida']);
    await expect(dayExercise(page, 'Supino reto com barra')).toContainText('4 × 12');
    await expect(dayExercise(page, 'Prancha')).toContainText('4 × 45 s');
    await expect(dayExercise(page, 'Corrida')).toContainText('1 × 20:00');
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill('Treino por tempo');
    await button(page, 'Salvar').click();
    await expect(workouts(page).filter({ hasText: 'Treino por tempo' })).toBeVisible(SETTLED);
  });
});
