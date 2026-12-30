// Journey 13 — The warnings of the weekly menu, stacked and closed (module 02, nutrition). Black box against the real
// dev environment (ADR-0066): Ana creates the family and invites Bruno, sets a target one food cannot reach and
// generates the menu; she closes a warning, which stays closed for her and open for Bruno, until he adjusts a meal. Then
// she sets a target with the split of that food: the draft says the target changed, and generating again meets it.
// Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-CARDAPIO-009 · C04 Vários avisos viram um; C05 Dispensar um aviso; C06 O aviso dispensado volta quando o
//                         cardápio muda
//   RF-ALI-CARDAPIO-003 · C01 Cobertura do dia (the seal of a target met)
//   RF-ALI-MACRO-004    · C02 Rascunho avisa que a meta mudou
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';
import { fillTargets } from '../../support/nutrition.mjs';

const FOOD = 'Bolo de fubá';
const TARGET = /Meta de \S+ de Ana Teste não atendida/;
const SETTLED = { timeout: 20_000 };
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const warnings = (page) => main(page).getByRole('status').filter({ has: page.getByRole('button', { name: 'Fechar aviso' }) });
const targetWarning = (page) => warnings(page).filter({ hasText: TARGET });
const targetChanged = (page) => main(page).getByRole('status').filter({ hasText: /A meta de Ana Teste mudou/ });
const more = (page) => main(page).getByRole('button', { name: /^Mais \d+ avisos?$/ });

const openMenu = async (page, env) => {
  await page.goto(`${env.appUrl}menu`);
  await expect(main(page)).toContainText('· rascunho', SETTLED);
  await expect(warnings(page).first()).toBeVisible(SETTLED);
};
/** Opens the stack; what is left can be a single warning, which has no button. */
const openStack = async (page) => {
  if (await more(page).count()) await more(page).click();
};

