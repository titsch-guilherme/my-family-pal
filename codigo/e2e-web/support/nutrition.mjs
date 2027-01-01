// Steps the nutrition journeys share: the pre-flight of an empty family and the ways a person registers a food, a recipe
// and a menu. Black box like the journeys (ADR-0066): only the screens, nothing mocked or intercepted.
import { expect, openSignIn, signInWithPassword } from './journey.mjs';

export const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
export const main = (page) => page.getByRole('main');
export const notice = (page, text) => page.getByRole('status').filter({ hasText: text });
export const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Opens one section of Alimentação from the navigation. */
export const openSection = async (page, name) => {
  await nav(page).getByRole('link', { name, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
};

/** Signs an empty test account in, accepts the terms, creates its family and opens Alimentação. */
export const startFamily = async (page, env, account) => {
  await openSignIn(page, env);
  await signInWithPassword(page, account);
  await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
  await page.getByRole('button', { name: 'Criar família' }).click();
  await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
  await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  await nav(page).getByRole('link', { name: 'Alimentação', exact: true }).click();
};

/** Fills "Cadastrar alimento", already open, and saves it. */
export const fillFood = async (page, { name, category, liquid, serving, values }) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Cadastrar alimento' })).toBeVisible();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  if (category) await page.getByRole('combobox', { name: 'Categoria' }).selectOption({ label: category });
  if (serving) {
    await page.getByRole('radio', { name: 'Por porção do rótulo' }).check();
    await page.getByLabel('Porção do rótulo').fill(String(serving.amount));
    await page.getByLabel('Nome da porção (opcional)').fill(serving.name);
  }
  if (liquid) await page.getByRole('radio', { name: 'Líquido (mL)' }).check();
  for (const [label, amount] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(String(amount));
  await page.getByRole('button', { name: 'Salvar' }).click();
  // The notice of the food before may still be up: the form leaves only when this one is saved.
  await expect(page.getByRole('heading', { level: 1, name: 'Cadastrar alimento' })).toBeHidden();
  await expect(notice(page, 'Alimento salvo.')).toBeVisible();
};

/** Registers a food of the family from the Alimentos section. */
export const newFood = async (page, food) => {
  await openSection(page, 'Alimentos');
  await main(page).getByRole('button', { name: /^(Adicionar|Cadastrar alimento)$/ }).first().click();
  await fillFood(page, food);
};

/** Picks a food as the ingredient of the recipe being written. */
export const addIngredient = async (page, { query, food, amount, unit = 'gramas' }) => {
  await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(query ?? food);
  await page.getByRole('button', { name: new RegExp(`^${escape(food)} `) }).first().click();
  await page.getByLabel('Quanto?').fill(String(amount));
  await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: unit });
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: /^(Nova|Editar) receita$/ })).toBeVisible();
};

export const openNewRecipe = async (page) => {
  await openSection(page, 'Receitas');
  await main(page).getByRole('button', { name: /^(Adicionar|Criar receita)$/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nova receita' })).toBeVisible();
};

/** Saves the recipe being created; its detail opens. */
export const saveRecipe = async (page, name) => {
  await page.getByRole('button', { name: 'Salvar receita' }).click();
  // The heading, not the notice: the one of the recipe before may still be up.
  await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
};

/** Writes and saves a recipe; ends on its detail. */
export const newRecipe = async (page, { name, meals, servings = 2, ingredients }) => {
  await openNewRecipe(page);
  await page.getByLabel('Nome', { exact: true }).fill(name);
  for (const meal of meals) await page.getByRole('checkbox', { name: meal }).check();
  await page.getByLabel('Rende (porções)').fill(String(servings));
  for (const ingredient of ingredients) await addIngredient(page, ingredient);
  await saveRecipe(page, name);
};

/** Opens the member's target from the diary's summary. */
export const openTargets = async (page) => {
  await openSection(page, 'Diário');
  await page.getByRole('region', { name: 'Resumo do dia' }).getByRole('link', { name: /^(Definir|Ajustar) meta$/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Meta nutricional' })).toBeVisible();
};

/** Fills the target in grams on "Alterar meta", already open, and saves it; a macro left out stays blank. */
export const fillTargets = async (page, { carbs = '', protein = '', fat = '' }) => {
  await expect(page.getByRole('heading', { level: 1, name: /^Alterar (a )?meta/ })).toBeVisible();
  await page.getByRole('radio', { name: 'Gramas' }).check();
  await page.getByRole('textbox', { name: 'Carboidrato', exact: true }).fill(String(carbs));
  await page.getByRole('textbox', { name: 'Proteína', exact: true }).fill(String(protein));
  await page.getByRole('textbox', { name: 'Gordura', exact: true }).fill(String(fat));
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('region', { name: 'Meta diária' })).toBeVisible();
};

/** Generates the menu of the week on screen, which has none yet. */
export const generateMenu = async (page, { lateSnack = false } = {}) => {
  await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
  const sheet = page.getByRole('dialog', { name: /^Gerar cardápio/ });
  if (lateSnack) await sheet.getByRole('checkbox', { name: 'Incluir o lanche da noite' }).check();
  await sheet.getByRole('button', { name: 'Gerar', exact: true }).click();
  await expect(sheet).toBeHidden();
  await expect(main(page)).toContainText('· rascunho');
};

/** Picks foods and recipes for a meal of the menu, in the search of the diary already open (RN-ALI-CARDAPIO-027). */
export const pickForMenu = async (page, ...names) => {
  await expect(page.getByRole('heading', { level: 1, name: /^Adicionar ao / })).toBeVisible();
  for (const item of names) {
    const { query, name } = typeof item === 'string' ? { query: item, name: item } : item;
    await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill(query);
    await page.getByRole('button', { name: `Escolher ${name}`, exact: true }).first().click();
  }
  await page.getByRole('button', { name: names.length === 1 ? 'Adicionar 1 item' : `Adicionar ${names.length} itens` }).click();
};

/** Approves the draft on screen. */
export const approveMenu = async (page) => {
  await main(page).getByRole('status').filter({ hasText: /^Rascunho\./ }).getByRole('button', { name: 'Aprovar' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Aprovar' }).click();
  await expect(main(page)).toContainText('· aprovado', { timeout: 20_000 });
};

/** The admin invites an adult with an account by link; the adult accepts it in another browser and opens Alimentação. */
export const inviteAdult = async (page, other, env, account, name) => {
  await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
  await page.getByRole('link', { name: 'Adicionar membro' }).click();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  const invite = await shareLink(page, 'Compartilhar convite');
  await acceptInvite(other, env, account, invite);
};

/** The link of an invitation, as the person copies it from the dialog. */
export const shareLink = async (page, button) => {
  await page.getByRole('button', { name: button }).click();
  const dialog = page.locator('[role="dialog"], [role="alertdialog"]');
  const field = dialog.getByRole('textbox', { name: 'Link do convite' });
  await expect(field).toHaveValue(/\/invite\//);
  const url = await field.inputValue();
  await dialog.getByRole('button', { name: 'Fechar' }).first().click();
  return url;
};

/** Opens the invitation link signed in with `account` and accepts it. */
export const acceptInvite = async (page, env, account, url) => {
  const path = `/invite/${new URL(url).pathname.split('/').pop()}?accept=1`;
  await page.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(path)}`);
  await signInWithPassword(page, account);
  await expect(nav(page).getByRole('link', { name: 'Alimentação', exact: true })).toBeVisible();
  await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
};
