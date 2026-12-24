// Journey 11 of module 02 — A new family opens Alimentação without reloading. Black box against the real dev
// environment (ADR-0066): an empty test account creates its family and, in the same page, opens Cardápio, Alimentos
// and Receitas. Until the fix of 2026-12-18 the remotes kept the "no family" read from before the family existed and
// showed "Não foi possível carregar" (SearchFoods with an empty familyId, 400) until the page was reloaded.
//
// Covers (requirement · case), as the coverage matrix of the module records after the run against dev:
//   RF-ALI-CARDAPIO-013 · C01 Família sem cardápio vê o guia
//   RF-ALI-ALIMENTO-001 · C01 Busca encontra itens do catálogo base (only the base: a new family has no foods)
import { expect, openSignIn, signInWithPassword, test } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const dest = (page, name) => nav(page).getByRole('link', { name, exact: true });
const loadError = (page) => page.getByText('Não foi possível carregar');

test('[RF-ALI-CARDAPIO-013][RF-ALI-ALIMENTO-001] 11 família nova abre Alimentação sem recarregar', async ({ page, accounts, env }) => {
  test.setTimeout(240_000);
  page.setDefaultTimeout(30_000);
  const admin = await accounts.create('Ana Teste');

  await test.step('conta vazia cria a família', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, admin);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  });

  // No reload from here on: every screen is reached by the navigation of the page where the family was created.
  await test.step('Alimentação abre no Diário, sem "Não foi possível carregar"', async () => {
    await dest(page, 'Alimentação').click();
    await expect(page).toHaveURL(/\/diary$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
    // The title shows while the day loads: wait for a meal of the day, so the error check runs after the load.
    await expect(page.getByRole('article', { name: 'Café da manhã' })).toBeVisible();
    await expect(loadError(page)).toHaveCount(0);
  });

  await test.step('Cardápio abre com o guia do primeiro cardápio, sem "Não foi possível carregar"', async () => {
    await dest(page, 'Cardápio').click();
    await expect(page).toHaveURL(/\/menu$/);
    await expect(page.getByRole('region', { name: 'Prepare o primeiro cardápio' })).toBeVisible();
    await expect(loadError(page)).toHaveCount(0);
  });

  await test.step('Alimentos abre com o catálogo base e busca nele', async () => {
    const searches = [];
    page.on('request', (r) => {
      if (r.url().includes('/queries/SearchFoods')) searches.push(new URL(r.url()).searchParams.get('familyId'));
    });
    await dest(page, 'Alimentos').click();
    await expect(page.getByText('Catálogo base')).toBeVisible();
    await expect(loadError(page)).toHaveCount(0);
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill('banana');
    await expect(page.getByText('Catálogo base')).toBeVisible();
    expect(searches.length).toBeGreaterThan(0);
    expect(searches.every((familyId) => !!familyId)).toBe(true);
  });

  await test.step('Receitas abre sem "Não foi possível carregar"', async () => {
    await dest(page, 'Receitas').click();
    await expect(page).toHaveURL(/\/recipes$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Nenhuma receita ainda' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Criar receita' })).toBeVisible();
    await expect(loadError(page)).toHaveCount(0);
  });
});
