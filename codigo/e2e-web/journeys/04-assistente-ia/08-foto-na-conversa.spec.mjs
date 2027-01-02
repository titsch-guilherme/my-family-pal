// Journey 08 — A photo in the conversation, on a phone screen (module 04). Black box against the real dev environment
// (ADR-0066), with the real model: Ana asks for a recipe by photo, chooses a file the app does not take, chooses a good one
// and sends it; Lia, a dependent with an account, sends one too. What the model writes is never compared: only what the
// system draws. Three requests to the model.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IA-CONVERSA-014 · C01 Anexar uma foto; C02 Foto enviada; C11 Dependente com conta manda uma foto
//   RF-IA-RECEITA-001  · C02 Escolher a foto; C09 Foto não é guardada (what the conversation keeps); C10 Arquivo não aceito
// Left out: the camera itself, only checked as an option ("Tirar foto"), because the browser of the journeys has none.
import { fileURLToPath } from 'node:url';
import { ANSWER, SETTLED, addDependent, answered, ask, button, chat, dialog, field, openAssistant, refuseCookies, reopenConversation, startFamily, watchAssistant } from '../../support/assistant.mjs';
import { expect, signInWithPassword, test } from '../../support/journey.mjs';

/** The dish of the phone journeys: a photo with no one in it. */
const DISH = fileURLToPath(new URL('../../../e2e-mobile/media/prato.jpg', import.meta.url));
/** A recipe written on paper: the assistant reads what is written, and does not guess one from a dish. */
const WRITTEN = `<body style="margin:40px;font:28px Georgia;background:#fffdf5"><h1>Arroz com frango</h1><p>Rende 2 porções</p><h2>Ingredientes</h2>
<ul><li>300 g de arroz branco cozido</li><li>200 g de peito de frango grelhado</li><li>100 g de tomate</li></ul>
<h2>Modo de preparo</h2><ol><li>Corte o frango e o tomate em cubos.</li><li>Misture com o arroz quente e sirva.</li></ol></body>`;
const photoOf = async (browser, html) => {
  const paper = await browser.newPage({ viewport: { width: 800, height: 900 } });
  await paper.setContent(html);
  const buffer = await paper.screenshot({ type: 'jpeg', quality: 90 });
  await paper.close();
  return { name: 'receita.jpg', mimeType: 'image/jpeg', buffer };
};
const BY_PHOTO = 'Quero criar uma receita por foto';
const PHONE = { locale: 'pt-BR', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

const notStored = (page) => page.getByText('A foto não fica guardada.');
const remove = (page) => button(page, 'Remover foto');
const refusal = (page) => page.getByText('Envie uma foto de até 10 MB.');
const thumbnail = (page) => chat(page).locator('img');
const recipe = (page) => chat(page).getByRole('region').filter({ hasText: 'Proposta de receita' });

/** Touches `opener`, then "Escolher da galeria", and gives the file chosen there. */
const chooseFrom = async (page, opener, file) => {
  await opener.click();
  await expect(dialog(page).getByRole('button', { name: 'Tirar foto' })).toBeVisible();
  const chooser = page.waitForEvent('filechooser');
  await dialog(page).getByRole('button', { name: 'Escolher da galeria' }).click();
  await (await chooser).setFiles(file);
};
const attach = (page, file) => chooseFrom(page, button(page, 'Anexar foto'), file);

test('[RF-IA-CONVERSA-014][RF-IA-RECEITA-001] 08 foto na conversa', async ({ env, accounts, browser }) => {
  test.setTimeout(600_000);
  const [ana, lia] = [await accounts.create('Ana Teste'), await accounts.create('Lia Teste')];
  const contexts = [await browser.newContext(PHONE), await browser.newContext(PHONE)];
  const [page, own] = [await contexts[0].newPage(), await contexts[1].newPage()];
  for (const each of [page, own]) each.setDefaultTimeout(30_000);
  const requests = watchAssistant(page);
  let token = '';

  await test.step('pré-voo: Ana cria a família com a dependente Lia e compartilha o convite de vínculo', async () => {
    await startFamily(page, env, ana);
    await addDependent(page, 'Lia');
    await button(page, 'Compartilhar convite de vínculo').click();
    const link = dialog(page).getByRole('textbox', { name: 'Link do convite' });
    await expect(link).toHaveValue(/\/invite\//);
    token = new URL(await link.inputValue()).pathname.split('/').pop();
    await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
    // On a phone the profile has no bar.
    await page.getByRole('link', { name: 'Voltar para Família' }).click();
  });

  await test.step('um arquivo que não é imagem e uma imagem de mais de 10 MB são recusados, sem nenhum pedido (RECEITA-001 C10)', async () => {
    await openAssistant(page);
    await attach(page, { name: 'receita.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') });
    await expect(refusal(page)).toBeVisible();
    await expect(remove(page)).toHaveCount(0);
    await attach(page, DISH);
    await expect(remove(page)).toBeVisible();
    await expect(refusal(page)).toHaveCount(0);
    await attach(page, { name: 'grande.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(10 * 1024 * 1024 + 1) });
    await expect(refusal(page)).toBeVisible();
    await expect(remove(page)).toHaveCount(0);
    expect(requests()).toBe(0);
  });

  await test.step('pedir uma receita por foto traz "Escolher foto", que oferece a câmera e a galeria; a miniatura aparece no campo e pode ser removida (RECEITA-001 C02, CONVERSA-014 C01)', async () => {
    await ask(page, BY_PHOTO);
    const choose = button(chat(page), 'Escolher foto');
    await expect(choose).toBeVisible(ANSWER);
    await answered(page);
    await chooseFrom(page, choose, DISH);
    await expect(notStored(page)).toBeVisible();
    const preview = page.locator('form').filter({ has: field(page) }).locator('img');
    await expect.poll(() => preview.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    await remove(page).click();
    await expect(notStored(page)).toHaveCount(0);
    await expect(preview).toHaveCount(0);
  });

  await test.step('enviada, a mensagem mostra a miniatura com "Foto enviada", o campo fica sem foto e a proposta de receita vem (CONVERSA-014 C02, RECEITA-001 C09)', async () => {
    await attach(page, await photoOf(browser, WRITTEN));
    await expect(remove(page)).toBeVisible();
    await ask(page, 'Monte a receita desta foto');
    await expect(chat(page).getByText('Foto enviada')).toBeVisible();
    await expect.poll(() => thumbnail(page).evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(remove(page)).toHaveCount(0);
    await expect(recipe(page)).toBeVisible(ANSWER);
    await answered(page);
  });

  await test.step('reaberta do servidor, a conversa tem a marca e a proposta, mas não a foto (CONVERSA-014 C02, RECEITA-001 C09)', async () => {
    await reopenConversation(page, new RegExp(BY_PHOTO));
    await expect(chat(page).getByText('Foto enviada')).toBeVisible(SETTLED);
    await expect(recipe(page)).toBeVisible();
    await expect(thumbnail(page)).toHaveCount(0);
  });

  await test.step('Lia, dependente com conta, tem o mesmo botão de foto e manda a dela em nome dela (CONVERSA-014 C11)', async () => {
    await own.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${token}`)}`);
    await refuseCookies(own);
    await signInWithPassword(own, lia);
    await button(own, 'Vincular conta').click();
    await expect(own).not.toHaveURL(/\/invite\//);
    await openAssistant(own);
    await expect(own.getByText('Em nome de Lia')).toBeVisible();
    await attach(own, DISH);
    await expect(notStored(own)).toBeVisible();
    await ask(own, 'O que aparece nesta foto?');
    await expect(chat(own).getByText('Foto enviada')).toBeVisible();
    await answered(own);
    await expect(chat(own).getByText('Assistente disse')).toBeAttached(ANSWER);
    await expect(chat(own).getByRole('button', { name: 'Tentar de novo' })).toHaveCount(0);
  });

  for (const context of contexts) await context.close();
});
