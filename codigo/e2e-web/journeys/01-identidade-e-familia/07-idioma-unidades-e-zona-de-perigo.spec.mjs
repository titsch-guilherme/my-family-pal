// Journey 07 — Language, units and the danger zone of the profile (module 01). Black box against the real dev
// environment (ADR-0066): Ana creates the family and links the account of the dependent Lia; Ana reads the danger zone,
// picks Portuguese in a browser in English and finds it in a third one, and then the units, all at once and one by one,
// with a load already logged; Lia picks English for herself. Nothing is mocked or intercepted; what the service keeps
// is read in its answers, watched from outside.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-IDF-MEMBRO-008 · C03 Zona de perigo separa as ações que apagam ou tiram o acesso
//   RF-IDF-MEMBRO-011 · C02 Escolher o idioma no Android e no web; C04 Escolha vale nos outros aparelhos que não têm
//   escolha própria; C07 Dependente com conta vinculada escolhe o próprio idioma
//   RF-IDF-MEMBRO-012 · C02 Modo simples; C03 Modo granular; C04 Mudar a unidade não muda o valor guardado
import { expect, openSignIn, signInWithPassword, skipModuleTour, test, tick, watchCommands } from '../../support/journey.mjs';
import { newFood, openSection } from '../../support/nutrition.mjs';
import { typeSecret } from '../../support/secret.mjs';

const SETTLED = { timeout: 20_000 };
const WORKOUT = 'Treino A';
const CAKE = 'Bolo de fubá da casa';
const BENCH = 'Supino reto com barra';

const nav = (page) => page.getByRole('navigation', { name: /^(Navegação principal|Main navigation)$/ });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const title = (page, name) => page.getByRole('heading', { name, exact: true });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const row = (page, name) => main(page).getByRole('button', { name });
const danger = (page) => main(page).getByRole('region', { name: 'Zona de perigo' });
const refuseCookies = (page, region, refuse) => page.getByRole('region', { name: region }).getByRole('button', { name: refuse }).click();
const colorOf = (locator) => locator.evaluate((element) => getComputedStyle(element).color);

const openMeasures = async (page) => {
  await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
  await nav(page).getByRole('link', { name: 'Medidas', exact: true }).click();
  await expect(title(page, 'Medidas')).toBeVisible();
};
const openWorkouts = async (page) => {
  await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
  await nav(page).getByRole('link', { name: 'Treinos', exact: true }).click();
  await expect(title(page, 'Treinos')).toBeVisible();
};
const openOwnProfile = async (page) => {
  await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
  await main(page).getByRole('link', { name: /Conta Google ·|\(você\)/ }).first().click();
  await expect(title(page, 'Seu perfil')).toBeVisible(SETTLED);
};
const openPreferences = async (page, env) => {
  await page.goto(new URL('family/preferences', env.appUrl).href);
  await expect(title(page, 'Preferências')).toBeVisible(SETTLED);
};
/** Opens "Unidades", lets `pick` choose in it and closes it once the service has the choice. */
const chooseUnits = async (page, env, pick) => {
  const commands = watchCommands(page);
  await openPreferences(page, env);
  await row(page, /^Unidades/).click();
  const sheet = page.getByRole('dialog', { name: 'Unidades' });
  await pick(sheet);
  await commands.settled();
  await button(sheet, 'Fechar').click();
};
/** The choice closes the sheet: the whole screen is drawn again in the new language. */
const pickLanguage = async (page, sheet, language) => {
  await page.getByRole('dialog', { name: sheet }).getByRole('radio', { name: language }).locator('xpath=ancestor::label').click();
  await expect(dialog(page)).toHaveCount(0);
};
const unitOf = (sheet, group, unit) => sheet.getByRole('radiogroup', { name: group }).getByRole('radio', { name: unit, exact: true });
/** A browser in English that never had the app. */
const newDevice = async (browser, env, account) => {
  const context = await browser.newContext({ locale: 'en-US' });
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);
  await skipModuleTour(page);
  await page.goto(env.appUrl);
  await page.getByLabel('E-mail', { exact: true }).fill(account.email);
  await typeSecret(page.getByLabel('Password', { exact: true }), account.password);
  await button(page, 'Sign in with e-mail').click();
  await expect(page).toHaveURL(/\/home$/, SETTLED);
  return { context, page };
};

