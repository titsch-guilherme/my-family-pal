// Journey 05 — A dependent who uses the app with an own account (module 01). Black box against the real dev environment
// (ADR-0066): Ana creates the family with the dependent Lia, sets a target of her own and shares the invite that links
// Lia's account; Lia links it, finds a Home of her own, sets her target, records her lunch and creates a goal; Ana sees
// who changed the target and changes it again. Nothing is mocked.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IDF-MEMBRO-005 · C01 O que o dependente vê; C02 O que o dependente faz; C03 Responsável e dependente alteram o
//   mesmo dado; C04 Dependente não altera dados de outros membros
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const sections = (page) => page.getByRole('navigation', { name: 'Seções de saúde' });
const card = (page, name) => main(page).getByRole('region', { name });
const meal = (page, name) => main(page).getByRole('article', { name });
const summary = (page) => page.getByRole('region', { name: 'Resumo do dia' });
const whose = (page) => main(page).getByRole('radiogroup', { name: 'De quem são os dados' });
const SETTLED = { timeout: 20_000 };

const refuseCookies = (page) => page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();

const openHome = async (page) => {
  await nav(page).getByRole('link', { name: 'Início' }).click();
  await expect(page).toHaveURL(/\/home$/);
};

const openDiary = async (page) => {
  await nav(page).getByRole('link', { name: 'Alimentação', exact: true }).click();
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
};

/** Types the protein of the target on screen, in grams, and saves it. */
const saveProtein = async (page, grams) => {
  await page.getByRole('textbox', { name: 'Proteína' }).fill(String(grams));
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
};

