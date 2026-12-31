// Journey 07 of module 03 — The guided workout page by page. Black box against the real dev environment (ADR-0066): one
// empty test account creates its family with a dependent, starts an empty workout, drops it for a saved one, walks its
// pages with the pause, the rest and a superset, corrects a set in the summary, saves the changes, beats a record in a
// second session and discards it, and then leads the workout of the dependent. Nothing is mocked or intercepted.
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const dayExercises = (page) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem');
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
const whose = (page) => page.getByRole('group', { name: 'De quem são os treinos' });
const sets = (page) => page.getByRole('table').getByRole('row');
const timer = (page) => page.getByRole('timer');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const load = (page, n) => page.getByRole('textbox', { name: `Carga da série ${n}` });
const summaryOf = (page) => page.getByRole('region', { name: 'Resumo do treino' });
const openSummary = (page) => page.getByRole('button', { name: 'Última página: resumo do treino' }).first().click();
const skipRest = async (page) => {
  await button(page, 'Pular descanso').click();
  await expect(timer(page)).toHaveCount(0);
};

test.use({ hasTouch: true });

/** One finger across the screen, sent by the browser as a real touch. */
const swipe = async (page, direction) => {
  const { width, height } = page.viewportSize();
  const y = Math.round(height / 2);
  const [from, to] = direction === 'left' ? [width * 0.7, width * 0.3] : [width * 0.3, width * 0.7];
  const touch = await page.context().newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y }] });
  for (const part of [0.25, 0.5, 0.75, 1]) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from + (to - from) * part, y }] });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await touch.detach();
};

