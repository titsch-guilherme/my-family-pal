// Journey 12 — Foods in the generated menu (module 02, nutrition). Black box against the real dev environment (ADR-0066):
// an empty test account creates its family, registers a drink measured by the cup and marks the meals it goes in, marks
// a base catalog item without copying it, and generates a menu with no recipe at all; then a dependent with an account
// reads the same food. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-ALI-ALIMENTO-019 · C01 Marcar as refeições de um alimento da família; C02 Marcar um alimento do catálogo base;
//                         C03 O cardápio usa o alimento nas refeições marcadas
//   RF-ALI-ALIMENTO-003 · C02 Dependente com conta vinculada
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const OWN = 'Café com leite';
const BASE = 'Bananas, cruas';
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const onTheMenu = (page) => page.getByRole('region', { name: 'No cardápio' });
const days = (page) => main(page).getByRole('radiogroup', { name: 'Dia' }).getByRole('radio');
const meal = (page, name) => main(page).getByRole('article').filter({ has: page.getByText(name, { exact: true }) });

const dish = (page, name) => meal(page, name).getByRole('heading', { level: 3 });

const generate = async (page) => {
  await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
  await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
  await expect(main(page)).toContainText('· rascunho');
  await expect(days(page)).toHaveCount(7);
};

const eachDay = async (page, check) => {
  for (let day = 0; day < 7; day += 1) {
    await days(page).nth(day).click();
    await expect(days(page).nth(day)).toBeChecked();
    await check();
  }
};

