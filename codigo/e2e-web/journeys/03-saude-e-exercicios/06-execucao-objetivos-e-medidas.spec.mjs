// Journey 06 of module 03 — Running a workout, goals and measurements. Black box against the real dev environment
// (ADR-0066): one empty test account creates its family with a dependent, builds a workout, runs it set by set, saves
// the session, and then follows goals and measurements. Nothing is mocked or intercepted.
import { expect, openSignIn, signInWithPassword, test, tick, watchCommands } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const dayExercises = (page) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem');
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const sets = (page) => page.getByRole('table').getByRole('row');
const progress = (page) => page.getByRole('complementary', { name: 'Exercícios do treino' }).getByRole('listitem');
const more = (page) => page.getByRole('button', { name: 'Mais ações do exercício' });
const timer = (page) => page.getByRole('timer');
const main = (page) => page.getByRole('main');
const sections = (page) => page.getByRole('navigation', { name: 'Seções de saúde' });
const stat = (page, term) => main(page).locator('dl').getByText(term, { exact: true }).locator('xpath=following-sibling::dd[1]');
const entries = (page) => page.getByRole('list', { name: 'Registros' }).getByRole('listitem');
const goal = (page, name) => main(page).getByRole('link', { name });
// After a command the app reads again at once and then 1, 2, 4 and 8 s later, until a read brings the change
// (DEC-372): what a command changed is on screen within that window.
const SETTLED = { timeout: 20_000 };

