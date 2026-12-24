// Journey 01 — The adult's Home (module 07). Black box against the real dev environment (ADR-0066): an empty test
// account creates its family and reads its Home: the date, the profile, the first steps and where they lead, then, on
// other browsers, the notice and the next meal of a draft menu and the first steps dismissed for good. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-INI-RESUMO-001 · C07 Data por extenso no idioma do app; C08 Avatar leva ao próprio perfil
//   RF-INI-PASSOS-001 · C02 Cada passo leva à tela certa
//   RF-INI-PASSOS-002 · C01 Passo concluído; C02 Treino cadastrado
//   RF-INI-PASSOS-003 · C01 Dispensar
//   RF-INI-RESUMO-002 · C01 Cardápio da semana em rascunho
//   RF-INI-RESUMO-003 · C07 Cardápio ainda em rascunho; C08 Semana sem cardápio
//   RF-INI-RESUMO-004 · C02 Sem plano de treino
//   RF-INI-RESUMO-006 · C01 Módulos futuros não aparecem
//   RF-INI-ATALHO-001 · C03 Sem atalhos
//   RF-INI-ATALHO-003 · C02 Cinco destinos ou menos
// Out of this list: the fourth first step and the assistant on the Home (DIV-209).
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const steps = (page) => page.getByRole('region', { name: 'Primeiros passos' });

const openHome = async (page) => {
  await nav(page).getByRole('link', { name: 'Início' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /, Marina$/ })).toBeVisible();
};

const enter = async (page, env, account) => {
  await openSignIn(page, env);
  await signInWithPassword(page, account);
};

