// Journey 02 — The day, as a card in the conversation (module 04). Black box against the real dev environment
// (ADR-0066), with the real model: an empty test account with a dependent asks for its day before and after logging
// food on the screen, and for the day of the dependent. What the model writes is never compared: only the card, which
// the system draws, and the same numbers on the food diary.
//
// Covers (requirement · case):
//   RF-IA-CONVERSA-016 · C05 Números vêm do serviço; C06 Cartão de outro membro; C07 Sem dados
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const DEPENDENT = 'Lia';
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const chat = (page) => page.getByRole('log', { name: 'Assistente' });
const meal = (page, name) => main(page).getByRole('article', { name });
const mealTotal = (page, name) => meal(page, name).getByRole('link', { name: new RegExp(`^${name} `) });
const diaryOf = (page, name) => main(page).getByRole('radiogroup', { name: 'De quem são os dados' }).getByRole('radio', { name });
const dayCard = (page) => chat(page).getByRole('region', { name: 'Hoje', exact: true });
const mealOnCard = (page, name) => dayCard(page).getByRole('listitem').filter({ hasText: name });

/** A whole answer of the model: many times what a screen takes. */
const ANSWER = { timeout: 90_000 };

const openDiary = async (page) => {
  await nav(page).getByRole('link', { name: 'Alimentação' }).click();
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
};

/** Asks in a conversation of its own, so that the only card on the screen is the one of this question. */
const askInNewConversation = async (page, text) => {
  await nav(page).getByRole('link', { name: 'Assistente', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Assistente' })).toBeVisible();
  await page.getByRole('button', { name: 'Nova conversa' }).click();
  await expect(chat(page)).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Mensagem para o assistente' }).fill(text);
  await page.getByRole('button', { name: 'Enviar', exact: true }).click();
  await expect(dayCard(page)).toBeVisible(ANSWER);
  await expect(page.getByRole('button', { name: 'Parar', exact: true })).toBeHidden(ANSWER);
  await expect(dayCard(page)).toHaveCount(1);
  await expect(dayCard(page)).toContainText('Resumo do dia');
};

const logQuickCalories = async (page, { name, kcal, protein }) => {
  await meal(page, 'Almoço').getByRole('link', { name: 'Adicionar' }).click();
  await page.getByRole('button', { name: 'Calorias rápidas' }).click();
  await page.getByLabel('Descrição (opcional)').fill(name);
  await page.getByLabel('Calorias', { exact: true }).fill(String(kcal));
  await page.getByLabel('Proteína (opcional)').fill(String(protein));
  await page.getByRole('button', { name: 'Registrar' }).click();
  await expect(page.getByRole('status').filter({ hasText: `${name} registrado no almoço.` })).toBeVisible();
};

test('[RF-IA-CONVERSA-016] 02 cartões de visualização', async ({ page, env, accounts }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);

  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos, cria a família e acrescenta a dependente Lia', async () => {
    const account = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill(DEPENDENT);
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page.getByText(`Perfil de ${DEPENDENT} criado.`)).toBeVisible();
  });

  await test.step('sem nada registrado, o cartão diz isso e leva ao diário (CONVERSA-016 C07)', async () => {
    await askInNewConversation(page, 'Como está meu dia de alimentação hoje?');
    await expect(dayCard(page)).toContainText('Nada registrado hoje.');
    await expect(dayCard(page)).not.toContainText('kcal');
    await dayCard(page).getByRole('link', { name: 'Abrir diário' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
  });

  await test.step('os números do cartão são os do diário (CONVERSA-016 C05)', async () => {
    await openDiary(page);
    await logQuickCalories(page, { name: 'Prato da casa', kcal: 437, protein: 23 });
    await openDiary(page);
    await logQuickCalories(page, { name: 'Suco de uva', kcal: 126, protein: 1 });
    await openDiary(page);
    await expect(mealTotal(page, 'Almoço')).toContainText(/(^|\D)563\s*kcal/);
    await askInNewConversation(page, 'Como está meu dia de alimentação hoje?');
    await expect(dayCard(page).getByRole('strong').first()).toHaveText('563 kcal');
    await expect(dayCard(page).getByRole('term').filter({ hasText: /^Proteína$/ }).locator('xpath=following-sibling::dd[1]')).toHaveText(/^24 g\s*$/);
    await expect(mealOnCard(page, 'Almoço')).toContainText('Prato da casa, Suco de uva');
    await expect(mealOnCard(page, 'Almoço')).toContainText('563 kcal');
    await expect(mealOnCard(page, 'Jantar')).not.toContainText('kcal');
    // It is the day of whoever asks: no name on it.
    await expect(dayCard(page)).not.toContainText(DEPENDENT);
  });

  await test.step('o dia da Lia traz o nome dela, os números dela e o atalho para o diário dela (CONVERSA-016 C06)', async () => {
    await openDiary(page);
    await diaryOf(page, DEPENDENT).click();
    await expect(main(page).getByRole('status').filter({ hasText: `Diário da ${DEPENDENT}.` })).toBeVisible();
    await logQuickCalories(page, { name: 'Papinha de abóbora', kcal: 91, protein: 2 });
    await askInNewConversation(page, `Como está o dia de alimentação da ${DEPENDENT} hoje?`);
    await expect(dayCard(page).getByText(DEPENDENT, { exact: true })).toBeVisible();
    await expect(mealOnCard(page, 'Almoço')).toContainText('Papinha de abóbora');
    await expect(mealOnCard(page, 'Almoço')).toContainText('91 kcal');
    await expect(dayCard(page)).not.toContainText('Prato da casa');
    await dayCard(page).getByRole('link', { name: 'Abrir diário' }).click();
    await expect(main(page).getByRole('status').filter({ hasText: `Diário da ${DEPENDENT}.` })).toBeVisible();
    await expect(mealTotal(page, 'Almoço')).toContainText(/(^|\D)91\s*kcal/);
  });
});
