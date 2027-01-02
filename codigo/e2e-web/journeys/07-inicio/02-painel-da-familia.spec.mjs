// Journey 02 — The Home panel of a family with a day going on (module 07). Black box against the real dev environment
// (ADR-0066): Marina and Rui, adults, and Lia, a dependent, have a menu, a target, a plan and a day in progress; each
// widget tells it, opens the screen of its module, and Rui completes his day. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-INI-PAINEL-001 · C04 Widget leva ao módulo dono
//   RF-INI-PAINEL-002 · C01 Um anel por membro; C03 Tocar no membro abre o diário dele
//   RF-INI-PAINEL-003 · C01 Próxima refeição em destaque; C04 Tocar abre o cardápio de hoje
//   RF-INI-PAINEL-004 · C01 Treino do dia por membro
//   RF-INI-PAINEL-005 · C01 Pontos da semana; C02 Tocar abre os treinos
//   RF-INI-PAINEL-006 · C01 Andamento do objetivo em anel
//   RF-INI-PAINEL-007 · C01 Dia completo
//   RF-INI-PAINEL-008 · C02 Sequência cresce no dia feito (from zero to the first day)
//   RF-INI-PAINEL-010 · C01 Adultos e dependentes
//   RF-INI-PAINEL-011 · C01 Resumo do dia no topo; C05 Tocar abre o diário
//   RF-INI-PAINEL-012 · C01 Semana do cardápio; C05 Tocar abre o cardápio da semana
//   RF-INI-PASSOS-003 · C01 Dispensar; C02 Dispensar vale só para quem dispensou
//   RF-INI-RESUMO-002 · C01 Cardápio da semana em rascunho; C06 Nada pendente
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

// The people of this journey live where it is between 19:00 and 19:59 now, before dinner and with the other meals of
// the day behind: the time zone of the browser, a setting of the person's device; no clock is changed.
const ahead = ((19 - new Date().getUTCHours() + 36) % 24) - 12;
const timezoneId = ahead === 0 ? 'Etc/GMT' : `Etc/GMT${ahead > 0 ? '-' : '+'}${Math.abs(ahead)}`;
test.use({ timezoneId });

const MEALS = ['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar'];
const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
/** "12 a 18 de janeiro" or, over the turn of a month, "28 de dezembro a 3 de janeiro". */
const WEEK = /\d+(?: de \S+)? a \d+ de \S+/;
const SETTLED = { timeout: 30_000 };
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const sections = (page) => page.getByRole('navigation', { name: 'Seções de saúde' });
const widget = (page, name) => main(page).getByRole('link', { name });
const guide = (page) => page.getByRole('region', { name: /^Prepare / });
const meal = (page, name) => page.getByRole('article', { name });
const whoseWorkouts = (page) => page.getByRole('group', { name: 'De quem são os treinos' });
const planWeek = (page) => page.getByRole('list', { name: 'Semana do plano' });
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const number = (text) => Number(text.replace(/\./g, ''));

const refuseCookies = (page) => page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();

const openHome = async (page) => {
  await nav(page).getByRole('link', { name: 'Início' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /^Boa noite, / })).toBeVisible();
};

/** What another account did reaches this Home by "Atualizar": presses it until `check` holds. */
const seen = async (page, check) => {
  await expect(async () => {
    await main(page).getByRole('button', { name: 'Atualizar' }).click({ timeout: 5_000 });
    await check({ timeout: 4_000 });
  }).toPass({ timeout: 60_000 });
};