test('[RF-SAU-EXECUCAO-001][RF-SAU-EXECUCAO-002][RF-SAU-EXECUCAO-004][RF-SAU-EXECUCAO-005][RF-SAU-EXECUCAO-007][RF-SAU-EXECUCAO-008][RF-SAU-EXECUCAO-010][RF-SAU-EXECUCAO-011][RF-SAU-EXECUCAO-012][RF-SAU-EXERCICIO-005][RF-SAU-EXERCICIO-006][RF-SAU-TREINO-007][RF-SAU-TREINO-013] execução guiada página por página', async ({ page, env, accounts }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  const admin = await accounts.create('Ana Teste');
  let sessionAddress = '';

  await test.step('conta vazia: família com um dependente', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, admin);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Leo');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
  });

  await test.step('treino livre: a sessão começa vazia e o primeiro passo é adicionar exercício', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await page.getByRole('link', { name: 'Treino livre' }).click();
    await expect(page.getByRole('heading', { name: 'Treino livre' })).toBeVisible();
    await expect(button(page, 'Adicionar exercício')).toBeVisible();
    await page.getByRole('link', { name: /^Sair da execução/ }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Treino em andamento' })).toBeVisible();
  });

  await test.step('um treino de três exercícios, sem carga alvo', async () => {
    await page.getByRole('button', { name: 'Novo treino' }).click();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    const search = page.getByRole('searchbox', { name: 'Buscar exercício' });
    for (const name of ['Pullover com halter', 'Supino reto com barra', 'Remada curvada com barra']) {
      await search.fill(name);
      await tick(page.getByRole('checkbox', { name: `Escolher ${name}`, exact: true }));
    }
    await page.getByRole('button', { name: /^Adicionar 3/ }).click();
    await expect(dayExercises(page)).toHaveCount(3);
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill('Treino B');
    await button(page, 'Salvar').click();
    await workouts(page).filter({ hasText: 'Treino B' }).click();
    await expect(dayExercises(page)).toHaveCount(3);
    const opened = new URL(page.url());
    sessionAddress = `${opened.origin}${opened.pathname}/session?workout=${opened.searchParams.get('workout')}`;
  });

  await test.step('já há uma sessão em andamento: o app oferece continuar ou descartar e começar outra', async () => {
    await page.goto(sessionAddress);
    const conflict = page.getByRole('alertdialog', { name: 'Você já tem um treino em andamento' });
    await expect(conflict.getByRole('button', { name: 'Continuar a sessão' })).toBeVisible();
    await conflict.getByRole('button', { name: 'Descartar e começar outra' }).click();
    await expect(title(page, 'Pullover com halter')).toBeVisible();
    await button(page, 'Última página: resumo do treino').first().click();
    await button(page, 'Descartar treino').click();
    await dialog(page).getByRole('button', { name: 'Descartar', exact: true }).click();
    await expect(page.getByText('Treino em andamento')).toHaveCount(0);
  });

  await test.step('tocar num exercício do treino sem iniciar: séries e alvos, sem relógio nem campos; iniciar começa no primeiro', async () => {
    await workouts(page).filter({ hasText: 'Treino B' }).click();
    await dayExercises(page).nth(1).getByRole('link', { name: /Supino reto com barra/ }).click();
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    await expect(page.getByText('3 exercícios · 9 séries')).toBeVisible();
    await expect(button(page, 'Pausar o treino')).toHaveCount(0);
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await button(page, 'Iniciar treino').click();
    await expect(title(page, 'Pullover com halter')).toBeVisible();
    await expect(button(page, 'Pausar o treino')).toBeVisible();
  });

  await test.step('sem histórico não há indicação de carga; a carga da série 1, com duas casas, passa para a série 2', async () => {
    await expect(page.getByText(/^Sugestão:/)).toHaveCount(0);
    await load(page, 1).fill('23,75');
    await button(page, 'Registrar série 1').click();
    await expect(sets(page).nth(1)).toContainText('23,75');
    await expect(load(page, 2)).toHaveValue('23,75');
    // The first time of an exercise is never a record.
    await expect(page.getByText('Recorde', { exact: true })).toHaveCount(0);
  });

  await test.step('descanso: guardar o novo tempo, pausar e retomar, e o aviso do fim dentro do app', async () => {
    await button(page, 'Mais 15 segundos').click();
    await button(page, 'Usar 1:45 sempre').click();
    await expect(button(page, 'Descanso 1:45')).toBeVisible();
    await button(page, 'Pausar').click();
    await expect(timer(page)).toHaveAccessibleName(/^Descanso em pausa em \d+ segundos$/);
    const stopped = await timer(page).getAttribute('aria-label');
    const clock = await button(page, 'Pausar o treino').textContent();
    await expect(button(page, 'Pausar o treino')).not.toHaveText(clock);
    await expect(timer(page)).toHaveAccessibleName(stopped);
    await button(page, 'Retomar').click();
    await expect(timer(page)).toHaveAccessibleName(/^Descanso: faltam \d+ segundos$/);
    for (let i = 0; i < 5; i += 1) await button(page, 'Menos 15 segundos').click();
    await expect(page.getByText('Descanso acabou', { exact: true })).toBeVisible({ timeout: 45_000 });
  });

  await test.step('pausar o treino para o relógio; registrar uma série retoma', async () => {
    await button(page, 'Pausar o treino').click();
    const paused = button(page, 'Retomar o treino');
    await expect(paused).toContainText(/^Em pausa · /);
    const clock = await paused.textContent();
    await page.waitForTimeout(3_000);
    await expect(paused).toHaveText(clock);
    await paused.click();
    await expect(button(page, 'Pausar o treino')).toBeVisible();
    await button(page, 'Pausar o treino').click();
    await button(page, 'Registrar série 2').click();
    await expect(button(page, 'Corrigir série 2')).toBeVisible();
    await expect(button(page, 'Pausar o treino')).toBeVisible();
    await skipRest(page);
  });

  await test.step('passar de exercício pelos botões e deslizando; o que ficou pela metade aparece na barra', async () => {
    await button(page, 'Próximo exercício').click();
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    await expect(button(page, 'Exercício 1 de 3: Pullover com halter (2 de 3 séries feitas)')).toBeVisible();
    await button(page, 'Exercício anterior').click();
    await expect(title(page, 'Pullover com halter')).toBeVisible();
    await swipe(page, 'left');
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    await swipe(page, 'right');
    await expect(title(page, 'Pullover com halter')).toBeVisible();
    await swipe(page, 'left');
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
  });

  await test.step('o nome do exercício abre o detalhe e voltar cai no mesmo lugar', async () => {
    await title(page, 'Supino reto com barra').getByRole('link').click();
    await expect(page.getByRole('heading', { name: 'Como fazer' })).toBeVisible();
    await page.goBack();
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    await expect(page.getByText('Exercício 2 de 3', { exact: true })).toBeVisible();
    await expect(button(page, 'Registrar série 1')).toBeVisible();
  });

  await test.step('superset na sessão: sem descanso depois do primeiro, e a soma dos dois depois do segundo', async () => {
    await button(page, 'Mais ações do exercício').click();
    await dialog(page).getByRole('button', { name: /^Fazer em superset com o próximo/ }).click();
    await expect(page.getByText(/^Superset · 1 de 2: Supino reto com barra → Remada curvada com barra\./)).toBeVisible();
    await load(page, 1).fill('40');
    await button(page, 'Registrar série 1').click();
    await expect(title(page, 'Remada curvada com barra')).toBeVisible();
    await expect(timer(page)).toHaveCount(0);
    await load(page, 1).fill('30');
    await button(page, 'Registrar série 1').click();
    await expect(timer(page)).toHaveAccessibleName(/^Descanso: faltam 1[78]\d segundos$/);
    await skipRest(page);
  });

  await test.step('trocar por um exercício de peso corporal: só a coluna de repetições', async () => {
    await page.getByRole('button', { name: /^Exercício 3 de 3: Remada curvada com barra/ }).click();
    await expect(title(page, 'Remada curvada com barra')).toBeVisible();
    await button(page, 'Mais ações do exercício').click();
    await dialog(page).getByRole('button', { name: /^Trocar só hoje/ }).click();
    await dialog(page).getByRole('button', { name: 'Buscar outro exercício' }).click();
    await dialog(page).getByRole('searchbox', { name: 'Buscar exercício' }).fill('barra fixa');
    await dialog(page).getByRole('button', { name: /^Barra fixa Costas ·/ }).click();
    await expect(title(page, 'Barra fixa')).toBeVisible();
    await expect(button(page, 'Exercício 3 de 4: Remada curvada com barra (feito)')).toBeVisible();
    await expect(page.getByRole('textbox', { name: /^Carga da série/ })).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'Repetições da série 1' })).toBeVisible();
    await button(page, 'Adicionar série').click();
  });

  await test.step('o resumo é a última página: ir deslizando e voltar, sem perder nada', async () => {
    await swipe(page, 'left');
    await expect(summaryOf(page)).toBeVisible();
    await swipe(page, 'right');
    await expect(title(page, 'Barra fixa')).toBeVisible();
    await openSummary(page);
    // 23,75 × 12 × 2 halteres × 2 séries + 40 × 12 + 30 × 12 (the set done before the swap is of the row).
    await expect(summaryOf(page).locator('dl')).toContainText(/Volume\s*1\.980 kg/);
    await expect(summaryOf(page).getByRole('button', { name: 'Corrigir a série 1: 23,75 kg × 12' })).toBeVisible();
  });

  await test.step('corrigir uma série no resumo recalcula o volume', async () => {
    await summaryOf(page).getByRole('button', { name: 'Corrigir a série 1: 23,75 kg × 12' }).click();
    await page.getByRole('textbox', { name: 'Série 1 · kg' }).fill('20');
    await button(page, 'Pronto').click();
    await expect(summaryOf(page).locator('dl')).toContainText(/Volume\s*1\.890 kg/);
  });

  await test.step('salvar com as mudanças e as cargas de hoje: o treino muda, e voltar não reabre a sessão', async () => {
    await tick(summaryOf(page).getByRole('checkbox', { name: /^Atualizar o treino com essas mudanças/ }));
    await tick(summaryOf(page).getByRole('checkbox', { name: 'Usar as cargas de hoje como alvo' }));
    await button(page, 'Salvar treino').click();
    await dialog(page).getByRole('button', { name: 'Salvar assim' }).click();
    await expect(title(page, 'Treinos')).toBeVisible();
    await page.goBack();
    await expect(summaryOf(page)).toHaveCount(0);
    await expect(title(page, 'Barra fixa')).toHaveCount(0);
    await nav(page).getByRole('link', { name: 'Treinos', exact: true }).click();
    await expect(page.getByText('Treino em andamento')).toHaveCount(0);
    await expect(workouts(page).filter({ hasText: 'Treino B' })).toContainText('hoje', { timeout: 20_000 });
    await workouts(page).filter({ hasText: 'Treino B' }).click();
    await expect(dayExercises(page).filter({ hasText: 'Barra fixa', hasNot: page.getByRole('listitem') })).toContainText('3 × 12', { timeout: 20_000 });
    await expect(dayExercises(page).filter({ hasText: 'Pullover com halter' })).toContainText('kg');
    await expect(page.getByRole('list', { name: 'Superset' })).toBeVisible();
  });

  await test.step('segunda sessão: com o treino em andamento, tocar num exercício vai para ele', async () => {
    await button(page, 'Iniciar este treino').click();
    await expect(title(page, 'Pullover com halter')).toBeVisible();
    await page.getByRole('link', { name: /^Sair da execução/ }).click();
    await workouts(page).filter({ hasText: 'Treino B' }).click();
    await dayExercises(page).filter({ hasText: 'Supino reto com barra' }).getByRole('link').first().click();
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    await expect(button(page, 'Pausar o treino')).toBeVisible();
    await button(page, 'Exercício anterior').click();
    await expect(title(page, 'Pullover com halter')).toBeVisible();
    await button(page, 'Histórico').click();
    // One set corrected in the summary: the sets have different loads, each with its kilos.
    await expect(dialog(page)).toContainText('20 × 12 · 23,75 × 12 por halter');
    await dialog(page).getByRole('link', { name: 'Ver histórico completo' }).click();
    await expect(page.getByRole('img', { name: /^1RM estimado/ })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Sessões' }).getByRole('listitem')).toHaveCount(1);
    await page.goBack();
    await expect(title(page, 'Pullover com halter')).toBeVisible();
  });

  await test.step('carga maior que a da última vez: o recorde aparece na série e no resumo; descartar não guarda nada', async () => {
    await load(page, 1).fill('30');
    await button(page, 'Registrar série 1').click();
    await expect(sets(page).nth(1)).toContainText('Recorde');
    await openSummary(page);
    await expect(summaryOf(page).getByText('Recorde', { exact: true })).toBeVisible();
    await button(page, 'Descartar treino').click();
    await expect(dialog(page)).toContainText('Nada do que você registrou hoje será guardado');
    await dialog(page).getByRole('button', { name: 'Descartar', exact: true }).click();
    await expect(title(page, 'Treinos')).toBeVisible();
    await expect(page.getByText('Treino em andamento')).toHaveCount(0);
  });

  await test.step('o responsável conduz o treino do dependente, com a faixa na execução', async () => {
    await whose(page).getByRole('link', { name: 'Leo' }).click();
    await page.getByRole('link', { name: 'Treino livre' }).click();
    await expect(page.getByText('Treino do Leo · registrado por você')).toBeVisible();
    await button(page, 'Adicionar exercício').click();
    await dialog(page).getByRole('searchbox', { name: 'Buscar exercício' }).fill('flexão');
    await dialog(page).getByRole('button', { name: /^Flexão de braços Peito ·/ }).click();
    await expect(title(page, 'Flexão de braços')).toBeVisible();
    await expect(page.getByText('Treino do Leo · registrado por você')).toBeVisible();
    await page.getByRole('textbox', { name: 'Repetições da série 1' }).fill('10');
    await button(page, 'Registrar série 1').click();
    await openSummary(page);
    await button(page, 'Salvar treino').click();
    await dialog(page).getByRole('button', { name: 'Salvar assim' }).click();
    await expect(title(page, 'Treinos')).toBeVisible();
    await expect(page.getByText('Treino em andamento')).toHaveCount(0);
  });

  await test.step('logo depois de salvar, a biblioteca do dependente mostra o exercício em "Usados recentemente", e o histórico tem a sessão (DIV-174)', async () => {
    await page.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
    await expect(page.getByText('Usados recentemente', { exact: true })).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: /^Flexão de braços/ }).first().click();
    await expect(title(page, 'Flexão de braços')).toBeVisible();
    await page.getByRole('region', { name: 'Sua última vez' }).getByRole('link', { name: 'Ver histórico' }).click();
    await expect(page.getByRole('list', { name: 'Sessões' }).getByRole('listitem')).toHaveCount(1);
  });
});
