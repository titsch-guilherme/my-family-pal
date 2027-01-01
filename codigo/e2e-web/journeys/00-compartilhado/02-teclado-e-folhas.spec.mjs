// Journey 02 of module 00 — Keyboard and sheets on a phone-sized window with touch. Black box against the real dev
// environment (ADR-0066): one empty test account creates its family, adds a dependent with the name field still in
// use and closes the language sheet of Preferences by dragging it down with one finger. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-APP-TELA-001 · C02 Ação principal com o teclado aberto (on the web: the field still has the focus, and the
//                     footer action is on screen and works at the first tap)
//   RF-APP-TELA-002 · C01 Arrastar para fechar
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const members = (page) => page.getByRole('list', { name: 'Membros da família' }).getByRole('link');

test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

/** One finger pulls the sheet down from its title and lifts, sent by the browser as a real touch. */
const dragDown = async (page, sheet) => {
  const box = await sheet.boundingBox();
  const x = Math.round(box.x + box.width / 2);
  const from = Math.round(box.y + 24);
  const to = Math.round(Math.min(box.y + box.height * 0.9, page.viewportSize().height - 4));
  const touch = await page.context().newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: from }] });
  for (const part of [0.1, 0.25, 0.5, 0.75, 1]) {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: Math.round(from + (to - from) * part) }] });
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(150); // the finger stops before lifting: closing comes from the distance, not a flick
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await touch.detach();
};

test('[RF-APP-TELA-001][RF-APP-TELA-002] 02 teclado e folhas no celular', async ({ page, accounts, env }) => {
  test.setTimeout(300_000);
  page.setDefaultTimeout(30_000);
  const admin = await accounts.create('Ana Teste');

  await test.step('conta vazia: a família é criada', async () => {
    await openSignIn(page, env);
    // On a phone the cookie banner covers the foot of the sign-in form: the person answers it first.
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await signInWithPassword(page, admin);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
  });

  await test.step('ação principal com o campo em uso: "Adicionar à família" está na tela e funciona no primeiro toque', async () => {
    // With seven destinations the bar of a phone shows four and "Mais", where "Família" is.
    await nav(page).getByRole('button', { name: 'Mais', exact: true }).click();
    await page.getByRole('dialog', { name: 'Mais' }).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    const name = page.getByLabel('Nome', { exact: true });
    await name.tap();
    await name.fill('Leo');
    await expect(name).toBeFocused();
    const add = page.getByRole('button', { name: 'Adicionar à família' });
    await expect(add).toBeInViewport();
    await add.tap();
    await expect(page).toHaveURL(/\/family\/members\//);
  });

  await test.step('arrastar para fechar: a folha "Idioma" das Preferências acompanha o dedo e fecha', async () => {
    await page.goto(`${env.appUrl}family`);
    await members(page).filter({ hasText: 'Ana Teste (você)' }).tap();
    await page.getByRole('link', { name: /^Preferências/ }).tap();
    await page.getByRole('button', { name: /^Idioma/ }).tap();
    const sheet = page.getByRole('dialog', { name: 'Idioma' });
    await expect(sheet).toBeVisible();
    await dragDown(page, sheet);
    await expect(sheet).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Preferências', level: 1 })).toBeVisible();
  });
});
