// Journey 10 — Nutrition between the adults of a family and a dependent with an account (module 02). Black box against
// the real dev environment (ADR-0066): Ana creates the family with the dependent Theo and invites Bruno, an adult
// without the admin role; Bruno sees and records in Ana's diary, finds Theo in his selector and sets Theo's target;
// Theo links his own account and finds his diary, target and recipes limited to himself. Nothing is mocked.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-DIARIO-011 · C02 Adulto vê o diário de outro adulto; C03 Dependente com conta vê só o próprio; C04 Outro adulto da família
//   RF-ALI-DIARIO-009 · C03 Favoritos são da família
//   RF-ALI-MACRO-002  · C02 Outro adulto da família
//   RF-ALI-RECEITA-003 · C06 Sem permissão
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const meal = (page, name) => main(page).getByRole('article', { name });
const summary = (page) => page.getByRole('region', { name: 'Resumo do dia' });
const whoseGroup = (page) => main(page).getByRole('radiogroup', { name: 'De quem são os dados' });
const whose = (page, name) => whoseGroup(page).getByRole('radio', { name });
const members = (page) => page.getByRole('link', { name: /Conta Google ·|Menor de idade|Convite/ });
const tokenOf = (url) => new URL(url).pathname.split('/').pop();
const SETTLED = { timeout: 20_000 };