test('[RF-IDF-MEMBRO-008][RF-IDF-MEMBRO-011][RF-IDF-MEMBRO-012] 07 idioma, unidades e zona de perigo', async ({ page, env, accounts, browser }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  const ana = await accounts.create('Ana Teste');
  const lia = await accounts.create('Lia Teste');
  const liaContext = await browser.newContext({ locale: 'pt-BR' });
  const own = await liaContext.newPage();
  own.setDefaultTimeout(30_000);

  await test.step('pré-voo: Ana cria a família, e a dependente Lia vincula a própria conta', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, ana);
    await button(page, 'Aceitar e criar conta').click();
    await button(page, 'Criar família').click();
    await expect(page).toHaveURL(/\/home$/);
    await refuseCookies(page, 'Consentimento de cookies', 'Recusar');
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Lia');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await button(page, 'Adicionar à família').click();
    await expect(page).toHaveURL(/\/family\/members\//);
    await button(page, 'Compartilhar convite de vínculo').click();
    const link = dialog(page).getByRole('textbox', { name: 'Link do convite' });
    await expect(link).toHaveValue(/\/invite\//);
    const token = new URL(await link.inputValue()).pathname.split('/').pop();
    await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
    await own.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${token}`)}`);
    await signInWithPassword(own, lia);
    await button(own, 'Vincular conta').click();
    await expect(own).not.toHaveURL(/\/invite\//);
    await refuseCookies(own, 'Consentimento de cookies', 'Recusar');
  });

  await test.step('zona de perigo: sair e excluir ficam juntas na última seção, com o que cada uma apaga, e a confirmação continua (MEMBRO-008 C03)', async () => {
    await openOwnProfile(page);
    const zone = danger(page);
    await expect(zone.getByRole('button')).toHaveText(['Sair da família', 'Excluir conta']);
    await expect(zone).toContainText('Você é o único adulto: sair exclui a família e todos os dados dela.');
    await expect(zone).toContainText('Apaga a sua conta, os seus dados e a família. Não dá para desfazer.');
    for (const name of ['Sair da família', 'Excluir conta']) await expect(main(page).getByRole('button', { name })).toHaveCount(1);
    expect(await colorOf(zone.getByText('Zona de perigo', { exact: true }))).toBe(await colorOf(zone.getByRole('button', { name: 'Excluir conta' })));
    expect(await colorOf(zone.getByText('Zona de perigo', { exact: true }))).not.toBe(await colorOf(title(page, 'Seu perfil')));
    // Nothing else of the profile comes after it.
    const bottom = async (locator) => { const box = await locator.boundingBox(); return box.y + box.height; };
    const top = (await zone.boundingBox()).y;
    for (const other of [button(page, 'Editar nome'), button(page, 'Sair da conta'), main(page).getByRole('link', { name: /^Preferências/ })]) expect(await bottom(other)).toBeLessThanOrEqual(top);
    for (const [name, question] of [['Sair da família', 'Sair e excluir a família?'], ['Excluir conta', /^Excluir (sua|a) conta/]]) {
      await zone.getByRole('button', { name }).click();
      const asked = page.getByRole('alertdialog', { name: question });
      await expect(asked).toContainText('Não dá para desfazer.');
      await asked.getByRole('button', { name: 'Cancelar' }).click();
      await expect(asked).toBeHidden();
    }
  });

  await test.step('pré-voo: um peso, a cintura, um alimento no diário e uma série de 20 kg', async () => {
    await openMeasures(page);
    for (const [measure, value] of [['Peso', '82,5'], ['Cintura', '86']]) {
      await button(page, 'Registrar medida').click();
      const sheet = page.getByRole('dialog', { name: 'Registrar medida' });
      if (measure !== 'Peso') await sheet.getByRole('combobox').first().selectOption({ label: measure });
      await sheet.getByRole('textbox', { name: measure, exact: true }).fill(value);
      await button(sheet, 'Salvar registro').click();
      await expect(main(page).getByRole('link', { name: new RegExp(`^${measure} .*${value}`) })).toBeVisible(SETTLED);
    }
    await nav(page).getByRole('link', { name: 'Alimentação', exact: true }).click();
    await newFood(page, { name: CAKE, values: { Calorias: 300, Carboidrato: 50, Proteína: 6, Gordura: 9 } });
    await openSection(page, 'Diário');
    await main(page).getByRole('article', { name: 'Lanche da tarde' }).getByRole('link', { name: 'Adicionar' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento ou receita' }).fill(CAKE);
    await main(page).getByRole('button', { name: new RegExp(`^${CAKE} `) }).first().click();
    await page.getByLabel('Quanto?').fill('100');
    await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
    await button(page, 'Registrar').click();
    await expect(page.getByRole('region', { name: 'Resumo do dia' })).toContainText('300');
    await openSection(page, 'Diário');
    await expect(main(page).getByRole('article', { name: 'Lanche da tarde' }).getByRole('button', { name: new RegExp(`^${CAKE}, 100 g`) })).toBeVisible();
    await openWorkouts(page);
    await button(page, 'Novo treino').click();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await page.getByRole('searchbox', { name: 'Buscar exercício' }).fill(BENCH);
    await tick(page.getByRole('checkbox', { name: `Escolher ${BENCH}`, exact: true }));
    await page.getByRole('button', { name: /^Adicionar 1/ }).click();
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill(WORKOUT);
    await button(page, 'Salvar').click();
    await page.getByRole('list', { name: 'Treinos' }).getByRole('link').filter({ hasText: WORKOUT }).click();
    await button(page, 'Iniciar este treino').click();
    await expect(title(page, BENCH)).toBeVisible();
    await page.getByRole('textbox', { name: 'Carga da série 1' }).fill('20');
    await button(page, 'Registrar série 1').click();
    await button(page, 'Pular descanso').click();
  });

  const device = await newDevice(browser, env, ana);

  await test.step('num navegador em inglês, Ana escolhe português: textos, datas e números mudam sem sair da tela (MEMBRO-011 C02)', async () => {
    const there = device.page;
    await refuseCookies(there, 'Cookie consent', /^(Decline|Reject|Refuse)/);
    await there.goto(new URL('measurements', env.appUrl).href);
    await expect(main(there).getByRole('link', { name: /^Weight/ })).toContainText('181.9 lb', SETTLED);
    await there.goto(new URL('family/preferences', env.appUrl).href);
    await expect(title(there, 'Preferences')).toBeVisible(SETTLED);
    await expect(row(there, /^Language/)).toContainText('System language · English (US)');
    const commands = watchCommands(there);
    await row(there, /^Language/).click();
    await pickLanguage(there, 'Language', 'Português (Brasil)');
    await commands.settled();
    await expect(there).toHaveURL(/\/family\/preferences$/);
    await expect(title(there, 'Preferências')).toBeVisible();
    await expect(row(there, /^Idioma/)).toContainText('Português (Brasil)');
    await openMeasures(there);
    const weight = main(there).getByRole('link', { name: /^Peso/ });
    await expect(weight).toContainText('82,5 kg', SETTLED);
    await expect(weight).toContainText(/\d{1,2}( de)? [a-zç]{3}|\d{2}\/\d{2}/);
  });

  await test.step('num terceiro navegador em inglês, sem escolha própria, o app abre em português (MEMBRO-011 C04)', async () => {
    const third = await newDevice(browser, env, ana);
    await expect(third.page.getByRole('heading', { name: /^(Bom dia|Boa tarde|Boa noite), Ana$/ })).toBeVisible(SETTLED);
    await expect(nav(third.page).getByRole('link', { name: 'Família', exact: true })).toBeVisible();
    await third.context.close();
  });

  const inUnits = async (on, { weight, waist }) => {
    await openMeasures(on);
    await expect(main(on).getByRole('link', { name: /^Peso/ })).toContainText(weight, SETTLED);
    await expect(main(on).getByRole('link', { name: /^Cintura/ })).toContainText(waist);
  };
  /** The first set on the screen, and what the service keeps of it: the load always in kg. */
  const loadOnScreen = async (on, unit, load) => {
    let kept = '';
    const read = async (response) => {
      if (/\/queries\/GetActiveWorkoutSession/.test(response.url()) && response.ok()) kept = await response.text().catch(() => kept);
    };
    on.on('response', read);
    await on.goto(new URL('workouts/session', env.appUrl).href);
    await expect(on.getByRole('columnheader', { name: unit, exact: true })).toBeVisible(SETTLED);
    await expect(on.getByRole('table').getByRole('row').nth(1).getByRole('cell').nth(1)).toHaveText(load);
    await expect.poll(() => kept).toContain('"loadKg":20,');
    on.off('response', read);
  };
  const inDiary = async (on, amount) => {
    await nav(on).getByRole('link', { name: 'Alimentação', exact: true }).click();
    await nav(on).getByRole('link', { name: 'Diário', exact: true }).click();
    await expect(main(on).getByRole('article', { name: 'Lanche da tarde' }).getByRole('button', { name: new RegExp(`^${CAKE}, ${amount}`) })).toBeVisible(SETTLED);
  };

  await test.step('"Internacional" passa todos os grupos para kg, cm e g, e vale no outro navegador (MEMBRO-012 C02)', async () => {
    await chooseUnits(page, env, (sheet) => tick(sheet.getByRole('radio', { name: /^Imperial/ })));
    await expect(row(page, /^Unidades/)).toContainText('Imperial (EUA) (lb, in, oz)');
    await inUnits(page, { weight: '181,9 lb', waist: '33,9 in' });
    await inDiary(page, '3,5 oz');
    // The other browser follows the account: in Portuguese and with no choice, it would already be in kg.
    await openPreferences(device.page, env);
    await expect(row(device.page, /^Unidades/)).toContainText('Imperial (EUA) (lb, in, oz)', SETTLED);
    await chooseUnits(page, env, (sheet) => tick(sheet.getByRole('radio', { name: /^Internacional/ })));
    for (const on of [page, device.page]) {
      await openPreferences(on, env);
      await expect(row(on, /^Unidades/)).toContainText('Internacional (kg, cm, g)', SETTLED);
      await inUnits(on, { weight: '82,5 kg', waist: '86,0 cm' });
      await inDiary(on, '100 g');
      await loadOnScreen(on, 'kg', '20');
    }
  });

  await test.step('uma unidade para cada tipo: só a carga em libras, e a tela diz "Personalizado" (MEMBRO-012 C03)', async () => {
    // From Imperial, so that kg, cm and g are each a change.
    await chooseUnits(page, env, async (sheet) => {
      await tick(sheet.getByRole('radio', { name: /^Imperial/ }));
      await tick(sheet.getByRole('radio', { name: /^Personalizar por tipo de medida/ }));
      for (const [group, unit] of [['Peso corporal', 'kg'], ['Medidas do corpo', 'cm'], ['Carga dos treinos', 'lb'], ['Alimentos', 'g, ml']]) {
        await unitOf(sheet, group, unit).click();
        await expect(unitOf(sheet, group, unit)).toBeChecked();
      }
    });
    await expect(row(page, /^Unidades/)).toContainText('Personalizado');
    await inUnits(page, { weight: '82,5 kg', waist: '86,0 cm' });
    await inDiary(page, '100 g');
  });

  await test.step('os 20 kg já registrados aparecem como 44,1 lb, e o serviço continua com 20 kg (MEMBRO-012 C04)', async () => {
    await loadOnScreen(page, 'lb', '44,1');
  });

  await test.step('a série seguinte entra em libras: 45 lb digitados, 20,41 kg guardados (MEMBRO-012 C03)', async () => {
    const commands = watchCommands(page);
    await page.getByRole('textbox', { name: 'Carga da série 2' }).fill('45');
    await button(page, 'Registrar série 2').click();
    await commands.settled();
    const answer = page.waitForResponse((response) => /\/queries\/GetActiveWorkoutSession/.test(response.url()) && response.ok());
    await page.reload();
    expect(await (await answer).text()).toMatch(/"loadKg":20\.41\b/);
    await expect(page.getByRole('table').getByRole('row').nth(2).getByRole('cell').nth(1)).toHaveText('45');
  });

  await test.step('Lia escolhe inglês para ela: o app dela muda, o da Ana não, e as Preferências dela não têm ação de família (MEMBRO-011 C07)', async () => {
    await nav(own).getByRole('link', { name: 'Família', exact: true }).click();
    await main(own).getByRole('link', { name: /^Preferências/ }).click();
    await expect(title(own, 'Preferências')).toBeVisible();
    await expect(main(own)).toContainText('Mudam só o que você vê. Os adultos da família continuam cuidando do seu perfil.');
    const commands = watchCommands(own);
    await row(own, /^Idioma/).click();
    await pickLanguage(own, 'Idioma', 'English (US)');
    await commands.settled();
    await expect(title(own, 'Preferences')).toBeVisible();
    await expect(nav(own).getByRole('link', { name: 'Family', exact: true })).toBeVisible();
    for (const role of ['button', 'link']) await expect(main(own).getByRole(role, { name: /member|invite|leave|remove|delete|rename|training defaults/i })).toHaveCount(0);
    await page.reload();
    await expect(nav(page).getByRole('link', { name: 'Família', exact: true })).toBeVisible(SETTLED);
  });

  await device.context.close();
  await liaContext.close();
});
