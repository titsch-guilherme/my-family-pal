// Journey 13 of module 03 — The summary of a workout already saved. Black box against the real dev environment
// (ADR-0066): one empty test account creates its family with the dependent Leo and a workout for each, saves a session
// with a swap and one with another load without taking them to the workout, and takes them later from the saved summary;
// then does the same for Leo. The summary is opened by its address, the one "Abrir resumo" of the assistant leads to:
// the conversation itself needs the real model and is a journey of module 04. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-EXECUCAO-017 · C01 Abrir o resumo do treino salvo; C02 Levar as mudanças para o treino; C03 Usar as cargas de
//                         hoje; C08 Resumo de um dependente
import { expect, openSignIn, signInWithPassword, test, tick, watchCommands } from '../../support/journey.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const option = (page, name) => page.getByRole('checkbox', { name });
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
const dayExercises = (page) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem');
const whose = (page) => page.getByRole('group', { name: 'De quem são os treinos' });
const SETTLED = { timeout: 20_000 };
const SWAP = /^Atualizar o treino com essas mudanças/;
const LOADS = 'Usar as cargas de hoje como alvo';

/** The id of the last session the app started, read from its own request (no interception). */
const watchSession = (page) => {
  let id = '';
  page.on('request', (request) => {
    if (/\/v1\/commands\/StartWorkoutSession$/.test(new URL(request.url()).pathname)) id = /"sessionId"\s*:\s*"([^"]+)"/.exec(request.postData() ?? '')?.[1] ?? id;
  });
  return () => id;
};

/** Makes a workout from "Novo treino", with the exercises of the library, and saves it. */
const buildWorkout = async (page, name, exercises) => {
  await main(page).getByRole('button', { name: 'Novo treino' }).click();
  await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
  for (const exercise of exercises) {
    await page.getByRole('searchbox', { name: 'Buscar exercício' }).fill(exercise);
    await tick(page.getByRole('checkbox', { name: `Escolher ${exercise}`, exact: true }));
  }
  await page.getByRole('button', { name: new RegExp(`^Adicionar ${exercises.length}`) }).click();
  await page.getByRole('textbox', { name: 'Nome do treino' }).fill(name);
  await button(page, 'Salvar').click();
  await expect(workouts(page).filter({ hasText: name })).toBeVisible(SETTLED);
};

/** Opens a workout of the list, with its exercises on screen. */
const openWorkout = async (page, name) => {
  await workouts(page).filter({ hasText: name }).click();
  await expect(dayExercises(page).first()).toBeVisible();
};

/** Registers the first set of the exercise on screen with this load. */
const registerFirstSet = async (page, load) => {
  await page.getByRole('textbox', { name: 'Carga da série 1' }).fill(load);
  await button(page, 'Registrar série 1').click();
  await expect(button(page, 'Corrigir série 1')).toBeVisible();
};

/** Saves the session from its last page with no option ticked, as the assistant does. */
const saveWithoutOptions = async (page) => {
  await button(page, 'Última página: resumo do treino').first().click();
  await button(page, 'Salvar treino').click();
  await dialog(page).getByRole('button', { name: 'Salvar assim' }).click();
  await expect(title(page, 'Treinos')).toBeVisible();
};