const openFood = async (page, name) => {
  await nav(page).getByRole('link', { name: 'Alimentos' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(name);
  await main(page).getByRole('link', { name: new RegExp(`^${name} `) }).first().click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

const mark = async (page, groups) => {
  await expect(onTheMenu(page)).toContainText('Não usado');
  await onTheMenu(page).getByRole('button', { name: /Usar ao gerar o cardápio/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Usar no cardápio' })).toBeVisible();
  for (const group of groups) await tick(page.getByRole('checkbox', { name: group }));
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Refeições do cardápio salvas.' })).toBeVisible();
  await expect(onTheMenu(page)).toContainText(groups.join(' · '));
};

test('[RF-ALI-ALIMENTO-019][RF-ALI-ALIMENTO-003][RF-ALI-CARDAPIO-016] 12 alimento no cardápio', async ({ page, env, accounts, browser }) => {
  test.setTimeout(480_000);
  page.setDefaultTimeout(30_000);
  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e cadastra o café com leite', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // The consent banner covers the last items of the navigation until it is answered.
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await page.goto(`${env.appUrl}foods/new`);
    await page.getByLabel('Nome', { exact: true }).fill(OWN);
    await page.getByRole('radio', { name: 'Por porção do rótulo' }).check();
    await page.getByLabel('Porção do rótulo').fill('200');
    await page.getByLabel('Nome da porção (opcional)').fill('xícara');
    for (const [label, amount] of [['Carboidrato', 9], ['Proteína', 6], ['Gordura', 6]]) await page.getByLabel(label, { exact: true }).fill(String(amount));
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
  });

  await test.step('alimento da família: marcar Café da manhã e Lanches aparece em "No cardápio" (ALIMENTO-019 C01)', async () => {
    await openFood(page, OWN);
    await mark(page, ['Café da manhã', 'Lanches']);
  });

  await test.step('com uma meta, gera sem nenhuma receita: o café no café da manhã e no lanche, em xícaras, e a porção pela meta (ALIMENTO-019 C03)', async () => {
    await page.goto(`${env.appUrl}diary/targets`);
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await page.getByLabel('Carboidrato').fill('200');
    await page.getByLabel('Proteína').fill('120');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Cardápio' }).click();
    await generate(page);
    await eachDay(page, async () => {
      for (const name of ['Café da manhã', 'Lanche da tarde']) {
        await expect(dish(page, name)).toHaveText(OWN);
        await expect(meal(page, name)).toContainText('1 xícara por porção');
      }
      // The food is not marked for lunch or dinner, and the family has no recipe.
      for (const name of ['Almoço', 'Jantar']) await expect(meal(page, name).filter({ hasText: OWN })).toHaveCount(0);
    });
    await meal(page, 'Café da manhã').getByRole('link', { name: /^Ajustar / }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Ajustar refeição' })).toBeVisible();
    // The target asks for more than one cup: the portion is calculated, not the default of 1.
    await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).toHaveValue(/\d/);
    await expect(page.getByRole('textbox', { name: 'Porção, em porções' })).not.toHaveValue('1');
  });

  await test.step('alimento do catálogo base: marcar Lanches não o copia para a família, e o cardápio da outra semana o usa no lanche (ALIMENTO-019 C02)', async () => {
    await page.goto(`${env.appUrl}foods`);
    await openFood(page, BASE);
    await mark(page, ['Lanches']);
    await expect(page.getByRole('button', { name: 'Adicionar ao catálogo da família' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Alimentos' }).click();
    await expect(page.getByText('Da família (1)')).toBeVisible();
    await nav(page).getByRole('link', { name: 'Cardápio' }).click();
    await main(page).getByRole('button', { name: 'Próxima semana' }).click();
    await generate(page);
    const snacks = [];
    await eachDay(page, async () => {
      await expect(dish(page, 'Café da manhã')).toHaveText(OWN);
      snacks.push(await dish(page, 'Lanche da tarde').innerText());
    });
    expect(snacks).toContain(BASE);
  });

  await test.step('Theo, dependente com conta, vê os detalhes do café e as refeições marcadas, sem nenhuma ação de cadastro, edição ou exclusão, e não monta o cardápio (ALIMENTO-003 C02 e CARDAPIO-016 C13)', async () => {
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Theo');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
    await page.getByRole('button', { name: 'Compartilhar convite de vínculo' }).click();
    const field = page.getByRole('textbox', { name: 'Link do convite' });
    await expect(field).toHaveValue(/\/invite\//);
    const token = new URL(await field.inputValue()).pathname.split('/').pop();

    const theo = await accounts.create('Theo Teste');
    const context = await browser.newContext({ locale: 'pt-BR' });
    const own = await context.newPage();
    own.setDefaultTimeout(30_000);
    await own.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${token}`)}`);
    await signInWithPassword(own, theo);
    await own.getByRole('button', { name: 'Vincular conta' }).click();
    await expect(own).not.toHaveURL(/\/invite\//);
    await nav(own).getByRole('link', { name: 'Alimentação', exact: true }).click();
    await openFood(own, OWN);
    await expect(own.getByRole('region', { name: /^Informação nutricional/ })).toBeVisible();
    await expect(onTheMenu(own)).toContainText('Café da manhã · Lanches');
    await expect(onTheMenu(own).getByRole('button')).toHaveCount(0);
    await expect(own.getByRole('button', { name: 'Mais ações' })).toHaveCount(0);
    for (const role of ['button', 'link']) {
      await expect(main(own).getByRole(role, { name: /Editar|Excluir|Adicionar|Cadastrar/ })).toHaveCount(0);
    }
    await nav(own).getByRole('link', { name: 'Alimentos' }).click();
    await expect(own.getByRole('heading', { level: 1, name: 'Alimentos' })).toBeVisible();
    for (const role of ['button', 'link']) {
      await expect(main(own).getByRole(role, { name: /^(Adicionar|Cadastrar|Novo)/ })).toHaveCount(0);
    }
    // The menu is his to see, not to plan (CARDAPIO-016 C13).
    await nav(own).getByRole('link', { name: 'Cardápio', exact: true }).click();
    await expect(main(own).getByText(OWN).first()).toBeVisible();
    for (const role of ['button', 'link']) {
      await expect(main(own).getByRole(role, { name: /Montar passo a passo|Gerar cardápio|Mais ações/ })).toHaveCount(0);
    }
    await context.close();
  });
});
