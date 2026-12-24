// Journey 13 of module 03 — Loads in pounds. Black box against the real dev environment (ADR-0066): an empty test account
// changes the units to "Imperial (EUA)" in Preferências, logs a set of 135 lb, saves, and finds 135 lb in the session, the
// summary and the history; back to kilograms, the same set reads as the kilograms the service kept. Nothing is mocked or
// intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-EXECUCAO-013 · C02 Registrar em libras
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const freeWorkout = (page) => page.getByRole('list', { name: 'Treinos livres' }).getByRole('link').filter({ hasText: 'Peito' });
const SETTLED = { timeout: 20_000 };
const PERSON = 'Lena Teste';
const EXERCISE = 'Supino reto com barra';

/** In Preferências, picks the system of units and waits for the row to say it. */
const pickUnits = async (page, name, summary) => {
  await page.getByRole('button', { name: /^Unidades/ }).click();
  await dialog(page).getByRole('radio', { name }).check({ force: true });
  await dialog(page).getByRole('button', { name: 'Fechar' }).click();
  await expect(page.getByRole('button', { name: /^Unidades/ })).toContainText(summary, SETTLED);
};

const sessions = (page) => page.getByRole('list', { name: 'Sessões' }).getByRole('listitem');

/** The history of the exercise, from Treinos through the library. */
const openHistory = async (page) => {
  await page.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
  await search(page).fill(EXERCISE);
  await main(page).getByRole('link', { name: new RegExp(`^${EXERCISE}`) }).first().click();
  await expect(title(page, EXERCISE)).toBeVisible();
  await page.getByRole('region', { name: 'Sua última vez' }).getByRole('link', { name: 'Ver histórico' }).click();
  await expect(sessions(page)).toHaveCount(1, SETTLED);
};

test('[RF-SAU-EXECUCAO-013] 13 carga em libras', async ({ page, env, accounts }) => {
  test.setTimeout(300_000);
  page.setDefaultTimeout(30_000);
  const account = await accounts.create(PERSON);

  await test.step('pré-voo: conta vazia com a família e um treino com o supino', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await page.getByRole('button', { name: 'Novo treino' }).click();
    await dialog(page).getByRole('textbox', { name: 'Nome do treino' }).fill('Peito');
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await search(page).fill(EXERCISE);
    await tick(page.getByRole('checkbox', { name: `Escolher ${EXERCISE}`, exact: true }));
    await page.getByRole('button', { name: /^Adicionar 1/ }).click();
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(freeWorkout(page)).toBeVisible(SETTLED);
  });

  await test.step('Preferências: unidades em Imperial (EUA)', async () => {
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await main(page).getByRole('link', { name: new RegExp(`${PERSON}.*você`) }).first().click();
    await page.getByRole('link', { name: /^Preferências/ }).click();
    await pickUnits(page, /^Imperial \(EUA\)/, 'Imperial (EUA) (lb, in, oz)');
  });

  await test.step('135 lb na série 1: a execução e o resumo mostram 135 lb', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await freeWorkout(page).click();
    await page.getByRole('button', { name: 'Iniciar este treino' }).click();
    await expect(title(page, EXERCISE)).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'lb' })).toBeVisible();
    await page.getByRole('textbox', { name: 'Carga da série 1' }).fill('135');
    await page.getByRole('button', { name: 'Registrar série 1' }).click();
    await expect(page.getByRole('button', { name: 'Corrigir série 1' })).toBeVisible();
    await expect(page.getByRole('row').filter({ has: page.getByRole('button', { name: 'Corrigir série 1' }) })).toContainText('135');
    await page.getByRole('button', { name: 'Última página: resumo do treino' }).first().click();
    const summary = page.getByRole('region', { name: 'Resumo do treino' });
    await expect(summary).toContainText('135 lb × 12');
    await summary.getByRole('button', { name: 'Salvar treino' }).click();
    await page.getByRole('button', { name: 'Salvar assim' }).click();
    // Without a plan there is no next workout to announce: the workout itself says it was done today.
    await expect(freeWorkout(page)).toContainText('hoje', SETTLED);
  });

  await test.step('o histórico mostra 135 lb', async () => {
    await openHistory(page);
    await expect(sessions(page).first()).toContainText('135 × 12');
  });

  await test.step('de volta ao Internacional, a mesma série aparece com os 61,23 kg que o serviço guardou', async () => {
    // Each destination opens where it was left: Família in Preferências, Saúde in the history.
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await pickUnits(page, /^Internacional/, 'Internacional (kg, cm, g)');
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await expect(sessions(page).first()).toContainText(/61,2\d? × 12/, SETTLED);
  });
});