test('[RF-SAU-EXECUCAO-017] 13 resumo de um treino já salvo', async ({ page, env, accounts }) => {
  test.setTimeout(600_000);
  page.setDefaultTimeout(30_000);
  const admin = await accounts.create('Ana Teste');
  const commands = watchCommands(page);
  const sessionId = watchSession(page);
  const openSavedSummary = async () => {
    await commands.settled();
    expect(sessionId()).not.toBe('');
    await page.goto(`${env.appUrl}workouts/session/summary?session=${encodeURIComponent(sessionId())}`);
    await expect(title(page, 'Treino concluído')).toBeVisible();
  };
  const openWorkouts = () => nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();

  await test.step('conta vazia: família com um dependente e um treino de dois exercícios', async () => {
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
    await openWorkouts();
    await buildWorkout(page, 'Puxar 1', ['Supino reto com barra', 'Remada curvada com barra']);
  });

  await test.step('uma sessão com troca, salva sem levar nada para o treino', async () => {
    await openWorkout(page, 'Puxar 1');
    await button(page, 'Iniciar este treino').click();
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    await registerFirstSet(page, '40');
    await page.getByRole('button', { name: /^Exercício 2 de 2/ }).click();
    await expect(title(page, 'Remada curvada com barra')).toBeVisible();
    await button(page, 'Mais ações do exercício').click();
    await dialog(page).getByRole('button', { name: /^Trocar só hoje/ }).click();
    await dialog(page).getByRole('button', { name: 'Buscar outro exercício' }).click();
    await dialog(page).getByRole('searchbox', { name: 'Buscar exercício' }).fill('barra fixa');
    await dialog(page).getByRole('button', { name: /^Barra fixa Costas ·/ }).click();
    await expect(title(page, 'Barra fixa')).toBeVisible();
    await button(page, 'Registrar série 1').click();
    await expect(button(page, 'Corrigir série 1')).toBeVisible();
    await saveWithoutOptions(page);
  });

  await test.step('abrir o resumo salvo: os números e os exercícios, só para leitura (C01)', async () => {
    await openSavedSummary();
    const stats = main(page).locator('dl').first();
    await expect(stats).toContainText('Duração');
    await expect(stats).toContainText(/Volume\s*480 kg/);
    await expect(stats).toContainText(/Séries\s*2/);
    await expect(stats).toContainText('Recordes');
    await expect(main(page).getByRole('img', { name: /^Frente/ })).toBeVisible();
    await expect(main(page).getByRole('heading', { name: /^Supino reto com barra/ })).toBeVisible();
    await expect(main(page).getByRole('row', { name: /40 kg × 12/ })).toBeVisible();
    await expect(main(page).getByText('Troca só de hoje: no treino é “Remada curvada com barra”')).toBeVisible();
    await expect(button(page, 'Salvar treino')).toHaveCount(0);
    await expect(button(page, 'Descartar treino')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Corrigir a série/ })).toHaveCount(0);
  });

  await test.step('levar a troca: o treino passa a ter o exercício trocado e as opções somem (C02)', async () => {
    await expect(option(page, SWAP)).not.toBeChecked();
    await expect(option(page, LOADS)).not.toBeChecked();
    await expect(button(page, 'Atualizar treino')).toBeDisabled();
    await tick(option(page, SWAP));
    await button(page, 'Atualizar treino').click();
    await expect(page.getByText('Treino atualizado.', { exact: true })).toBeVisible();
    await expect(page.getByText('Levar para o treino', { exact: true })).toHaveCount(0);
    await expect(button(page, 'Atualizar treino')).toHaveCount(0);
    await page.getByRole('link', { name: 'Voltar', exact: true }).click();
    await openWorkout(page, 'Puxar 1');
    await expect(dayExercises(page).filter({ hasText: 'Barra fixa' })).toBeVisible(SETTLED);
    await expect(dayExercises(page).filter({ hasText: 'Remada curvada com barra' })).toHaveCount(0);
    // The loads were not ticked: the target of the workout stays without one.
    await expect(dayExercises(page).filter({ hasText: 'Supino reto com barra' })).not.toContainText('kg');
  });

  await test.step('aberto de novo, o resumo não oferece levar outra vez', async () => {
    await openSavedSummary();
    await expect(main(page).getByRole('heading', { name: /^Barra fixa/ })).toBeVisible();
    await expect(button(page, 'Atualizar treino')).toHaveCount(0);
  });

  await test.step('outra sessão, com 45 kg: "Usar as cargas de hoje" muda a carga alvo do treino (C03)', async () => {
    await openWorkouts();
    await openWorkout(page, 'Puxar 1');
    await button(page, 'Iniciar este treino').click();
    await expect(title(page, 'Supino reto com barra')).toBeVisible();
    await registerFirstSet(page, '45');
    await saveWithoutOptions(page);
    await openSavedSummary();
    await tick(option(page, LOADS));
    await button(page, 'Atualizar treino').click();
    await expect(page.getByText('Treino atualizado.', { exact: true })).toBeVisible();
    await expect(button(page, 'Atualizar treino')).toHaveCount(0);
    await page.getByRole('link', { name: 'Voltar', exact: true }).click();
    await openWorkout(page, 'Puxar 1');
    await expect(dayExercises(page).filter({ hasText: 'Supino reto com barra' })).toContainText('45 kg', SETTLED);
  });

  await test.step('o treino do dependente: o resumo é o do Leo, e as opções mudam o treino dele (C08)', async () => {
    await openWorkouts();
    await whose(page).getByRole('link', { name: 'Leo' }).click();
    await buildWorkout(page, 'Treino do Leo', ['Supino reto com barra']);
    await openWorkout(page, 'Treino do Leo');
    await button(page, 'Iniciar este treino').click();
    await expect(page.getByText('Treino do Leo · registrado por você')).toBeVisible();
    await registerFirstSet(page, '10');
    await saveWithoutOptions(page);
    await openSavedSummary();
    await expect(main(page).getByRole('row', { name: /10 kg × 12/ })).toBeVisible();
    await tick(option(page, LOADS));
    await button(page, 'Atualizar treino').click();
    await expect(page.getByText('Treino atualizado.', { exact: true })).toBeVisible();
    // Back leads to the workouts of Leo.
    await page.getByRole('link', { name: 'Voltar', exact: true }).click();
    await openWorkout(page, 'Treino do Leo');
    await expect(dayExercises(page).filter({ hasText: 'Supino reto com barra' })).toContainText('10 kg', SETTLED);
  });
});
