// Journey 03 — The shortcuts of the Home (module 07). Black box against the real dev environment (ADR-0066): an empty test
// account creates its family, chooses shortcuts in "Personalizar navegação", uses them on its Home, sees them on its other
// device and puts the default back. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-INI-ATALHO-001 · C01 Atalho abre o destino; C02 Atalho para uma seção; C03 Sem atalhos
//   RF-INI-ATALHO-002 · C01 Escolher atalhos; C02 Limite de atalhos; C03 Atalhos valem em todos os aparelhos do membro
//   RF-INI-ATALHO-003 · C01 Destinos em "Mais" viram atalhos; C03 Restaurar padrão
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const shortcuts = (page) => main(page).getByRole('region', { name: 'Atalhos', exact: true });
const options = (page) => page.getByRole('region', { name: 'Atalhos no Início' });
const option = (page, name) => options(page).getByRole('checkbox', { name });

const DEFAULT = ['Família', 'Tarefas', 'Calendário'];
const untick = async (page, name) => {
  await option(page, name).locator('xpath=ancestor::label').click();
  await expect(option(page, name)).not.toBeChecked();
};

const openHome = async (page) => {
  await nav(page).getByRole('link', { name: 'Início' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /, Marina$/ })).toBeVisible();
};

/** From the Home: own profile, Preferences, "Personalizar navegação". */
const openCustomize = async (page) => {
  await openHome(page);
  await main(page).getByRole('link', { name: 'Seu perfil' }).click();
  await page.getByRole('link', { name: /^Preferências/ }).click();
  await page.getByRole('link', { name: /^Personalizar navegação/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Atalhos no Início' })).toBeVisible();
};

test('[RF-INI-ATALHO-001][RF-INI-ATALHO-002][RF-INI-ATALHO-003] 03 atalhos do início', async ({ page, browser, env, accounts }) => {
  test.setTimeout(240_000);

  const account = await test.step('pré-voo: conta de teste vazia; entra, aceita os termos e cria a família', async () => {
    const created = await accounts.create('Marina Teste');
    await openSignIn(page, env);
    await signInWithPassword(page, created);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    return created;
  });

  await test.step('quem nunca escolheu vê como atalhos os destinos que ficam em "Mais" (ATALHO-003 C01)', async () => {
    await openHome(page);
    await expect(shortcuts(page).getByRole('link')).toHaveText(DEFAULT);
  });

  await test.step('troca os do padrão por Receitas e Medidas e salva; o Início mostra os dois, nessa ordem (ATALHO-002 C01)', async () => {
    await openCustomize(page);
    await expect(options(page)).toContainText('Até 4 atalhos');
    for (const name of [/^Família/, /^Tarefas/, /^Calendário/]) await untick(page, name);
    await tick(option(page, /^Receitas/));
    await tick(option(page, /^Medidas/));
    await page.getByRole('button', { name: 'Salvar' }).click();
    await openHome(page);
    await expect(shortcuts(page).getByRole('link')).toHaveText(['Receitas', 'Medidas']);
  });

  await test.step('o atalho Receitas abre Alimentação na seção Receitas (ATALHO-001 C02)', async () => {
    await shortcuts(page).getByRole('link', { name: 'Receitas' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Receitas' })).toBeVisible();
    await expect(nav(page).getByRole('link', { name: 'Alimentação' })).toHaveAttribute('aria-current', 'page');
  });

  await test.step('com quatro marcados, as outras opções ficam indisponíveis até tirar um (ATALHO-002 C02)', async () => {
    await openCustomize(page);
    await expect(option(page, /^Receitas/)).toBeChecked();
    await tick(option(page, /^Calendário/));
    await expect(option(page, /^Cardápio/)).toBeEnabled();
    await tick(option(page, /^Treinos/));
    await expect(options(page).getByRole('checkbox', { checked: true })).toHaveCount(4);
    for (const box of await options(page).getByRole('checkbox', { checked: false }).all()) await expect(box).toBeDisabled();
    await untick(page, /^Treinos/);
    await expect(option(page, /^Cardápio/)).toBeEnabled();
    await page.getByRole('button', { name: 'Salvar' }).click();
  });

  await test.step('o atalho Calendário abre o destino, marcado na navegação (ATALHO-001 C01)', async () => {
    await openHome(page);
    await expect(shortcuts(page).getByRole('link')).toHaveText(['Receitas', 'Medidas', 'Calendário']);
    await shortcuts(page).getByRole('link', { name: 'Calendário' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Calendário' })).toBeVisible();
    await expect(nav(page).getByRole('link', { name: 'Calendário' })).toHaveAttribute('aria-current', 'page');
  });

  await test.step('no outro aparelho da mesma pessoa, o Início mostra os mesmos atalhos (ATALHO-002 C03)', async () => {
    const second = await browser.newContext();
    try {
      const other = await second.newPage();
      await openSignIn(other, env);
      await signInWithPassword(other, account);
      await expect(nav(other)).toBeVisible();
      // No screen says when the choice reached the service, so the other device opens the app again until it is there.
      await expect(async () => {
        await other.goto(`${env.appUrl}home`);
        await expect(shortcuts(other).getByRole('link')).toHaveText(['Receitas', 'Medidas', 'Calendário'], { timeout: 5_000 });
      }).toPass({ timeout: 45_000 });
    } finally {
      await second.close();
    }
  });

  await test.step('sem nenhum atalho marcado, o Início não mostra a área de atalhos (ATALHO-001 C03)', async () => {
    await openCustomize(page);
    for (const name of [/^Receitas/, /^Medidas/, /^Calendário/]) await untick(page, name);
    await page.getByRole('button', { name: 'Salvar' }).click();
    await openHome(page);
    await expect(main(page).getByRole('link', { name: 'Peça algo ao assistente…' })).toBeVisible();
    await expect(shortcuts(page)).toHaveCount(0);
  });

  await test.step('"Restaurar padrão", confirmado, volta aos atalhos padrão (ATALHO-003 C03)', async () => {
    await openCustomize(page);
    await page.getByRole('button', { name: 'Restaurar padrão' }).click();
    await page.getByRole('alertdialog', { name: 'Restaurar a ordem padrão?' }).getByRole('button', { name: 'Restaurar' }).click();
    await expect(options(page).getByRole('checkbox', { checked: true })).toHaveCount(3);
    await openHome(page);
    await expect(shortcuts(page).getByRole('link')).toHaveText(DEFAULT);
  });
});