const openDiary = async (page) => {
  await nav(page).getByRole('link', { name: 'Alimentação' }).click();
  await nav(page).getByRole('link', { name: 'Diário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
};

const newRecipe = async (page, { name, category, query, food, grams }) => {
  await nav(page).getByRole('link', { name: 'Receitas' }).click();
  await main(page).getByRole('button', { name: /^(Adicionar|Criar receita)$/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nova receita' })).toBeVisible();
  await page.getByLabel('Nome', { exact: true }).fill(name);
  await page.getByRole('checkbox', { name: category }).check();
  await page.getByLabel('Rende (porções)').fill('2');
  await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
  await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill(query);
  await page.getByRole('button', { name: new RegExp(`^${escape(food)} `) }).first().click();
  await page.getByLabel('Quanto?').fill(String(grams));
  await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar receita' }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
};

/** A target of `kcal` split 50/20/30, set from the diary. */
const setTarget = async (page, kcal) => {
  await openDiary(page);
  await page.getByRole('region', { name: 'Resumo do dia' }).getByRole('link', { name: 'Definir meta' }).click();
  await main(page).getByRole('link', { name: 'Definir em gramas' }).click();
  await page.getByRole('radio', { name: 'Calorias e %' }).check();
  await page.getByLabel('Calorias por dia').fill(String(kcal));
  await page.getByRole('textbox', { name: 'Carboidrato', exact: true }).fill('50');
  await page.getByRole('textbox', { name: 'Proteína', exact: true }).fill('20');
  await page.getByRole('textbox', { name: 'Gordura', exact: true }).fill('30');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Meta salva.' })).toBeVisible();
};

const quickCalories = async (page, mealName, kcal, macros = {}) => {
  await openDiary(page);
  await meal(page, mealName).getByRole('link', { name: 'Adicionar' }).click();
  await page.getByRole('button', { name: 'Calorias rápidas' }).click();
  await page.getByLabel('Descrição (opcional)').fill('Refeição fora');
  await page.getByLabel('Calorias', { exact: true }).fill(String(kcal));
  for (const [name, grams] of Object.entries(macros)) await page.getByLabel(`${name} (opcional)`).fill(String(grams));
  await page.getByRole('button', { name: 'Registrar' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Refeição fora registrado' })).toBeVisible();
};

/** Builds a plan by weekday with one workout, on `day`, for whoever the Workouts screen shows; the other days are rest. */
const planWorkout = async (page, { name, day, at }) => {
  await main(page).getByRole('button', { name: 'Criar plano de treino' }).click();
  const create = page.getByRole('dialog', { name: 'Criar plano de treino' });
  await create.getByRole('textbox', { name: 'Nome' }).fill('Plano da semana');
  await create.getByRole('radio', { name: 'Por dia da semana' }).click();
  await create.getByRole('button', { name: 'Salvar' }).click();
  const sheet = page.getByRole('dialog', { name: 'Novo treino' });
  await sheet.getByRole('textbox', { name: 'Nome do treino' }).fill(name);
  await sheet.getByRole('radio', { name: day }).click();
  await sheet.getByRole('button', { name: 'Escolher exercícios' }).click();
  await page.getByRole('searchbox', { name: 'Buscar exercício' }).fill('Agachamento livre');
  await tick(page.getByRole('checkbox', { name: 'Escolher Agachamento livre', exact: true }));
  await page.getByRole('button', { name: /^Adicionar 1/ }).click();
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(planWeek(page).getByRole('listitem', { name: `${day} · ${name}` })).toBeVisible(SETTLED);
  if (!at) return;
  // The time of a day is in the sheet of the week, behind "use a workout that exists".
  await main(page).getByRole('button', { name: 'Adicionar treino' }).click();
  await page.getByRole('button', { name: 'Usar um treino que já existe' }).click();
  const week = page.getByRole('dialog', { name: 'Por dia da semana' });
  await week.getByLabel(`Horário de ${day}`).fill(at);
  await week.getByRole('button', { name: 'Salvar' }).click();
  await expect(main(page)).toContainText(`hoje ${at}`, SETTLED);
};

const openWorkouts = async (page) => {
  await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Treinos' })).toBeVisible();
};

const recordWeight = async (page, kg) => {
  await main(page).getByRole('button', { name: 'Registrar medida' }).click();
  const sheet = page.getByRole('dialog', { name: 'Registrar medida' });
  await sheet.getByRole('textbox', { name: 'Peso' }).fill(String(kg));
  await sheet.getByRole('button', { name: 'Salvar registro' }).click();
  await expect(page.getByText('Registro salvo.', { exact: true })).toBeVisible();
};

test('[RF-INI-PAINEL-001][RF-INI-PAINEL-002][RF-INI-PAINEL-003][RF-INI-PAINEL-004][RF-INI-PAINEL-005][RF-INI-PAINEL-006][RF-INI-PAINEL-007][RF-INI-PAINEL-008][RF-INI-PAINEL-010][RF-INI-PAINEL-011][RF-INI-PAINEL-012][RF-INI-PASSOS-003][RF-INI-RESUMO-002] 02 painel da família', async ({ page, env, accounts, browser }) => {
  test.setTimeout(900_000);
  const marina = await accounts.create('Marina Teste');
  const rui = await accounts.create('Rui Teste');
  const ruiContext = await browser.newContext({ locale: 'pt-BR', timezoneId });
  const ruiPage = await ruiContext.newPage();
  for (const p of [page, ruiPage]) p.setDefaultTimeout(30_000);
  const { today, tomorrow } = await page.evaluate((names) => ({ today: names[new Date().getDay()], tomorrow: names[(new Date().getDay() + 1) % 7] }), WEEKDAYS);

  await test.step('pré-voo: Marina cria a família com a dependente Lia e convida o Rui, que aceita e vira administrador', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, marina);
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
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Rui');
    await page.getByRole('button', { name: 'Compartilhar convite' }).click();
    const link = dialog(page).getByRole('textbox', { name: 'Link do convite' });
    await expect(link).toHaveValue(/\/invite\//);
    const token = new URL(await link.inputValue()).pathname.split('/').pop();
    await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
    await ruiPage.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(`/invite/${token}?accept=1`)}`);
    await signInWithPassword(ruiPage, rui);
    await expect(ruiPage).toHaveURL(/\/home$/, SETTLED);
    await refuseCookies(ruiPage);
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    const row = page.getByRole('link', { name: /Conta Google ·/ }).filter({ hasText: 'Rui' });
    await expect(async () => {
      await page.getByRole('button', { name: 'Atualizar' }).click({ timeout: 5_000 });
      await expect(row).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 60_000 });
    await row.click();
    await page.getByRole('button', { name: 'Tornar administrador' }).click();
    await dialog(page).getByRole('button', { name: 'Tornar administrador' }).click();
    await expect(page.getByRole('button', { name: 'Remover papel de administrador' })).toBeVisible(SETTLED);
    await page.reload();
    await openHome(page);
  });

  await test.step('dispensar os primeiros passos vale só para Marina: o Rui, administrador, ainda vê o guia (PASSOS-003 C01 e C02)', async () => {
    await expect(guide(page)).toBeVisible(SETTLED);
    await guide(page).getByRole('button', { name: 'Dispensar' }).click();
    await expect(guide(page)).toHaveCount(0);
    await ruiPage.reload();
    await openHome(ruiPage);
    await expect(guide(ruiPage)).toBeVisible(SETTLED);
  });

  await test.step('três receitas, a meta de 2.100 kcal da Marina e o cardápio da semana em rascunho', async () => {
    await nav(page).getByRole('link', { name: 'Alimentação' }).click();
    await newRecipe(page, { name: 'Banana amassada', category: 'Café da manhã', query: 'banana', food: 'Bananas, cruas', grams: 240 });
    await newRecipe(page, { name: 'Frango grelhado', category: 'Almoço e jantar', query: 'peito de frango grelhado', food: 'Frango, peito, sem pele, sem osso, só a carne, grelhado', grams: 300 });
    await newRecipe(page, { name: 'Iogurte com aveia', category: 'Lanches', query: 'iogurte natural desnatado', food: 'Iogurte, natural, desnatado', grams: 300 });
    await setTarget(page, 2100);
    await setTarget(ruiPage, 1800);
    await nav(page).getByRole('link', { name: 'Cardápio' }).click();
    await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    await expect(main(page)).toContainText('· rascunho', SETTLED);
  });

  await test.step('o aviso do rascunho leva ao cardápio da semana; em outro navegador os passos dispensados não voltam; aprovado, não há aviso (RESUMO-002 C01 e C06, PASSOS-003 C01)', async () => {
    const week = (await main(page).getByText(WEEK).first().innerText()).match(WEEK)[0];
    const other = await browser.newContext({ locale: 'pt-BR', timezoneId });
    try {
      const second = await other.newPage();
      await openSignIn(second, env);
      await signInWithPassword(second, marina);
      const notice = main(second).getByRole('region', { name: 'O rascunho do cardápio está pronto para você revisar' });
      await expect(notice).toContainText(`Semana de ${week}`, SETTLED);
      await expect(widget(second, /^Cardápio de hoje, Rascunho, /)).toBeVisible();
      await expect(guide(second)).toHaveCount(0);
      await notice.getByRole('link', { name: 'Revisar cardápio' }).click();
      await expect(second.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
      await expect(main(second)).toContainText(week);
      await expect(main(second)).toContainText('· rascunho');
    } finally {
      await other.close();
    }
    await main(page).getByRole('button', { name: 'Aprovar' }).click();
    await page.getByRole('alertdialog', { name: /^Aprovar o cardápio/ }).getByRole('button', { name: 'Aprovar' }).click();
    await expect(main(page)).toContainText('· aprovado', SETTLED);
    await openHome(page);
    await expect(widget(page, /^Cardápio de hoje, Próxima · /)).toBeVisible(SETTLED);
    await expect(main(page).getByRole('link', { name: 'Revisar cardápio' })).toHaveCount(0);
    await expect(main(page).getByRole('button', { name: 'Dispensar' })).toHaveCount(0);
  });

  await test.step('às 19h, o jantar é a próxima refeição e as outras três já passaram (PAINEL-003 C01)', async () => {
    const today = widget(page, 'Cardápio de hoje, Próxima · Jantar · Frango grelhado');
    await expect(today).toBeVisible();
    await expect(today.getByRole('listitem')).toHaveText([/^Café\s*Banana amassada$/, /^Almoço\s*Frango grelhado$/, /^Lanche\s*Iogurte com aveia$/, /^Jantar\s*Frango grelhado$/]);
    // Past and next are told by the look of each meal.
    for (const i of [0, 1, 2]) await expect(today.getByRole('listitem').nth(i)).toHaveClass(/mfp-widget-meal--past/);
    await expect(today.getByRole('listitem').nth(3)).toHaveClass(/mfp-widget-meal--next/);
  });

  await test.step('o toque abre "Hoje" do Cardápio, com o jantar, e a seta de voltar leva à semana (PAINEL-003 C04)', async () => {
    await widget(page, /^Cardápio de hoje, /).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Hoje' })).toBeVisible();
    await expect(nav(page).getByRole('link', { name: 'Alimentação' })).toHaveAttribute('aria-current', 'page');
    await expect(main(page).getByText('Frango grelhado').first()).toBeVisible(SETTLED);
    await main(page).getByRole('link', { name: 'Voltar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
    await openHome(page);
  });

  await test.step('1.240 de 2.100 kcal: "Restam 860 kcal" abaixo da saudação, com as barras de cada macro, e o toque abre o diário de hoje (PAINEL-011 C01 e C05)', async () => {
    await quickCalories(page, 'Café da manhã', 1240, { Carboidrato: 150, Proteína: 60, Gordura: 40 });
    await openHome(page);
    const summary = widget(page, 'Seu resumo do dia: restam 860 kcal. Abrir o diário');
    await expect(summary).toBeVisible(SETTLED);
    await expect(summary).toContainText('Restam 860 kcal');
    await expect(summary).toContainText('1.240 de 2.100 kcal');
    for (const bar of ['Carboidrato: 150 de 263 g', 'Proteína: 60 de 105 g', 'Gordura: 40 de 70 g']) await expect(summary.getByLabel(bar)).toBeVisible();
    const y = async (locator) => (await locator.boundingBox()).y;
    expect(await y(summary)).toBeLessThan(await y(main(page).getByRole('region', { name: 'Diário da família' })));
    await summary.click();
    await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
    await expect(main(page).getByRole('button', { name: /Escolher outra data$/ })).toContainText('Hoje');
    await expect(page.getByRole('region', { name: 'Resumo do dia' })).toContainText('1.240');
  });

  await test.step('os planos: Marina treina hoje às 21:00, Lia folga hoje, Rui treina hoje', async () => {
    await openWorkouts(page);
    await planWorkout(page, { name: 'Treino A', day: today, at: '21:00' });
    await whoseWorkouts(page).getByRole('link', { name: 'Lia' }).click();
    await planWorkout(page, { name: 'Treino da Lia', day: tomorrow });
    await openWorkouts(ruiPage);
    await planWorkout(ruiPage, { name: 'Treino B', day: today });
  });

  await test.step('objetivo da Marina: de 90 para 80 kg, agora com 84 (PAINEL-006 C01)', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await sections(page).getByRole('link', { name: 'Medidas' }).click();
    // Health keeps the member of the last screen (Lia, whose plan was made above).
    await main(page).getByRole('link', { name: 'Você', exact: true }).click();
    await recordWeight(page, 90);
    await main(page).getByRole('link', { name: /^Peso/ }).click();
    await main(page).getByRole('link', { name: 'Criar objetivo de peso' }).click();
    await expect(page.getByRole('textbox', { name: 'Valor de partida' })).toHaveValue('90,0');
    await page.getByRole('textbox', { name: 'Alvo' }).fill('80');
    await main(page).getByRole('button', { name: 'Criar objetivo' }).click();
    await expect(page.getByText('Objetivo criado: Chegar a 80 kg.')).toBeVisible();
    await sections(page).getByRole('link', { name: 'Medidas' }).click();
    await recordWeight(page, 84);
    await openHome(page);
    await expect(widget(page, 'Objetivos, Chegar a 80 kg, 60%')).toBeVisible(SETTLED);
  });

  await test.step('Rui come o planejado nas quatro refeições, chega a 1.800 kcal e faz o treino: dia completo e sequência de 1 dia (PAINEL-007 C01, PAINEL-008 C02)', async () => {
    await openHome(ruiPage);
    await expect(widget(ruiPage, /^Sequência, 0 dias, Complete o primeiro dia/)).toBeVisible(SETTLED);
    await openDiary(ruiPage);
    for (const name of MEALS) {
      await meal(ruiPage, name).getByRole('button', { name: 'Comi o planejado' }).click();
      await dialog(ruiPage).getByRole('button', { name: 'Registrar tudo' }).click();
      await expect(meal(ruiPage, name).getByRole('button', { name: / · do cardápio, / })).toBeVisible();
    }
    await openHome(ruiPage);
    const energy = widget(ruiPage, /^Seu resumo do dia: restam [\d.]+ kcal/);
    await expect(energy).toBeVisible(SETTLED);
    const left = number((await energy.getAttribute('aria-label')).match(/restam ([\d.]+) kcal/)[1]);
    // One more than what is left: the recipes add up to a fraction of a calorie, and the target has to be reached. The total ends from 1.800 to 1.802.
    await quickCalories(ruiPage, 'Jantar', left + 1);
    await openHome(ruiPage);
    await expect(widget(ruiPage, /^Dia completo, 4 de 5, Falta o treino$/)).toBeVisible(SETTLED);
    await openWorkouts(ruiPage);
    await ruiPage.getByRole('group', { name: 'Ação principal' }).getByRole('button', { name: /^Iniciar (este )?treino/ }).click();
    await ruiPage.getByRole('textbox', { name: 'Carga da série 1' }).fill('40');
    await ruiPage.getByRole('button', { name: 'Registrar série 1' }).click();
    await expect(ruiPage.getByRole('button', { name: 'Corrigir série 1' })).toBeVisible();
    await ruiPage.getByRole('button', { name: 'Última página: resumo do treino' }).first().click();
    await ruiPage.getByRole('region', { name: 'Resumo do treino' }).getByRole('button', { name: 'Salvar treino' }).click();
    await ruiPage.getByRole('button', { name: 'Salvar assim' }).click();
    await expect(ruiPage.getByText(/^Treino salvo\./)).toBeVisible();
    await openHome(ruiPage);
    await expect(widget(ruiPage, /^Dia completo, 5 de 5, Completo$/)).toBeVisible(SETTLED);
    const streak = widget(ruiPage, /^Sequência, 1 dia, Hoje completo/);
    await expect(streak).toBeVisible();
    // The lit flame is the look of the widget.
    await expect(streak).toHaveClass(/mfp-widget--streak/);
    await expect(streak).not.toHaveClass(/mfp-widget--off/);
  });

  await test.step('Marina vê os três no Diário, no Treino de hoje e na Semana de treinos, e o visto no anel do Rui (PAINEL-002 C01, PAINEL-004 C01, PAINEL-005 C01, PAINEL-007 C01, PAINEL-010 C01)', async () => {
    await openHome(page);
    const diary = main(page).getByRole('region', { name: 'Diário da família' });
    await seen(page, (within) => expect(diary.getByRole('link', { name: /^Rui, 1\.80[012] de 1\.800 calorias, dia completo$/ })).toBeVisible(within));
    await expect(diary.getByRole('link')).toHaveCount(3);
    await expect(diary.getByRole('link', { name: 'Marina Teste, 1.240 de 2.100 calorias' })).toContainText('59%');
    await expect(diary.getByRole('link', { name: /^Rui, 1\.80[012] de 1\.800 calorias, dia completo$/ })).toContainText('meta atingida');
    await expect(diary.getByRole('link', { name: 'Lia, 0 de 4 refeições' })).toBeVisible();
    const workout = widget(page, /^Treino de hoje, 1 de 2 feitos, /);
    await expect(workout).toBeVisible();
    await expect(workout).toHaveAccessibleName(/Marina Teste 21:00/);
    await expect(workout).toHaveAccessibleName(/Rui feito/);
    await expect(workout).toHaveAccessibleName(/Lia folga/);
    const week = widget(page, 'Semana de treinos, 1 treino nesta semana');
    await expect(week).toBeVisible();
    // The row of days is decoration for a screen reader: a dot of the member's colour on the day they trained.
    await expect(week.locator('.mfp-widget-week__day')).toHaveCount(7);
    await expect(week.locator('.mfp-widget-week__day--today .mfp-widget-week__dot')).toHaveCount(1);
  });

  await test.step('a semana do cardápio: as datas, 1 refeição registrada pela Marina e um ponto por refeição; o toque abre o Cardápio (PAINEL-012 C01 e C05)', async () => {
    const week = widget(page, /^Cardápio da semana, /);
    const name = await week.getAttribute('aria-label');
    const [, range, total] = name.match(/^Cardápio da semana, (\d+ (?:de \S+ )?a \d+ de \S+), 1 de (\d+) refeições registradas/);
    await expect(week.locator('.mfp-widget-plan__day')).toHaveCount(7);
    await expect(week.locator('.mfp-widget-plan__meal')).toHaveCount(Number(total));
    await expect(week.locator('.mfp-widget-plan__meal--logged')).toHaveCount(1);
    await expect(week.locator('.mfp-widget-plan__day--today .mfp-widget-plan__meal--logged')).toHaveCount(1);
    await week.click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
    await expect(main(page)).toContainText(range);
    await expect(nav(page).getByRole('link', { name: 'Alimentação' })).toHaveAttribute('aria-current', 'page');
  });

  await test.step('Treino de hoje abre o plano e Semana de treinos abre Treinos, em Saúde; o anel do Rui abre o diário dele de hoje (PAINEL-001 C04, PAINEL-005 C02, PAINEL-002 C03)', async () => {
    for (const name of [/^Treino de hoje, /, /^Semana de treinos, /]) {
      await openHome(page);
      await widget(page, name).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Treinos' })).toBeVisible();
      await expect(planWeek(page).getByRole('listitem', { name: `${today} · Treino A` })).toBeVisible();
      await expect(nav(page).getByRole('link', { name: 'Saúde', exact: true })).toHaveAttribute('aria-current', 'page');
    }
    await openHome(page);
    await main(page).getByRole('region', { name: 'Diário da família' }).getByRole('link', { name: /^Rui, / }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Diário' })).toBeVisible();
    await expect(main(page).getByRole('radiogroup', { name: 'De quem são os dados' }).getByRole('radio', { name: 'Rui' })).toBeChecked();
    await expect(main(page).getByRole('button', { name: /Escolher outra data$/ })).toContainText('Hoje');
    await expect(nav(page).getByRole('link', { name: 'Alimentação' })).toHaveAttribute('aria-current', 'page');
  });

  await ruiContext.close();
});