test('[RF-SAU-EXECUCAO-001][RF-SAU-EXECUCAO-002][RF-SAU-EXECUCAO-003][RF-SAU-EXECUCAO-004][RF-SAU-EXECUCAO-005][RF-SAU-EXECUCAO-006][RF-SAU-EXECUCAO-007][RF-SAU-EXECUCAO-008][RF-SAU-EXECUCAO-009][RF-SAU-EXECUCAO-015][RF-SAU-OBJETIVO-001][RF-SAU-OBJETIVO-002][RF-SAU-OBJETIVO-003][RF-SAU-OBJETIVO-004][RF-SAU-OBJETIVO-005][RF-SAU-OBJETIVO-006][RF-SAU-OBJETIVO-007][RF-SAU-PROGRESSO-001][RF-SAU-PROGRESSO-002][RF-SAU-PROGRESSO-003][RF-SAU-PROGRESSO-004][RF-SAU-PROGRESSO-005][RF-SAU-PROGRESSO-006] 06 execução, objetivos e medidas', async ({ page, env, accounts }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  const admin = await accounts.create('Ana Teste');
  const commands = watchCommands(page);
  const cdp = await page.context().newCDPSession(page);
  /** Every request takes 3 s more while on (Chromium's own network emulation; nothing is intercepted or changed). */
  const slowNetwork = (on) => cdp.send('Network.emulateNetworkConditions', { offline: false, latency: on ? 3_000 : 0, downloadThroughput: -1, uploadThroughput: -1 });

  await test.step('conta vazia: família com um dependente e um treino de dois exercícios', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, admin);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // The cookie notice sits over the bottom of the screen, where the rest timer has its buttons: the person answers it.
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await expect(page.getByRole('region', { name: 'Consentimento de cookies' })).toHaveCount(0);
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Leo');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await page.getByRole('button', { name: 'Novo treino' }).click();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await search(page).fill('supino reto');
    await tick(page.getByRole('checkbox', { name: 'Escolher Supino reto com barra', exact: true }));
    await search(page).fill('remada curvada');
    await tick(page.getByRole('checkbox', { name: 'Escolher Remada curvada com barra', exact: true }));
    await page.getByRole('button', { name: /^Adicionar 2/ }).click();
    await expect(dayExercises(page)).toHaveCount(2);
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill('Treino A');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(workouts(page).filter({ hasText: 'Treino A' })).toBeVisible();
    await page.getByRole('button', { name: 'Criar plano de treino' }).click();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill('Plano de teste');
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('region', { name: 'Plano de treino ativo' }).getByText(/próximo: Dia 1, Treino A/)).toBeVisible();
  });

  await test.step('iniciar o próximo dia do plano: primeiro exercício, séries com o alvo do treino e nenhuma feita', async () => {
    await nav(page).getByRole('link', { name: 'Treinos', exact: true }).click();
    await page.getByRole('button', { name: 'Iniciar treino · Dia 1' }).click();
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    await expect(page.getByText('Exercício 1 de 2', { exact: true })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Repetições da série 1' })).toHaveValue('12');
    await expect(progress(page).nth(0)).toHaveText(/Supino reto com barra\s*0 de 3/);
    await expect(progress(page).nth(1)).toHaveText(/Remada curvada com barra\s*0 de 3/);
  });

  await test.step('registrar pelo check da linha: a série fica feita e o descanso começa sozinho; ajustar e pular', async () => {
    await page.getByRole('textbox', { name: 'Carga da série 1' }).fill('60');
    await page.getByRole('button', { name: 'Registrar série 1' }).click();
    await expect(page.getByRole('button', { name: 'Corrigir série 1' })).toBeVisible();
    await expect(sets(page).nth(1)).toContainText('60');
    await expect(timer(page)).toHaveAccessibleName(/^Descanso: faltam (90|8\d) segundos$/);
    await expect(timer(page)).toContainText('Depois: série 2 · 60 kg × 12');
    await page.getByRole('button', { name: 'Mais 15 segundos' }).click();
    await expect(timer(page)).toHaveAccessibleName(/^Descanso: faltam (10[0-5]|9\d) segundos$/);
    await page.getByRole('button', { name: 'Menos 15 segundos' }).click();
    await expect(timer(page)).toHaveAccessibleName(/^Descanso: faltam [78]\d segundos$/);
    await page.getByRole('button', { name: 'Pular descanso' }).click();
    await expect(timer(page)).toHaveCount(0);
    await expect(progress(page).nth(0)).toHaveText(/1 de 3/);
  });

  await test.step('ajustar antes de registrar e registrar pela tecla de envio; registrar com um toque', async () => {
    await page.getByRole('textbox', { name: 'Carga da série 2' }).fill('62,5');
    await page.getByRole('textbox', { name: 'Repetições da série 2' }).fill('10');
    await page.getByRole('textbox', { name: 'Repetições da série 2' }).press('Enter');
    await expect(page.getByRole('button', { name: 'Corrigir série 2' })).toBeVisible();
    await expect(sets(page).nth(2)).toContainText('62,5');
    await page.getByRole('button', { name: 'Pular descanso' }).click();
    await expect(timer(page)).toHaveCount(0);
    // The last set of the exercise, with one tap on the main action: the screen moves to the next exercise.
    await page.getByRole('button', { name: 'Registrar série', exact: true }).click();
    await expect(title(page, 'Remada curvada com barra')).toBeVisible();
    await expect(progress(page).nth(0)).toHaveText(/3 de 3/);
    await page.getByRole('button', { name: 'Pular descanso' }).click();
    await expect(timer(page)).toHaveCount(0);
  });

  await test.step('acrescentar e remover série; nota do exercício', async () => {
    await page.getByRole('button', { name: 'Adicionar série' }).click();
    await expect(progress(page).nth(1)).toHaveText(/0 de 4/);
    await page.getByRole('button', { name: 'Remover série', exact: true }).click();
    await expect(page.getByText('Série 4 removida.')).toBeVisible();
    await expect(progress(page).nth(1)).toHaveText(/0 de 3/);
    await page.getByRole('button', { name: 'Nota', exact: true }).click();
    await dialog(page).getByRole('textbox', { name: 'Nota (opcional)' }).fill('pegada mais aberta');
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByText('nota: pegada mais aberta')).toBeVisible();
    await page.getByRole('textbox', { name: 'Carga da série 1' }).fill('40');
    await page.getByRole('button', { name: 'Registrar série 1' }).click();
    await expect(page.getByRole('button', { name: 'Corrigir série 1' })).toBeVisible();
    await page.getByRole('button', { name: 'Pular descanso' }).click();
    await expect(timer(page)).toHaveCount(0);
  });

  await test.step('ir para outro exercício e corrigir uma série já registrada', async () => {
    await page.getByRole('button', { name: 'Exercício 1 de 2: Supino reto com barra (feito)' }).click();
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    await page.getByRole('button', { name: 'Corrigir série 1' }).click();
    await page.getByRole('textbox', { name: 'Carga da série 1' }).fill('65');
    // A slow network, as in a gym: the correction stays on its way while the person moves on and leaves (DEC-644).
    await slowNetwork(true);
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(sets(page).nth(1)).toContainText('65');
    await expect(page.getByRole('button', { name: 'Corrigir série 1' })).toBeVisible();
    await page.getByRole('button', { name: /^Exercício 2 de 2/ }).click();
    await expect(title(page, 'Remada curvada com barra')).toBeVisible();
  });

  await test.step('sair e voltar: o treino em andamento continua de onde parou, também depois de recarregar', async () => {
    await page.getByRole('link', { name: /^Sair da execução/ }).click();
    // Out of the execution, with the correction still on its way: the browser asks before reloading, and staying keeps it.
    const asked = page.waitForEvent('dialog');
    const reload = page.reload().catch(() => undefined);
    const leave = await asked;
    expect(leave.type()).toBe('beforeunload');
    await leave.dismiss();
    await reload;
    await slowNetwork(false);
    const ongoing = page.getByRole('status').filter({ hasText: 'Treino em andamento' });
    await expect(ongoing).toContainText(/Treino A · 1 de 2 exercícios · começou às \d{1,2}:\d{2}/);
    // The changes go to the service one after the other, after the screen shows them: reload only when the last one
    // got there, as a person coming back later would.
    await commands.settled();
    await page.reload();
    await expect(ongoing).toBeVisible();
    await ongoing.getByRole('link', { name: 'Continuar' }).click();
    await expect(title(page, 'Remada curvada com barra')).toBeVisible();
    await expect(page.getByText('nota: pegada mais aberta')).toBeVisible();
    await expect(progress(page).nth(0)).toHaveText(/3 de 3/);
    await expect(progress(page).nth(1)).toHaveText(/1 de 3/);
  });

  await test.step('o cartão "Continuar" fica nas telas principais com o treino e o exercício, e volta para a execução', async () => {
    const card = page.getByRole('link', { name: /^Treino em andamento: Treino A, (1 minuto|\d+ minutos), exercício 2 de 2\. Continuar$/ });
    await expect(card).toHaveCount(0);
    await page.getByRole('link', { name: /^Sair da execução/ }).click();
    for (const place of ['Alimentação', 'Família', 'Início']) {
      await nav(page).getByRole('link', { name: place, exact: true }).click();
      await expect(nav(page).getByRole('link', { name: place, exact: true })).toHaveAttribute('aria-current', 'page');
      await expect(card).toBeVisible();
      await expect(card).toContainText(/Treino A\s*\d+:\d{2} · Exercício 2 de 2/);
    }
    await card.click();
    await expect(title(page, 'Remada curvada com barra')).toBeVisible();
    await expect(progress(page).nth(1)).toHaveText(/1 de 3/);
  });

  await test.step('trocar só hoje, voltar ao trocado, adicionar um exercício na hora e pular um exercício', async () => {
    const swapTo = async (name) => {
      await more(page).click();
      await dialog(page).getByRole('button', { name: /^Trocar só hoje/ }).click();
      await dialog(page).getByRole('button', { name: 'Buscar outro exercício' }).click();
      await dialog(page).getByRole('searchbox', { name: 'Buscar exercício' }).fill(name.toLowerCase());
      await dialog(page).getByRole('button', { name: new RegExp(`^${name} Costas ·`) }).click();
      await expect(title(page, name)).toBeVisible();
    };
    await more(page).click();
    await dialog(page).getByRole('button', { name: /^Trocar só hoje/ }).click();
    await expect(dialog(page).getByText('Mesmos músculos · costas')).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Buscar outro exercício' }).click();
    await dialog(page).getByRole('searchbox', { name: 'Buscar exercício' }).fill('barra fixa');
    await dialog(page).getByRole('button', { name: /^Barra fixa Costas ·/ }).click();
    await expect(title(page, 'Barra fixa')).toBeVisible();
    await expect(page.getByText(/^Costas.* · peso corporal · 1RM não se aplica$/)).toBeVisible();
    // Body weight: the sets have repetitions only.
    await expect(page.getByRole('textbox', { name: /^Carga da série/ })).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'Repetições da série 1' })).toHaveValue('12');
    // The set already done stays in the exercise that did it, and the new one has the two left (RF-SAU-EXECUCAO-005 C09).
    await expect(page.getByRole('button', { name: 'Exercício 2 de 3: Remada curvada com barra (feito)' })).toBeVisible();
    await expect(progress(page).nth(2)).toHaveText(/0 de 2/);
    // Back to the first one, with nothing done in the new one: a single exercise with the set done and the two left (C11).
    await swapTo('Remada curvada com barra');
    await expect(progress(page)).toHaveCount(2);
    await expect(progress(page).nth(1)).toHaveText(/1 de 3/);
    await swapTo('Barra fixa');
    await expect(progress(page)).toHaveCount(3);
    await more(page).click();
    await dialog(page).getByRole('button', { name: 'Adicionar exercício depois deste' }).click();
    await expect(dialog(page).getByText(/^Entra depois de Barra fixa, com 3 séries\./)).toBeVisible();
    await dialog(page).getByRole('searchbox', { name: 'Buscar exercício' }).fill('flexão');
    await dialog(page).getByRole('button', { name: /^Flexão de braços Peito ·/ }).click();
    await expect(page.getByRole('button', { name: /^Exercício 4 de 4: Flexão de braços/ })).toBeVisible();
    await page.getByRole('button', { name: /^Exercício 4 de 4/ }).click();
    await expect(title(page, 'Flexão de braços')).toBeVisible();
    await page.getByRole('button', { name: 'Pular exercício', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Exercício 4 de 4: Flexão de braços (pulado)' })).toBeVisible();
    await expect(progress(page).nth(3)).toHaveText(/Flexão de braços\s*pulado/);
  });

  await test.step('concluir com séries por fazer: o aviso diz quantas, e o resumo traz duração, volume, séries e a troca', async () => {
    await expect(title(page, 'Barra fixa')).toBeVisible();
    await page.getByRole('button', { name: 'Última página: resumo do treino' }).first().click();
    const summary = page.getByRole('region', { name: 'Resumo do treino' });
    await expect(summary.getByText('Falta Barra fixa. Volte para terminar ou salve assim.')).toBeVisible();
    await expect(summary.getByText('4 de 6 séries feitas')).toBeVisible();
    // 65 × 12 + 62,5 × 10 + 62,5 × 12 (the load of the set before) + 40 × 12 (the set done before the swap is of the row).
    await expect(summary.locator('dl')).toContainText(/Volume\s*2\.635 kg/);
    await expect(summary.locator('dl')).toContainText(/Séries\s*4/);
    await expect(summary.getByRole('heading', { name: 'Supino reto com barra 3 séries' })).toBeVisible();
    await expect(summary.getByRole('row', { name: /65 kg × 12/ })).toBeVisible();
    await expect(summary.getByRole('row', { name: /62,5 kg × 10/ })).toBeVisible();
    await expect(summary.getByRole('heading', { name: 'Remada curvada com barra 1 série' })).toBeVisible();
    await expect(summary.getByRole('row', { name: /40 kg × 12/ })).toBeVisible();
    await expect(summary.getByText('Flexão de braços')).toHaveCount(0);
  });

  await test.step('salvar com a nota geral, sem mudar o treino: a sessão sai de "em andamento" e o treino segue como era', async () => {
    const summary = page.getByRole('region', { name: 'Resumo do treino' });
    await summary.getByRole('textbox', { name: 'Nota do treino (opcional)' }).fill('dormi mal');
    await expect(summary.getByRole('checkbox', { name: /^Atualizar o treino com essas mudanças/ })).not.toBeChecked();
    await summary.getByRole('button', { name: 'Salvar treino' }).click();
    const ask = dialog(page).filter({ hasText: 'Concluir com 4 de 6 séries?' });
    await expect(ask).toContainText('Faltam Barra fixa. Você ainda pode voltar e terminar.');
    await ask.getByRole('button', { name: 'Salvar assim' }).click();
    await expect(page).toHaveURL(/\/workouts(\?|$)/);
    await expect(page.getByText(/^Treino salvo\. Próximo: /)).toBeVisible();
    await expect(page.getByText('Treino em andamento')).toHaveCount(0);
    await expect(page.getByRole('list', { name: 'Dias do plano de treino' }).getByRole('link', { name: /Treino A/ })).toContainText('2 exercícios');
    await expect(dayExercises(page).nth(1)).toContainText('Remada curvada com barra');
    // The loads of the session stay in the session.
    await expect(dayExercises(page).nth(0)).not.toContainText('65');
  });

  await test.step('objetivos e medidas começam vazios', async () => {
    await sections(page).getByRole('link', { name: 'Objetivos' }).click();
    await expect(page.getByRole('heading', { name: 'Nenhum objetivo ainda' })).toBeVisible();
    await expect(main(page).getByText('Um objetivo tem valor de partida, alvo e prazo, se você quiser.', { exact: false })).toBeVisible();
    await sections(page).getByRole('link', { name: 'Medidas' }).click();
    await expect(title(page, 'Medidas')).toBeVisible();
    await expect(main(page).getByRole('link', { name: /^Peso/ })).toHaveCount(0);
  });

  await test.step('registrar uma medida sem objetivo: valor inválido é recusado, o válido entra só no histórico', async () => {
    await main(page).getByRole('button', { name: 'Registrar medida' }).click();
    const sheet = page.getByRole('dialog', { name: 'Registrar medida' });
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('0');
    await expect(sheet.getByRole('alert')).toHaveText('Informe um valor maior que 0.');
    await expect(sheet.getByRole('button', { name: 'Salvar registro' })).toBeDisabled();
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('80');
    await sheet.getByRole('button', { name: 'Salvar registro' }).click();
    await expect(page.getByText('Registro salvo.', { exact: true })).toBeVisible();
    await expect(main(page).getByRole('link', { name: /^Peso .* 80,0 kg$/ })).toBeVisible(SETTLED);
  });

  await test.step('a medida com um registro: valor atual, poucos dados para o gráfico e a sugestão de virar objetivo', async () => {
    await main(page).getByRole('link', { name: /^Peso/ }).click();
    await expect(title(page, 'Peso')).toBeVisible();
    await expect(stat(page, 'Atual')).toHaveText('80,0 kg');
    await expect(main(page).getByText('Registre mais valores para ver a evolução')).toBeVisible();
    await expect(entries(page)).toHaveCount(1);
    await expect(main(page).getByText('Quer transformar isso em um objetivo? O último registro vira o valor de partida.')).toBeVisible();
  });

  await test.step('criar o objetivo a partir da medida: partida no último registro, alvo igual é recusado, e de volta à lista ele está lá', async () => {
    await main(page).getByRole('link', { name: 'Criar objetivo de peso' }).click();
    await expect(title(page, 'Novo objetivo')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Valor de partida' })).toHaveValue('80,0');
    await expect(main(page).getByText(/^Seu registro mais recente \(.+\)\. Ele vira o primeiro registro do objetivo\.$/)).toBeVisible();
    await page.getByRole('textbox', { name: 'Alvo' }).fill('80');
    await main(page).getByRole('button', { name: 'Criar objetivo' }).click();
    await expect(main(page).getByText('O alvo precisa ser diferente do valor de partida.')).toBeVisible();
    await page.getByRole('textbox', { name: 'Alvo' }).fill('78');
    await expect(main(page).getByText('Reduzir 2,0 kg.')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Nome do objetivo' })).toHaveValue('Chegar a 78 kg');
    await main(page).getByRole('button', { name: 'Criar objetivo' }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await expect(page.getByText('Objetivo criado: Chegar a 78 kg.')).toBeVisible();
    await expect(goal(page, /^Chegar a 78 kg/)).toBeVisible(SETTLED);
    await expect(goal(page, /^Chegar a 78 kg/)).toContainText('Peso · sem prazo');
    await expect(page.getByRole('progressbar', { name: 'Chegar a 78 kg: 0% concluído' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nenhum objetivo ainda' })).toHaveCount(0);
  });

  await test.step('o objetivo: partida, alvo e o que falta; um registro novo conta para ele e muda o andamento', async () => {
    await goal(page, /^Chegar a 78 kg/).click();
    await expect(title(page, 'Chegar a 78 kg')).toBeVisible();
    await expect(stat(page, 'Atual')).toHaveText('80,0 kg');
    await expect(stat(page, 'Alvo')).toHaveText('78 kg');
    await expect(stat(page, 'Faltam')).toHaveText('2,0 kg');
    await expect(stat(page, 'Prazo')).toHaveText('sem prazo');
    await expect(entries(page)).toHaveCount(1);
    await expect(entries(page).first()).toContainText(/80,0 kg.*(valor de partida|partida do objetivo)/);
    await main(page).getByRole('button', { name: 'Registrar peso' }).click();
    const sheet = page.getByRole('dialog', { name: 'Registrar peso' });
    await expect(sheet.getByText('Conta para “Chegar a 78 kg”.')).toBeVisible();
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('79,5');
    await sheet.getByRole('button', { name: 'Salvar registro' }).click();
    await expect(page.getByText('Registro salvo. Faltam 1,5 kg para o alvo.')).toBeVisible();
    await expect(stat(page, 'Atual')).toHaveText('79,5 kg', SETTLED);
    await expect(stat(page, 'Faltam')).toHaveText('1,5 kg');
    await expect(page.getByRole('progressbar', { name: 'Chegar a 78 kg: 25% concluído' })).toBeVisible();
    await expect(entries(page)).toHaveCount(2);
  });

  await test.step('gráfico e tabela com os dois registros; corrigir um registro recalcula o andamento', async () => {
    await expect(main(page).getByRole('group', { name: /^Peso: de 80,0 kg em .+ a 79,5 kg em .+; alvo 78,0 kg$/ })).toBeVisible();
    await main(page).getByRole('button', { name: 'Ver como tabela' }).click();
    await expect(main(page).getByRole('table').getByRole('row').filter({ hasText: '79,5' })).toHaveCount(1);
    await main(page).getByRole('button', { name: 'Ver como gráfico' }).click();
    await entries(page).filter({ hasText: '79,5 kg' }).getByRole('button').click();
    const sheet = page.getByRole('dialog', { name: /^Registro de / });
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('79');
    await sheet.getByRole('button', { name: 'Salvar' }).click();
    await expect(stat(page, 'Atual')).toHaveText('79,0 kg', SETTLED);
    await expect(stat(page, 'Faltam')).toHaveText('1,0 kg');
    await expect(page.getByRole('progressbar', { name: 'Chegar a 78 kg: 50% concluído' })).toBeVisible();
  });

  await test.step('o registro de partida não se exclui; um registro comum sim, com confirmação, e o andamento volta', async () => {
    await entries(page).filter({ hasText: '80,0 kg' }).getByRole('button').click();
    const start = page.getByRole('dialog', { name: /^Partida do objetivo · / });
    await expect(start.getByText('Este é o registro de partida de “Chegar a 78 kg”. Dá para corrigir o valor ou a data; para apagá-lo, exclua o objetivo.')).toBeVisible();
    await expect(start.getByRole('button', { name: 'Excluir registro' })).toHaveCount(0);
    await start.getByRole('button', { name: 'Fechar' }).click();
    await entries(page).filter({ hasText: '79,0 kg' }).getByRole('button').click();
    await page.getByRole('dialog', { name: /^Registro de / }).getByRole('button', { name: 'Excluir registro' }).click();
    const ask = page.getByRole('dialog', { name: /^Excluir o registro de .+\?$/ });
    await expect(ask.getByText('79,0 kg sai do histórico, e o andamento do objetivo é recalculado.')).toBeVisible();
    await ask.getByRole('button', { name: 'Excluir', exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Registro excluído.' })).toBeVisible();
    await expect(entries(page)).toHaveCount(1, SETTLED);
    await expect(stat(page, 'Atual')).toHaveText('80,0 kg');
  });

  await test.step('alterar o alvo: o valor de partida fica travado e o que falta é recalculado', async () => {
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await dialog(page).getByRole('link', { name: 'Editar nome, alvo ou prazo' }).click();
    await expect(title(page, 'Editar objetivo')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Valor de partida' })).toBeDisabled();
    await expect(main(page).getByText('Para corrigir, edite o primeiro registro no histórico.')).toBeVisible();
    await page.getByRole('textbox', { name: 'Alvo' }).fill('79');
    await main(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Objetivo atualizado.' })).toBeVisible();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await expect(goal(page, /^Chegar a 78 kg/)).toBeVisible(SETTLED);
    await goal(page, /^Chegar a 78 kg/).click();
    await expect(stat(page, 'Alvo')).toHaveText('79 kg', SETTLED);
    await expect(stat(page, 'Faltam')).toHaveText('1,0 kg');
  });

  await test.step('atingir o alvo: o app oferece concluir, e o objetivo vai para Concluídos', async () => {
    await main(page).getByRole('button', { name: 'Registrar peso' }).click();
    const sheet = page.getByRole('dialog', { name: 'Registrar peso' });
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('79');
    await sheet.getByRole('button', { name: 'Salvar registro' }).click();
    const reached = page.getByRole('dialog', { name: 'Você chegou a 79 kg!' });
    await expect(reached.getByText('“Chegar a 78 kg” atingiu o alvo. Quer concluir o objetivo? Ele continua com o histórico em Concluídos.')).toBeVisible();
    await reached.getByRole('button', { name: 'Concluir objetivo' }).click();
    await expect(page).toHaveURL(/\/goals\?status=completed$/);
    await expect(goal(page, /^Chegar a 78 kg/)).toBeVisible(SETTLED);
    await expect(goal(page, /^Chegar a 78 kg/)).toContainText(/Peso · concluído em .+Concluído/);
    await expect(page.getByRole('progressbar', { name: 'Chegar a 78 kg: 100% concluído' })).toBeVisible();
    await page.getByRole('tablist', { name: 'Estado dos objetivos' }).getByRole('tab', { name: 'Ativos' }).click();
    await expect(goal(page, /^Chegar a 78 kg/)).toHaveCount(0);
  });

  await test.step('o responsável cria um objetivo para o dependente depois do aviso de saúde, e registra o progresso dele', async () => {
    await page.getByRole('group', { name: 'De quem são os dados' }).getByRole('link', { name: 'Leo' }).click();
    await expect(main(page).getByText('Objetivos do Leo. Você é responsável por ele e pode criar, alterar e registrar o progresso.')).toBeVisible();
    await main(page).getByRole('button', { name: 'Criar o primeiro objetivo' }).click();
    const warning = page.getByRole('dialog', { name: 'Antes de criar um objetivo para o Leo' });
    await expect(warning.getByText('O My Family Pal só guarda o que vocês definem. Ele não substitui a orientação de um pediatra, nutricionista ou profissional de educação física.')).toBeVisible();
    await warning.getByRole('button', { name: 'Entendi' }).click();
    await expect(title(page, 'Novo objetivo')).toBeVisible();
    await expect(main(page).getByText('Saúde · Leo', { exact: true })).toBeVisible();
    await tick(main(page).getByRole('radio', { name: /^Desempenho/ }));
    await main(page).getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('textbox', { name: 'Nome do desempenho' }).fill('Nadar');
    await page.getByRole('textbox', { name: 'Unidade' }).fill('m');
    await page.getByRole('textbox', { name: 'Valor de partida' }).fill('100');
    await page.getByRole('textbox', { name: 'Alvo' }).fill('400');
    await page.getByRole('textbox', { name: 'Nome do objetivo' }).fill('Nadar 400 m');
    await main(page).getByRole('button', { name: 'Criar objetivo' }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await expect(goal(page, /^Nadar 400 m/)).toBeVisible(SETTLED);
    await goal(page, /^Nadar 400 m/).click();
    await expect(main(page).getByText('Progresso do Leo. Você é responsável por ele e pode registrar, corrigir e excluir.')).toBeVisible();
    await main(page).getByRole('group', { name: 'Ação principal' }).getByRole('button').click();
    await dialog(page).getByRole('textbox').first().fill('250');
    await dialog(page).getByRole('button', { name: 'Salvar registro' }).click();
    await expect(stat(page, 'Atual')).toHaveText(/^250 m$/, SETTLED);
    await expect(page.getByRole('progressbar', { name: 'Nadar 400 m: 50% concluído' })).toBeVisible();
  });

  await test.step('com o app reaberto, editar o objetivo do dependente mostra o aviso de saúde: "Cancelar" volta à lista, "Entendi" segue', async () => {
    const edit = async () => {
      await main(page).getByRole('button', { name: 'Mais ações' }).click();
      await dialog(page).getByRole('link', { name: 'Editar nome, alvo ou prazo' }).click();
      await expect(title(page, 'Editar objetivo')).toBeVisible();
    };
    const notice = page.getByRole('dialog', { name: 'Antes de criar um objetivo para o Leo' });
    await page.reload();
    await edit();
    await notice.getByRole('button', { name: 'Cancelar' }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await goal(page, /^Nadar 400 m/).click();
    await edit();
    await notice.getByRole('button', { name: 'Entendi' }).click();
    await page.getByRole('textbox', { name: 'Alvo' }).fill('500');
    await main(page).getByRole('button', { name: 'Salvar' }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await goal(page, /^Nadar 400 m/).click();
    await expect(stat(page, 'Alvo')).toHaveText(/^500 m$/, SETTLED);
  });

  await test.step('arquivar e reativar; excluir um objetivo com histórico pede a confirmação dos registros', async () => {
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await dialog(page).getByRole('button', { name: /^Arquivar/ }).click();
    await expect(page).toHaveURL(/status=archived/);
    await expect(goal(page, /^Nadar 400 m/)).toBeVisible(SETTLED);
    await expect(main(page).getByText('Objetivos arquivados guardam o histórico. Abra um para reativar.')).toBeVisible();
    await goal(page, /^Nadar 400 m/).click();
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await dialog(page).getByRole('button', { name: 'Reativar' }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await expect(page).not.toHaveURL(/status=/);
    await expect(goal(page, /^Nadar 400 m/)).toBeVisible(SETTLED);
    await goal(page, /^Nadar 400 m/).click();
    await main(page).getByRole('button', { name: 'Mais ações' }).click();
    await dialog(page).getByRole('button', { name: 'Excluir', exact: true }).click();
    const ask = page.getByRole('dialog', { name: 'Excluir “Nadar 400 m”?' });
    await expect(ask).toContainText('Os 2 registros de');
    await expect(ask.getByRole('button', { name: 'Excluir', exact: true })).toBeDisabled();
    await tick(ask.getByRole('checkbox', { name: 'Entendo que os 2 registros serão apagados' }));
    await ask.getByRole('button', { name: 'Excluir', exact: true }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nenhum objetivo ainda' })).toBeVisible(SETTLED);
  });

  await test.step('com o app reaberto, criar um objetivo a partir de uma medida do dependente também mostra o aviso', async () => {
    await sections(page).getByRole('link', { name: 'Medidas' }).click();
    await page.getByRole('group', { name: 'De quem são os dados' }).getByRole('link', { name: 'Leo' }).click();
    await main(page).getByRole('button', { name: 'Registrar medida' }).click();
    const sheet = page.getByRole('dialog', { name: 'Registrar medida' });
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('30');
    await sheet.getByRole('button', { name: 'Salvar registro' }).click();
    await main(page).getByRole('link', { name: /^Peso .* 30,0 kg$/ }).click(SETTLED);
    await page.reload();
    await main(page).getByRole('link', { name: 'Criar objetivo de peso' }).click();
    const notice = page.getByRole('dialog', { name: 'Antes de criar um objetivo para o Leo' });
    await notice.getByRole('button', { name: 'Entendi' }).click();
    await expect(notice).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'Valor de partida' })).toHaveValue('30,0');
  });
});