test('[RF-ALI-CARDAPIO-003][RF-ALI-CARDAPIO-009][RF-ALI-MACRO-004] 13 avisos do cardápio', async ({ page, env, accounts, browser }) => {
  test.setTimeout(600_000);
  const ana = await accounts.create('Ana Teste');
  const adult = await accounts.create('Bruno Teste');
  const brunoContext = await browser.newContext({ locale: 'pt-BR' });
  const bruno = await brunoContext.newPage();
  for (const p of [page, bruno]) p.setDefaultTimeout(30_000);

  await test.step('pré-voo: Ana cria a família e convida o Bruno, que aceita', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, ana);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Bruno');
    await page.getByRole('button', { name: 'Compartilhar convite' }).click();
    const field = dialog(page).getByRole('textbox', { name: 'Link do convite' });
    await expect(field).toHaveValue(/\/invite\//);
    const token = new URL(await field.inputValue()).pathname.split('/').pop();
    await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
    await bruno.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${token}?accept=1`)}`);
    await signInWithPassword(bruno, adult);
    await expect(bruno).not.toHaveURL(/\/(invite|auth)\//, SETTLED);
    await bruno.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  });

  await test.step('Ana marca um alimento em todas as refeições, define uma meta que ele não alcança e gera o cardápio', async () => {
    await page.goto(`${env.appUrl}foods/new`);
    await page.getByLabel('Nome', { exact: true }).fill(FOOD);
    for (const [label, amount] of [['Carboidrato', 50], ['Proteína', 2], ['Gordura', 5]]) await page.getByLabel(label, { exact: true }).fill(String(amount));
    await page.getByRole('button', { name: 'Salvar' }).click();
    await main(page).getByRole('link', { name: new RegExp(`^${FOOD} `) }).click();
    await page.getByRole('region', { name: 'No cardápio' }).getByRole('button', { name: /Usar ao gerar o cardápio/ }).click();
    for (const group of ['Café da manhã', 'Almoço e jantar', 'Lanches']) await tick(page.getByRole('checkbox', { name: group }));
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Refeições do cardápio salvas.' })).toBeVisible();
    await page.goto(`${env.appUrl}diary/targets`);
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByLabel('Carboidrato').fill('200');
    await page.getByLabel('Proteína').fill('150');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Cardápio' }).click();
    await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    await expect(main(page)).toContainText('· rascunho');
  });

  let total = 0;
  await test.step('vários avisos: a tela abre com um só e "Mais N avisos"; abrir mostra todos e "Mostrar menos" recolhe (CARDAPIO-009 C04)', async () => {
    await expect(warnings(page)).toHaveCount(1);
    total = Number((await more(page).innerText()).match(/\d+/)[0]) + 1;
    expect(total).toBeGreaterThan(1);
    await more(page).click();
    await expect(warnings(page)).toHaveCount(total);
    await main(page).getByRole('button', { name: 'Mostrar menos' }).click();
    await expect(warnings(page)).toHaveCount(1);
  });

  await test.step('Ana fecha o aviso da meta: some para ela, também ao abrir de novo, e Bruno continua vendo (CARDAPIO-009 C05)', async () => {
    await more(page).click();
    const saved = page.waitForResponse((response) => response.url().endsWith('/DismissMenuWarnings'));
    await targetWarning(page).getByRole('button', { name: 'Fechar aviso' }).click();
    await expect(warnings(page)).toHaveCount(total - 1);
    expect((await saved).ok()).toBe(true);
    await openMenu(page, env);
    await openStack(page);
    await expect(warnings(page)).toHaveCount(total - 1);
    await expect(targetWarning(page)).toHaveCount(0);
    await openMenu(bruno, env);
    await openStack(bruno);
    await expect(targetWarning(bruno)).toBeVisible();
  });

  await test.step('Bruno ajusta uma refeição e o aviso volta para a Ana (CARDAPIO-009 C06)', async () => {
    await main(bruno).getByRole('article').first().getByRole('link', { name: /^Ajustar / }).click();
    const portion = bruno.getByRole('textbox', { name: 'Porção, em porções' });
    await expect(portion).toHaveValue(/\d/);
    // The portion arrives in two reads (cached, then fresh); typing before the second one is overwritten.
    await bruno.waitForLoadState('networkidle');
    await portion.fill('2');
    await bruno.getByRole('button', { name: 'Salvar' }).click();
    await expect(bruno.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
    await expect(async () => {
      await openMenu(page, env);
      await openStack(page);
      await expect(targetWarning(page)).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 60_000 });
  });

  await test.step('Ana muda a meta para a proporção do alimento: o rascunho avisa os dois adultos que a meta mudou (MACRO-004 C02)', async () => {
    await expect(targetChanged(page)).toHaveCount(0);
    await expect(main(page).getByText('Meta atendida')).toHaveCount(0);
    await page.goto(`${env.appUrl}diary/targets`);
    await main(page).getByRole('link', { name: 'Alterar a meta' }).click();
    // 50 : 2 : 5, the split of the food in every meal, so the calories and the three macros can all be met.
    await fillTargets(page, { carbs: 250, protein: 10, fat: 25 });
    for (const p of [page, bruno]) {
      await expect(async () => {
        await openMenu(p, env);
        await openStack(p);
        await expect(targetChanged(p)).toBeVisible({ timeout: 3_000 });
      }).toPass({ timeout: 60_000 });
    }
  });

  await test.step('gerar pelo aviso: ele sai e a cobertura da Ana ganha o selo "Meta atendida" (MACRO-004 C02, CARDAPIO-003 C01)', async () => {
    await targetChanged(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    const sheet = page.getByRole('dialog', { name: /^Gerar cardápio/ });
    await sheet.getByRole('button', { name: 'Gerar', exact: true }).click();
    await expect(sheet).toBeHidden(SETTLED);
    await expect(main(page).getByText('Meta atendida')).toBeVisible(SETTLED);
    await openStack(page);
    await expect(targetChanged(page)).toHaveCount(0);
    await page.reload();
    await expect(main(page).getByText('Meta atendida')).toBeVisible(SETTLED);
  });

  await brunoContext.close();
});