test('[RF-IDF-MEMBRO-005] 05 dependente com conta', async ({ page, env, accounts, browser }) => {
  test.setTimeout(600_000);
  const ana = await accounts.create('Ana Teste');
  const lia = await accounts.create('Lia Teste');
  const liaContext = await browser.newContext({ locale: 'pt-BR' });
  const own = await liaContext.newPage();
  for (const p of [page, own]) p.setDefaultTimeout(30_000);
  let token = '';

  await test.step('pré-voo: Ana cria a família com a dependente Lia, define a própria meta e compartilha o convite de vínculo', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, ana);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await refuseCookies(page);
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Lia');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
    await page.getByRole('button', { name: 'Compartilhar convite de vínculo' }).click();
    const link = dialog(page).getByRole('textbox', { name: 'Link do convite' });
    await expect(link).toHaveValue(/\/invite\//);
    token = new URL(await link.inputValue()).pathname.split('/').pop();
    await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
    await openDiary(page);
    await summary(page).getByRole('link', { name: 'Definir meta' }).click();
    await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
    await saveProtein(page, 77);
  });

  await test.step('Lia vincula a conta e vê o Início dela: metas, cardápio de hoje, objetivos e treinos, sem nada da Ana nem da família para administrar (C01 e C04)', async () => {
    await own.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${token}`)}`);
    await signInWithPassword(own, lia);
    await own.getByRole('button', { name: 'Vincular conta' }).click();
    await expect(own).not.toHaveURL(/\/invite\//);
    await refuseCookies(own);
    await openHome(own);
    await expect(own.getByRole('heading', { level: 1, name: 'Início' })).toBeVisible(SETTLED);
    await expect(main(own).getByText('Olá, Lia', { exact: true })).toBeVisible();
    await expect(card(own, 'Minhas metas de hoje')).toContainText('Você ainda não tem meta', SETTLED);
    await expect(card(own, 'Minhas metas de hoje')).not.toContainText('77 g');
    await expect(card(own, 'Cardápio de hoje')).toContainText('Sem cardápio esta semana', SETTLED);
    await expect(card(own, 'Meus objetivos e treinos').getByRole('link', { name: 'Criar objetivo' })).toBeVisible(SETTLED);
    await expect(card(own, 'Meus objetivos e treinos').getByRole('link', { name: 'Criar plano' })).toBeVisible();
    await expect(main(own).getByRole('region', { name: /^(Diário da família|Prepare )/ })).toHaveCount(0);
  });

  await test.step('Lia define a própria meta, e o Início mostra a meta com ela como autora (C02)', async () => {
    await card(own, 'Minhas metas de hoje').getByRole('link', { name: 'Definir metas' }).click();
    await main(own).getByRole('link', { name: 'Definir em gramas' }).click();
    await saveProtein(own, 50);
    await openHome(own);
    await expect(card(own, 'Minhas metas de hoje')).toContainText('50 g', SETTLED);
    await expect(card(own, 'Minhas metas de hoje')).toContainText(/Última alteração: .+ · Lia/);
  });

  await test.step('Lia registra o próprio almoço e cria um objetivo de peso, que aparece no Início dela (C02)', async () => {
    await openDiary(own);
    await expect(whose(own)).toHaveCount(0);
    await meal(own, 'Almoço').getByRole('link', { name: 'Adicionar' }).click();
    await own.getByRole('button', { name: 'Calorias rápidas' }).click();
    await own.getByLabel('Descrição (opcional)').fill('Sanduíche da Lia');
    await own.getByLabel('Calorias', { exact: true }).fill('280');
    await own.getByRole('button', { name: 'Registrar' }).click();
    await expect(own.getByRole('status').filter({ hasText: 'Sanduíche da Lia registrado no almoço.' })).toBeVisible();
    await nav(own).getByRole('link', { name: 'Saúde', exact: true }).click();
    await sections(own).getByRole('link', { name: 'Medidas' }).click();
    await main(own).getByRole('button', { name: 'Registrar medida' }).click();
    const sheet = own.getByRole('dialog', { name: 'Registrar medida' });
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('52');
    await sheet.getByRole('button', { name: 'Salvar registro' }).click();
    await expect(own.getByText('Registro salvo.', { exact: true })).toBeVisible();
    await main(own).getByRole('link', { name: /^Peso/ }).click();
    await main(own).getByRole('link', { name: 'Criar objetivo de peso' }).click();
    // The latest weight is still being read when the form opens, and until it arrives the action does nothing (DIV-2085).
    await expect(own.getByRole('textbox', { name: 'Valor de partida' })).toHaveValue(/^52/);
    await own.getByRole('textbox', { name: 'Alvo' }).fill('50');
    await main(own).getByRole('button', { name: 'Criar objetivo' }).click();
    await expect(own.getByText('Objetivo criado: Chegar a 50 kg.')).toBeVisible();
    await openHome(own);
    await expect(card(own, 'Meus objetivos e treinos').getByRole('link', { name: /Chegar a 50 kg/ })).toBeVisible(SETTLED);
  });

  await test.step('Lia não convida, não adiciona, não remove ninguém nem sai da família (C02)', async () => {
    await nav(own).getByRole('link', { name: 'Família', exact: true }).click();
    await expect(main(own)).toContainText('Ana', SETTLED);
    const noneOf = async (names) => {
      for (const name of names) {
        await expect(main(own).getByRole('link', { name })).toHaveCount(0);
        await expect(main(own).getByRole('button', { name })).toHaveCount(0);
      }
    };
    await noneOf([/Adicionar membro/, /Compartilhar convite/]);
    // "Sair da família" and "Remover" live in the profile, and her own is the only one she opens.
    await expect(main(own).getByRole('link', { name: /Ana/ })).toHaveCount(0);
    await main(own).getByRole('link', { name: 'Lia (você)' }).click();
    await expect(own).toHaveURL(/\/family\/members\//);
    await expect(main(own).getByRole('button', { name: 'Sair da conta' })).toBeVisible(SETTLED);
    await noneOf([/Sair da família/, /Remover/, /Compartilhar convite/]);
  });

  await test.step('Ana vê a meta da Lia com quem alterou e quando, e a altera de novo; a Lia vê a nova meta e a autora (C03)', async () => {
    await openDiary(page);
    await whose(page).getByRole('radio', { name: 'Lia' }).click();
    await summary(page).getByRole('link', { name: /meta/i }).click();
    await expect(main(page)).toContainText(/Última alteração: .+ · Lia/, SETTLED);
    await page.getByRole('link', { name: 'Alterar a meta da Lia' }).click();
    await saveProtein(page, 60);
    await own.reload();
    await openHome(own);
    await expect(card(own, 'Minhas metas de hoje')).toContainText('60 g', SETTLED);
    await expect(card(own, 'Minhas metas de hoje')).toContainText(/Última alteração: .+ · Ana/);
  });

  await liaContext.close();
});
