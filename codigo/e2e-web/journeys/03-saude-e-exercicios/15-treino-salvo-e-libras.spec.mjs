// Journey 15 of module 03 — A workout already saved, and the pound. Black box against the real dev environment (ADR-0066):
// one empty test account creates its family with a dependent and an exercise of the family, saves a workout with a note
// and with one exercise swapped, opens the summary again later and takes the changes to the workout, renames the exercise,
// and then does it all in pounds. Nothing is mocked or intercepted; what the service keeps is read in the answers and the
// requests of the page, watched from outside.
//   RF-SAU-EXECUCAO-006 · C02 Nota geral
//   RF-SAU-EXECUCAO-013 · C02 Registrar em libras
//   RF-SAU-EXECUCAO-017 · C01 Abrir o resumo do treino salvo; C02 Levar as mudanças para o treino; C03 Usar as cargas de
//                         hoje; C08 Resumo de um dependente
//   RF-SAU-EXERCICIO-004 · C01 Editar
//   RF-SAU-EXERCICIO-006 · C02 Lista de recordes
//   RF-SAU-PROGRESSO-009 · C02 Registrar peso em libras
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
const dayExercises = (page) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem');
const whose = (page) => page.getByRole('group', { name: 'De quem são os treinos' });
const load = (page, n) => page.getByRole('textbox', { name: `Carga da série ${n}` });
const summaryOf = (page) => page.getByRole('region', { name: 'Resumo do treino' });
/** The root of Treinos: "Saúde" alone goes back to where the person was in it. */
const health = async (page) => {
  await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
  await nav(page).getByRole('link', { name: 'Treinos', exact: true }).click();
  await expect(title(page, 'Treinos')).toBeVisible();
};
const SETTLED = { timeout: 20_000 };
const OWN = 'Remo da casa da Ana';
const RENAMED = 'Remo da varanda da Ana';

/** The body of the next request of a command, sent by the page to the service. */
const commandBody = async (page, name) => (await page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith(`/commands/${name}`))).postDataJSON();
const skipRest = async (page) => {
  await button(page, 'Pular descanso').click();
  await expect(page.getByRole('timer')).toHaveCount(0);
};
/** Logs the first set of the exercise on screen. */
const logFirst = async (page, exercise, kilos) => {
  await expect(title(page, exercise)).toBeVisible();
  if (kilos) await load(page, 1).fill(kilos);
  await button(page, 'Registrar série 1').click();
  await skipRest(page);
};
/** Swaps the exercise on screen for "Barra fixa", for today only. */
const swapForPullUp = async (page) => {
  await button(page, 'Mais ações do exercício').click();
  await dialog(page).getByRole('button', { name: /^Trocar só hoje/ }).click();
  await dialog(page).getByRole('button', { name: 'Buscar outro exercício' }).click();
  await dialog(page).getByRole('searchbox', { name: 'Buscar exercício' }).fill('barra fixa');
  await dialog(page).getByRole('button', { name: /^Barra fixa Costas ·/ }).click();
  await expect(title(page, 'Barra fixa')).toBeVisible();
};
/** Saves the workout from its summary, changing nothing, and gives the id of the session. */
const saveSession = async (page) => {
  const sent = commandBody(page, 'FinishWorkoutSession');
  await button(page, 'Salvar treino').click();
  await dialog(page).getByRole('button', { name: 'Salvar assim' }).click();
  const { sessionId } = await sent;
  await expect(title(page, 'Treinos')).toBeVisible();
  await expect(page.getByText('Treino em andamento')).toHaveCount(0);
  return sessionId;
};
const newWorkout = async (page, name, exercises) => {
  await button(page, 'Novo treino').click();
  await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
  for (const exercise of exercises) {
    await search(page).fill(exercise);
    await tick(page.getByRole('checkbox', { name: `Escolher ${exercise}`, exact: true }));
  }
  await page.getByRole('button', { name: new RegExp(`^Adicionar ${exercises.length}`) }).click();
  await page.getByRole('textbox', { name: 'Nome do treino' }).fill(name);
  await button(page, 'Salvar').click();
  await workouts(page).filter({ hasText: name }).click();
  await expect(dayExercises(page)).toHaveCount(exercises.length, SETTLED);
};