test('[RF-INI-RESUMO-001][RF-INI-PASSOS-001][RF-INI-PASSOS-002][RF-INI-PASSOS-003][RF-INI-RESUMO-002][RF-INI-RESUMO-003][RF-INI-RESUMO-004][RF-INI-RESUMO-006][RF-INI-ATALHO-001][RF-INI-ATALHO-003] 01 início do adulto', async ({ page, browser, env, accounts }) => {
  test.setTimeout(300_000);
  const account = await accounts.create('Marina Teste');

  await test.step('pré-voo: conta de teste vazia; entra, aceita os termos e cria a família', async () => {
    await enter(page, env, account);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page.getByRole('heading', { name: 'Criar sua família' })).toBeHidden();
    // Without a reload the nutrition screens ask with an empty family (DIV-186); no case counted here is that scenario.
    await page.reload();
    await openHome(page);
  });

  await test.step('data por extenso em pt-BR; sem cardápio nem plano de treino, sem esses cartões; sem atalhos nem módulos futuros (RESUMO-001 C07, RESUMO-003 C08, RESUMO-004 C02, RESUMO-006 C01, ATALHO-001 C03, ATALHO-003 C02)', async () => {
    const today = await page.evaluate(() => new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }));
    await expect(main(page).getByText(today, { exact: false }).or(main(page).getByText(today[0].toUpperCase() + today.slice(1)))).toBeVisible();
    await expect(main(page).getByText(/^Próxima refeição/)).toHaveCount(0);
    await expect(main(page).getByText(/^Próximo treino/)).toHaveCount(0);
    await expect(nav(page).getByRole('link')).toHaveText(['Início', 'Alimentação', 'Saúde', 'Família']);
    await expect(main(page).getByRole('region', { name: /Atalhos/ })).toHaveCount(0);
    await expect(main(page)).not.toContainText(/Calendário|Tarefas/);
  });

  await test.step('o avatar abre o próprio perfil em Família (RESUMO-001 C08)', async () => {
    await main(page).getByRole('link', { name: 'Seu perfil' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Família' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Seu perfil' })).toBeVisible();
    await openHome(page);
  });

  await test.step('Adicionar membros abre Família com a ação de adicionar e marca Família na navegação (PASSOS-001 C02)', async () => {
    await expect(steps(page).getByRole('link', { name: 'Adicionar membros' })).toBeVisible();
    await steps(page).getByRole('link', { name: 'Adicionar membros' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Família' })).toBeVisible();
    await expect(main(page).getByRole('link', { name: 'Adicionar membro' })).toBeVisible();
    await expect(nav(page).getByRole('link', { name: 'Família' })).toHaveAttribute('aria-current', 'page');
    await expect(nav(page).getByRole('link', { name: 'Início' })).not.toHaveAttribute('aria-current', 'page');
    await openHome(page);
  });

  await test.step('a família cadastra a primeira receita e o primeiro treino e gera um cardápio em rascunho; de volta ao Início, cada passo feito sai da lista (PASSOS-002 C01 e C02)', async () => {
    await steps(page).getByRole('link', { name: 'Cadastrar a primeira receita' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Nova receita' })).toBeVisible();
    await page.getByLabel('Nome', { exact: true }).fill('Arroz branco');
    for (const meal of ['Café da manhã', 'Almoço e jantar', 'Lanches']) await page.getByRole('checkbox', { name: meal }).check();
    await page.getByLabel('Rende (porções)').fill('2');
    await page.getByRole('button', { name: 'Adicionar ingrediente' }).click();
    await page.getByRole('searchbox', { name: 'Buscar alimento' }).fill('arroz branco cozido');
    await page.getByRole('button', { name: /^Arroz, branco, grão longo, comum, enriquecido, cozido / }).first().click();
    await page.getByLabel('Quanto?').fill('300');
    await page.getByRole('combobox', { name: 'Medida' }).selectOption({ label: 'gramas' });
    await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
    await page.getByRole('button', { name: 'Salvar receita' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Arroz branco' })).toBeVisible();

    await openHome(page);
    // Same visit, no reload: the Home reads again and waits for what was just written (DIV-210, ADR-0078).
    await expect(steps(page).getByRole('link', { name: 'Cadastrar o primeiro treino' })).toBeVisible();
    await expect(steps(page).getByRole('link', { name: 'Cadastrar a primeira receita' })).toHaveCount(0);
    await steps(page).getByRole('link', { name: 'Cadastrar o primeiro treino' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Novo treino' })).toBeVisible();
    await page.getByRole('link', { name: 'Adicionar exercício' }).click();
    await page.getByRole('searchbox', { name: 'Buscar exercício' }).fill('supino reto');
    await tick(page.getByRole('checkbox', { name: 'Escolher Supino reto com barra', exact: true }));
    await page.getByRole('button', { name: /^Adicionar 1/ }).click();
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill('Treino A');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('list', { name: 'Treinos' }).getByRole('link').filter({ hasText: 'Treino A' })).toBeVisible();

    await openHome(page);
    await expect(steps(page).getByRole('link', { name: 'Adicionar membros' })).toBeVisible();
    await expect(steps(page).getByRole('link', { name: 'Cadastrar o primeiro treino' })).toHaveCount(0);

    await nav(page).getByRole('link', { name: 'Alimentação' }).click();
    await nav(page).getByRole('link', { name: 'Cardápio' }).click();
    await main(page).getByRole('button', { name: 'Gerar cardápio' }).click();
    await page.getByRole('dialog', { name: /^Gerar cardápio/ }).getByRole('button', { name: 'Gerar' }).click();
    await expect(main(page)).toContainText('· rascunho');
  });

  await test.step('ao abrir o app, o aviso do rascunho leva ao cardápio da semana e a próxima refeição tem o selo; dispensar os primeiros passos vale nas próximas aberturas (RESUMO-002 C01, RESUMO-003 C07, PASSOS-003 C01)', async () => {
    const week = (await main(page).getByText(/\d+ a \d+ de \S+/).first().innerText()).match(/\d+ a \d+ de \S+/)[0];
    const other = await browser.newContext({ locale: 'pt-BR' });
    try {
      const second = await other.newPage();
      await enter(second, env, account);
      await expect(second.getByRole('heading', { level: 1, name: /, Marina$/ })).toBeVisible();
      const notice = main(second).getByRole('region', { name: 'O rascunho do cardápio está pronto para você revisar' });
      await expect(notice).toContainText(`Semana de ${week}`);
      await expect(main(second).getByRole('link', { name: /^Próxima refeição · .* Arroz branco Rascunho$/ })).toBeVisible();
      await steps(second).getByRole('button', { name: 'Dispensar' }).click();
      await expect(steps(second)).toHaveCount(0);
      await notice.getByRole('link', { name: 'Revisar cardápio' }).click();
      await expect(second.getByRole('heading', { level: 1, name: 'Cardápio' })).toBeVisible();
      await expect(main(second)).toContainText(week);
      await expect(main(second)).toContainText('· rascunho');
    } finally {
      await other.close();
    }
    const third = await browser.newContext({ locale: 'pt-BR' });
    try {
      const again = await third.newPage();
      await enter(again, env, account);
      await expect(again.getByRole('heading', { level: 1, name: /, Marina$/ })).toBeVisible();
      await expect(main(again).getByRole('link', { name: /^Próxima refeição/ })).toBeVisible();
      await expect(steps(again)).toHaveCount(0);
    } finally {
      await third.close();
    }
  });
});