const shareLink = async (page, button) => {
  await page.getByRole('button', { name: button }).click();
  const field = dialog(page).getByRole('textbox', { name: 'Link do convite' });
  await expect(field).toHaveValue(/\/invite\//);
  const url = await field.inputValue();
  await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
  return url;
};

const signInTo = async (page, env, account, path) => {
  await page.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(path)}`);
  await signInWithPassword(page, account);
};

const openDiary = async (page) => {
  await nav(page).getByRole('link', { name: 'Alimentação', exact: true }).click();
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
};

/** Records quick calories in the lunch of the diary on screen and comes back to the diary. */
const quickLunch = async (page, description, kcal) => {
  await meal(page, 'Almoço').getByRole('link', { name: 'Adicionar' }).click();
  await page.getByRole('button', { name: 'Calorias rápidas' }).click();
  await page.getByLabel('Descrição (opcional)').fill(description);
  await page.getByLabel('Calorias', { exact: true }).fill(String(kcal));
  await page.getByRole('button', { name: 'Registrar' }).click();
  await expect(page.getByRole('status').filter({ hasText: `${description} registrado no almoço.` })).toBeVisible();
};

const lunchItem = (page, description, kcal) => meal(page, 'Almoço').getByRole('button', { name: new RegExp(`^${description}, .*${kcal} kcal$`) });

test('[RF-ALI-DIARIO-009][RF-ALI-DIARIO-011][RF-ALI-MACRO-002][RF-ALI-RECEITA-003] 10 outro adulto e dependente com conta', async ({ page, env, accounts, browser }) => {
  test.setTimeout(600_000);
  const admin = await accounts.create('Ana Teste');
  const adult = await accounts.create('Bruno Teste');
  const theo = await accounts.create('Theo Teste');
  const brunoContext = await browser.newContext({ locale: 'pt-BR' });
  const bruno = await brunoContext.newPage();
  const theoContext = await browser.newContext({ locale: 'pt-BR' });
  const own = await theoContext.newPage();
  for (const p of [page, bruno, own]) p.setDefaultTimeout(30_000);
  let theoLink = '';

  await test.step('pré-voo: Ana cria a família com o dependente Theo e convida o Bruno, que aceita', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, admin);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Theo');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
    theoLink = await shareLink(page, 'Compartilhar convite de vínculo');
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Bruno');
    const invite = await shareLink(page, 'Compartilhar convite');
    await signInTo(bruno, env, adult, `/invite/${tokenOf(invite)}?accept=1`);
    await nav(bruno).getByRole('link', { name: 'Família', exact: true }).click();
    await expect(members(bruno)).toHaveCount(3, SETTLED);
    await bruno.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  });

  await test.step('Ana registra o almoço dela', async () => {
    await openDiary(page);
    await quickLunch(page, 'Salada da Ana', 320);
    await openDiary(page);
    await expect(lunchItem(page, 'Salada da Ana', 320)).toBeVisible();
  });

  await test.step('Bruno escolhe a Ana no seletor do diário, vê o almoço dela e registra nele; o Theo também está no seletor (DIARIO-011 C02 e C04)', async () => {
    await openDiary(bruno);
    await expect(whose(bruno, 'Theo')).toBeVisible(SETTLED);
    await whose(bruno, 'Ana').click();
    await expect(lunchItem(bruno, 'Salada da Ana', 320)).toBeVisible(SETTLED);
    await quickLunch(bruno, 'Suco que o Bruno anotou', 110);
    await openDiary(bruno);
    await whose(bruno, 'Ana').click();
    await expect(lunchItem(bruno, 'Suco que o Bruno anotou', 110)).toBeVisible(SETTLED);
  });

  await test.step('Ana marca a banana como favorita, e ela aparece nos Favoritos do Bruno (DIARIO-009 C03)', async () => {
    await openDiary(page);
    await meal(page, 'Café da manhã').getByRole('link', { name: 'Adicionar' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill('banana');
    await main(page).getByRole('button', { name: /^Bananas, cruas / }).first().click();
    await page.getByLabel('Quanto?').fill('100');
    await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
    await page.getByRole('button', { name: 'Registrar' }).click();
    await openDiary(page);
    await meal(page, 'Café da manhã').getByRole('button', { name: 'Bananas, cruas, 100 g, 89 kcal' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Marcar como favorito' }).click();
    await bruno.reload(); // the web keeps a read for 30 s, and Bruno has opened this list before
    await openDiary(bruno);
    // In his own diary: in Ana's, her favorites would show even if they were hers alone.
    await whose(bruno, 'Você').click();
    await expect(whose(bruno, 'Você')).toBeChecked();
    await meal(bruno, 'Café da manhã').getByRole('link', { name: 'Adicionar' }).click();
    await bruno.getByRole('tab', { name: 'Favoritos' }).click();
    await expect(main(bruno).getByRole('button', { name: /^Bananas, cruas / })).toBeVisible(SETTLED);
  });

  await test.step('Bruno tira a banana dos favoritos, e ela sai também dos Favoritos da Ana (DIARIO-009 C03)', async () => {
    await main(bruno).getByRole('button', { name: /^Bananas, cruas / }).click();
    await bruno.getByRole('button', { name: 'Tirar dos favoritos' }).click();
    await expect(bruno.getByRole('button', { name: 'Marcar como favorito' })).toBeVisible(SETTLED);
    await page.reload(); // the same 30 s of the web, now for Ana
    await openDiary(page);
    await meal(page, 'Café da manhã').getByRole('link', { name: 'Adicionar' }).click();
    // Her Recentes come in the same read as the favorites: with the banana there, the Favoritos below are loaded.
    await expect(main(page).getByRole('button', { name: /^Bananas, cruas / })).toBeVisible(SETTLED);
    await page.getByRole('tab', { name: 'Favoritos' }).click();
    await expect(page.getByRole('tab', { name: 'Favoritos' })).toHaveAttribute('aria-selected', 'true');
    await expect(main(page).getByRole('button', { name: /^Bananas, cruas / })).toHaveCount(0);
  });

  await test.step('Bruno define a meta de proteína do Theo em 30 g, salva sem aprovação de ninguém (MACRO-002 C02)', async () => {
    await openDiary(bruno);
    await whose(bruno, 'Theo').click();
    await summary(bruno).getByRole('link', { name: 'Definir meta' }).click();
    await expect(main(bruno).getByRole('status').filter({ hasText: /Meta d[ao] Theo\./ })).toContainText('Todo adulto da família é responsável');
    await main(bruno).getByRole('link', { name: 'Definir em gramas' }).click();
    await bruno.getByLabel('Proteína').fill('30');
    await bruno.getByRole('button', { name: 'Salvar' }).click();
    await expect(bruno.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
    const protein = bruno.getByRole('region', { name: 'Meta diária' }).getByRole('term').filter({ hasText: 'Proteína' }).locator('xpath=following-sibling::dd[2]');
    await expect(protein).toHaveText('30 g');
    await expect(main(bruno)).not.toContainText(/aprova/i);
  });

  await test.step('Theo vincula a conta: o diário dele não tem seletor de membro, e ele registra e remove no próprio (DIARIO-011 C03)', async () => {
    await signInTo(own, env, theo, `/invite/${tokenOf(theoLink)}`);
    await own.getByRole('button', { name: 'Vincular conta' }).click();
    await expect(own).not.toHaveURL(/\/invite\//);
    await own.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await openDiary(own);
    await expect(whoseGroup(own)).toHaveCount(0);
    await quickLunch(own, 'Sanduíche do Theo', 280);
    await openDiary(own);
    await expect(lunchItem(own, 'Sanduíche do Theo', 280)).toBeVisible(SETTLED);
    await expect(lunchItem(own, 'Salada da Ana', 320)).toHaveCount(0);
    await openDiary(bruno);
    await whose(bruno, 'Theo').click();
    await expect(lunchItem(bruno, 'Sanduíche do Theo', 280)).toBeVisible(SETTLED);
    await lunchItem(own, 'Sanduíche do Theo', 280).click();
    await own.getByRole('dialog').getByRole('button', { name: 'Remover' }).click();
    await expect(lunchItem(own, 'Sanduíche do Theo', 280)).toHaveCount(0);
  });

  await test.step('Theo não tem "Nova receita" no catálogo da família (RECEITA-003 C06)', async () => {
    await nav(own).getByRole('link', { name: 'Receitas' }).click();
    await expect(own.getByRole('heading', { level: 1, name: 'Receitas' })).toBeVisible();
    await expect(main(own).getByRole('button', { name: /^(Adicionar|Criar receita|Nova receita)$/ })).toHaveCount(0);
    await expect(main(own).getByRole('link', { name: /^(Adicionar|Criar receita|Nova receita)$/ })).toHaveCount(0);
  });

  await brunoContext.close();
  await theoContext.close();
});