test('[RF-SAU-EXECUCAO-006][RF-SAU-EXECUCAO-013][RF-SAU-EXECUCAO-017][RF-SAU-EXERCICIO-004][RF-SAU-EXERCICIO-006][RF-SAU-PROGRESSO-009] 15 treino salvo e libras', async ({ page, env, accounts }) => {
  test.setTimeout(480_000);
  page.setDefaultTimeout(30_000);
  const account = await accounts.create('Ana Teste');
  let saved = '';
  const openSaved = async (sessionId) => {
    const answer = page.waitForResponse((r) => r.url().includes('/queries/GetWorkoutSessionSummary') && r.ok());
    await page.goto(new URL(`workouts/session/summary?session=${sessionId}`, env.appUrl).href);
    await expect(title(page, 'Treino concluído')).toBeVisible(SETTLED);
    return (await answer).json();
  };

  await test.step('conta vazia: família com um dependente', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, account);
    await button(page, 'Aceitar e criar conta').click();
    await button(page, 'Criar família').click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Leo');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await button(page, 'Adicionar à família').click();
    await expect(page).toHaveURL(/\/family\/members\//);
  });

  await test.step('um exercício da família e um treino que o usa', async () => {
    await health(page);
    await page.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
    await search(page).fill(OWN);
    await page.getByRole('link', { name: 'Criar exercício da família' }).click();
    await page.getByRole('combobox', { name: 'Como registrar' }).selectOption({ label: 'Carga e repetições' });
    await button(page, 'Salvar').click();
    await expect(title(page, OWN)).toBeVisible();
    await health(page);
    await newWorkout(page, 'Treino C', ['Supino reto com barra', OWN, 'Remada curvada com barra']);
  });

  await test.step('um treino com uma troca só de hoje, salvo com a nota geral e sem levar nada (EXECUCAO-006 C02)', async () => {
    await button(page, 'Iniciar este treino').click();
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    // Fewer than the 12 of the next time: every mark can be beaten then.
    await page.getByRole('textbox', { name: 'Repetições da série 1' }).fill('10');
    await logFirst(page, 'Supino reto com barra', '40');
    await button(page, 'Próximo exercício').click();
    await logFirst(page, OWN, '20');
    await button(page, 'Próximo exercício').click();
    await expect(title(page, 'Remada curvada com barra')).toBeVisible();
    await swapForPullUp(page);
    await logFirst(page, 'Barra fixa');
    await button(page, 'Última página: resumo do treino').first().click();
    await summaryOf(page).getByRole('textbox', { name: 'Nota do treino (opcional)' }).fill('dormi mal');
    saved = await saveSession(page);
  });

  await test.step('abrir o resumo do treino salvo: tudo o que foi feito, só para ler (EXECUCAO-017 C01)', async () => {
    const answer = await openSaved(saved);
    expect(JSON.stringify(answer)).toContain('"note":"dormi mal"');
    const stats = main(page).locator('dl').first();
    await expect(stats).toContainText(/Duração/);
    // 40 × 10 + 20 × 12; the body weight has no load.
    await expect(stats).toContainText(/Volume\s*640 kg/);
    await expect(stats).toContainText(/Séries\s*3/);
    await expect(page.getByRole('heading', { name: 'Músculos trabalhados' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '3 exercícios' })).toBeVisible();
    await expect(page.getByText('Troca só de hoje: no treino é “Remada curvada com barra”')).toBeVisible();
    for (const name of ['Salvar treino', 'Descartar treino', /^Corrigir/]) await expect(page.getByRole('button', { name })).toHaveCount(0);
    await expect(button(page, 'Atualizar treino')).toBeDisabled();
  });

  await test.step('levar as mudanças e as cargas de hoje: o treino muda e as opções somem (EXECUCAO-017 C02 e C03)', async () => {
    const update = page.getByRole('checkbox', { name: /^Atualizar o treino com essas mudanças/ });
    await expect(page.getByText('Remada curvada com barra vira Barra fixa em “Treino C”')).toBeVisible();
    await tick(update);
    await tick(page.getByRole('checkbox', { name: 'Usar as cargas de hoje como alvo' }));
    await button(page, 'Atualizar treino').click();
    await expect(page.getByText('Treino atualizado.')).toBeVisible();
    await expect(update).toHaveCount(0);
    await expect(button(page, 'Atualizar treino')).toHaveCount(0);
    await health(page);
    await workouts(page).filter({ hasText: 'Treino C' }).click();
    await expect(dayExercises(page).filter({ hasText: 'Barra fixa' })).toHaveCount(1, SETTLED);
    await expect(dayExercises(page).filter({ hasText: 'Remada curvada com barra' })).toHaveCount(0);
    await expect(dayExercises(page).filter({ hasText: 'Supino reto com barra' })).toContainText('40 kg');
    await expect(dayExercises(page).filter({ hasText: OWN })).toContainText('20 kg');
  });

  await test.step('renomear o exercício: o treino mostra o nome novo, e a sessão guarda o de quando foi feita (EXERCICIO-004 C01)', async () => {
    await page.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
    await search(page).fill(OWN);
    await page.getByRole('list', { name: 'Exercícios' }).getByRole('link').filter({ hasText: OWN }).click();
    await page.getByRole('link', { name: 'Editar exercício' }).click();
    await expect(page.getByRole('textbox', { name: 'Nome', exact: true })).toHaveValue(OWN);
    await page.getByRole('textbox', { name: 'Nome', exact: true }).fill(RENAMED);
    await button(page, 'Salvar').click();
    await expect(title(page, RENAMED)).toBeVisible();
    await expect(async () => {
      await health(page);
      await page.reload();
      await workouts(page).filter({ hasText: 'Treino C' }).click();
      await expect(dayExercises(page).filter({ hasText: RENAMED })).toHaveCount(1, { timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
    await expect(dayExercises(page).filter({ hasText: OWN })).toHaveCount(0);
    await openSaved(saved);
    await expect(main(page).getByText(OWN)).toBeVisible();
    await expect(main(page).getByText(RENAMED)).toHaveCount(0);
  });

  await test.step('escolher libras para a carga dos treinos e para o peso corporal', async () => {
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: /Conta Google ·|\(você\)/ }).first().click();
    await page.getByRole('link', { name: /^Preferências/ }).click();
    await main(page).getByRole('button', { name: /^Unidades/ }).click();
    const panel = page.getByRole('dialog', { name: 'Unidades' });
    await tick(panel.getByRole('radio', { name: /Personalizar por tipo de medida/ }));
    for (const group of ['Carga dos treinos', 'Peso corporal']) await panel.getByRole('radiogroup', { name: group }).getByRole('radio', { name: 'lb' }).click();
    await panel.getByRole('button', { name: 'Fechar' }).click();
    await expect(main(page).getByRole('button', { name: /^Unidades/ })).toContainText('Personalizado');
  });

  await test.step('135 lb na série, no resumo e no histórico; o serviço guarda 61,23 kg (EXECUCAO-013 C02)', async () => {
    await health(page);
    await workouts(page).filter({ hasText: 'Treino C' }).click();
    await button(page, 'Iniciar este treino').click();
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    await load(page, 1).fill('135');
    await button(page, 'Registrar série 1').click();
    await expect(page.getByRole('table').getByRole('row').nth(1)).toContainText('135');
    await skipRest(page);
    await button(page, 'Última página: resumo do treino').first().click();
    await expect(summaryOf(page).getByRole('row', { name: /135 lb × 12/ })).toBeVisible();
    const session = await saveSession(page);
    expect(JSON.stringify(await openSaved(session))).toContain('"loadKg":61.23');
    await expect(main(page).getByText(/135 lb × 12/).first()).toBeVisible();
  });

  await test.step('histórico em libras e a lista de recordes, cada um com a data (EXERCICIO-006 C02)', async () => {
    await health(page);
    await page.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
    await search(page).fill('Supino reto com barra');
    await page.getByRole('list', { name: 'Exercícios' }).getByRole('link').filter({ has: page.getByText('Supino reto com barra', { exact: true }) }).click();
    await page.getByRole('link', { name: /histórico/i }).click();
    const records = main(page).locator('dl');
    await expect(page.getByRole('heading', { name: 'Recordes' })).toBeVisible(SETTLED);
    for (const label of ['Maior carga', '1RM estimado', 'Maior volume']) await expect(records.locator('div').filter({ hasText: label })).toContainText(/\d+(,\d+)? lb.*\d{1,2}\/\d{1,2}/);
    await expect(records.locator('div').filter({ hasText: 'Mais repetições' })).toContainText(/12.*\d{1,2}\/\d{1,2}/);
    await expect(records.locator('div').filter({ hasText: 'Maior carga' })).toContainText('135 lb');
    await expect(page.getByRole('list', { name: 'Sessões' }).getByRole('listitem').first()).toContainText('135 × 12');
  });

  await test.step('180 no objetivo de peso aparece como 180 lb, e o serviço guarda 81,65 kg (PROGRESSO-009 C02)', async () => {
    await health(page);
    await nav(page).getByRole('link', { name: 'Objetivos', exact: true }).click();
    await main(page).getByRole('button', { name: 'Criar o primeiro objetivo' }).click();
    await expect(title(page, 'Novo objetivo')).toBeVisible();
    await tick(main(page).getByRole('radio', { name: /^Peso corporal/ }));
    await main(page).getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('textbox', { name: 'Valor de partida' }).fill('185');
    await page.getByRole('textbox', { name: 'Alvo' }).fill('170');
    await main(page).getByRole('button', { name: 'Criar objetivo' }).click();
    await page.getByRole('link', { name: /^Chegar a 170 lb/ }).click(SETTLED);
    await main(page).getByRole('button', { name: 'Registrar peso' }).click();
    const sheet = page.getByRole('dialog', { name: 'Registrar peso' });
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('180');
    const sent = page.waitForRequest((r) => r.method() === 'POST' && /\/commands\/\w*Progress\w*$/.test(r.url()));
    await sheet.getByRole('button', { name: 'Salvar registro' }).click();
    expect(JSON.stringify((await sent).postDataJSON())).toContain('81.65');
    await expect(page.getByRole('list', { name: 'Registros' }).getByRole('listitem').filter({ hasText: '180,0 lb' })).toHaveCount(1, SETTLED);
  });

  await test.step('o resumo salvo do dependente, e as opções mudam o treino dele (EXECUCAO-017 C08)', async () => {
    await health(page);
    await whose(page).getByRole('link', { name: 'Leo' }).click();
    await newWorkout(page, 'Treino do Leo', ['Remada curvada com barra']);
    await button(page, 'Iniciar este treino').click();
    await expect(page.getByText('Treino do Leo · registrado por você')).toBeVisible();
    await swapForPullUp(page);
    await logFirst(page, 'Barra fixa');
    await button(page, 'Última página: resumo do treino').first().click();
    const session = await saveSession(page);
    await openSaved(session);
    await expect(main(page).getByRole('heading', { name: /Barra fixa/ })).toBeVisible();
    await tick(page.getByRole('checkbox', { name: /^Atualizar o treino com essas mudanças/ }));
    await button(page, 'Atualizar treino').click();
    await expect(page.getByText('Treino atualizado.')).toBeVisible();
    // Opened by its address, "Voltar" goes to the workouts of the dependent.
    await page.getByRole('link', { name: 'Voltar' }).click();
    await expect(whose(page).getByRole('link', { name: 'Leo' })).toHaveAttribute('aria-pressed', 'true');
    await workouts(page).filter({ hasText: 'Treino do Leo' }).click();
    await expect(dayExercises(page).filter({ hasText: 'Barra fixa' })).toHaveCount(1, SETTLED);
  });
});
