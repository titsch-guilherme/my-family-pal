// Journey 12 of module 03 — Health between the adults of a family and a dependent with an account. Black box against
// the real dev environment (ADR-0066): Ana creates the family with the dependent Theo and invites Bruno; Bruno, an adult
// without the admin role, makes his own workout and weight goal and a workout for Theo; Ana sees Bruno's workouts and
// goals; Theo links his own account and finds his health limited to himself. Bruno also changes his training defaults,
// which the exercises that he and Ana add to his workout follow; Theo logs his own workout, and Ana uses a copy of the
// plan that Bruno put away. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-TREINO-001   · C03 Outro adulto
//   RF-SAU-OBJETIVO-001 · C03 Outro adulto
//   RF-SAU-TREINO-008   · C02 Membro adulto também é responsável
//   RF-SAU-TREINO-003   · C04 Dependente com conta vinculada
//   RF-SAU-OBJETIVO-002 · C05 Dependente com conta vinculada
//   RF-SAU-TREINO-019   · C01 Mudar os padrões; C04 Padrões de quem monta para outro
//   RF-SAU-TREINO-007   · C03 Dependente com conta vinculada
//   RF-SAU-TREINO-018   · C04 Escolher o plano guardado de outra pessoa
import { expect, openSignIn, signInWithPassword, test, tick } from '../../support/journey.mjs';

const ADMIN = 'Ana Teste';
const ADULT = 'Bruno Teste';
const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const main = (page) => page.getByRole('main');
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
const sections = (page) => page.getByRole('navigation', { name: 'Seções de saúde' });
const whoseWorkouts = (page) => page.getByRole('group', { name: 'De quem são os treinos' });
const whoseData = (page) => page.getByRole('group', { name: 'De quem são os dados' });
const members = (page) => page.getByRole('link', { name: /Conta Google ·|Menor de idade|Convite/ });
const title = (page, name) => page.getByRole('heading', { name, level: 1 });
const tokenOf = (url) => new URL(url).pathname.split('/').pop();
const activePlan = (page) => page.getByRole('region', { name: 'Plano de treino ativo' });
const savedPlans = (page) => page.getByRole('list', { name: 'Planos guardados da família' }).getByRole('button');
const SETTLED = { timeout: 20_000 };

/** Shares an invite (of an adult, or of the link of a dependent) and returns its link from the share dialog. */
const shareLink = async (page, button) => {
  await page.getByRole('button', { name: button }).click();
  const field = dialog(page).getByRole('textbox', { name: 'Link do convite' });
  await expect(field).toHaveValue(/\/invite\//);
  const url = await field.inputValue();
  await dialog(page).getByRole('button', { name: 'Fechar' }).first().click();
  return url;
};

/** Signs in with `path` (inside the app) as the destination after the sign-in. */
const signInTo = async (page, env, account, path) => {
  await page.goto(`${env.appUrl}auth/sign-in?returnTo=${encodeURIComponent(path)}`);
  await signInWithPassword(page, account);
};

/** Makes a workout from "Novo treino": the name first, then one exercise of the library, and saves it. */
const buildWorkout = async (page, name, exercise) => {
  await main(page).getByRole('button', { name: 'Novo treino' }).click();
  const sheet = page.getByRole('dialog', { name: 'Novo treino' });
  await sheet.getByRole('textbox', { name: 'Nome do treino' }).fill(name);
  await sheet.getByRole('button', { name: 'Escolher exercícios' }).click();
  await search(page).fill(exercise);
  await tick(page.getByRole('checkbox', { name: `Escolher ${exercise}`, exact: true }));
  await page.getByRole('button', { name: /^Adicionar 1/ }).click();
  await expect(page.getByRole('textbox', { name: 'Nome do treino' })).toHaveValue(name);
  await page.getByRole('button', { name: 'Salvar' }).click();
};

const dayExercise = (page, name) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem').filter({ hasText: name });

/** Adds one exercise of the library to the workout "Treino do Bruno", saved and open on screen. */
const addToWorkout = async (page, exercise) => {
  await workouts(page).filter({ hasText: 'Treino do Bruno' }).click();
  await main(page).getByRole('link', { name: 'Adicionar exercício' }).click();
  await search(page).fill(exercise);
  await tick(page.getByRole('checkbox', { name: `Escolher ${exercise}`, exact: true }));
  await page.getByRole('button', { name: /^Adicionar 1/ }).click();
};

test('[RF-SAU-TREINO-001][RF-SAU-OBJETIVO-001][RF-SAU-TREINO-008][RF-SAU-TREINO-003][RF-SAU-OBJETIVO-002][RF-SAU-TREINO-019][RF-SAU-TREINO-007][RF-SAU-TREINO-018] 12 outro adulto e dependente com conta', async ({ page, env, accounts, browser }) => {
  test.setTimeout(600_000);
  const admin = await accounts.create(ADMIN);
  const adult = await accounts.create(ADULT);
  const theo = await accounts.create('Theo Teste');
  const brunoContext = await browser.newContext({ locale: 'pt-BR' });
  const bruno = await brunoContext.newPage();
  const theoContext = await browser.newContext({ locale: 'pt-BR' });
  const own = await theoContext.newPage();
  for (const p of [page, bruno, own]) p.setDefaultTimeout(30_000);
  let theoLink = '';

  await test.step('pré-voo: Ana cria a família com o dependente Theo e convida o Bruno, que aceita', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, admin);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Theo');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
    theoLink = await shareLink(page, 'Compartilhar convite de vínculo');
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Bruno');
    const invite = await shareLink(page, 'Compartilhar convite');
    await signInTo(bruno, env, adult, `/invite/${tokenOf(invite)}?accept=1`);
    // Accepting ends in Início (RF-IDF-CONVITE-010); a click before that left the acceptance halfway.
    await expect(bruno).toHaveURL(/\/home$/, SETTLED);
    await nav(bruno).getByRole('link', { name: 'Família', exact: true }).click();
    await expect(members(bruno)).toHaveCount(3, SETTLED);
    await bruno.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
  });

  await test.step('Bruno, adulto sem papel de administrador, monta o próprio treino e o objetivo de peso', async () => {
    await nav(bruno).getByRole('link', { name: 'Saúde', exact: true }).click();
    await buildWorkout(bruno, 'Treino do Bruno', 'Supino reto com barra');
    await expect(workouts(bruno).filter({ hasText: 'Treino do Bruno' })).toBeVisible(SETTLED);
    await sections(bruno).getByRole('link', { name: 'Medidas' }).click();
    await main(bruno).getByRole('button', { name: 'Registrar medida' }).click();
    const sheet = bruno.getByRole('dialog', { name: 'Registrar medida' });
    await sheet.getByRole('textbox', { name: 'Peso' }).fill('90');
    await sheet.getByRole('button', { name: 'Salvar registro' }).click();
    await expect(bruno.getByText('Registro salvo.', { exact: true })).toBeVisible();
    await main(bruno).getByRole('link', { name: /^Peso/ }).click();
    await main(bruno).getByRole('link', { name: 'Criar objetivo de peso' }).click();
    // The start value comes with the history; before it, the form has nothing to create.
    await expect(bruno.getByRole('textbox', { name: 'Valor de partida' })).toHaveValue('90,0');
    await bruno.getByRole('textbox', { name: 'Alvo' }).fill('85');
    await expect(bruno.getByRole('textbox', { name: 'Nome do objetivo' })).toHaveValue('Chegar a 85 kg');
    await main(bruno).getByRole('button', { name: 'Criar objetivo' }).click();
    await expect(bruno.getByText('Objetivo criado: Chegar a 85 kg.')).toBeVisible();
  });

  await test.step('Theo vincula a conta: em Treinos só há o perfil dele, e o treino novo fica com ele (TREINO-003 C04)', async () => {
    await signInTo(own, env, theo, `/invite/${tokenOf(theoLink)}`);
    await own.getByRole('button', { name: 'Vincular conta' }).click();
    await expect(own).not.toHaveURL(/\/invite\//);
    await own.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(own).getByRole('link', { name: 'Saúde', exact: true }).click();
    await expect(title(own, 'Treinos')).toBeVisible();
    await expect(whoseWorkouts(own)).toHaveCount(0);
    await buildWorkout(own, 'Treino que o Theo montou', 'Flexão de braços');
    await expect(workouts(own).filter({ hasText: 'Treino que o Theo montou' })).toBeVisible(SETTLED);
  });

  await test.step('Theo vê só os objetivos dele, e "Novo objetivo" abre para o próprio perfil (OBJETIVO-002 C05)', async () => {
    await sections(own).getByRole('link', { name: 'Objetivos' }).click();
    await expect(title(own, 'Objetivos')).toBeVisible();
    await expect(own.getByRole('button', { name: 'Criar o primeiro objetivo' })).toBeVisible(SETTLED);
    // One person only: there is nobody to choose (r41, DEC-2295).
    await expect(whoseData(own)).toHaveCount(0);
    await expect(main(own).getByRole('link', { name: /^Chegar a 85 kg/ })).toHaveCount(0);
    await own.getByRole('button', { name: 'Criar o primeiro objetivo' }).click();
    await expect(title(own, 'Novo objetivo')).toBeVisible();
    await expect(own.getByRole('combobox', { name: /Para quem|Membro|De quem/ })).toHaveCount(0);
  });

  await test.step('Bruno, também responsável, cria um treino para o Theo, e o treino fica com o Theo (TREINO-008 C02)', async () => {
    await sections(bruno).getByRole('link', { name: 'Treinos' }).click();
    await whoseWorkouts(bruno).getByRole('link', { name: 'Theo' }).click();
    await expect(workouts(bruno).filter({ hasText: 'Treino que o Theo montou' })).toBeVisible(SETTLED);
    await buildWorkout(bruno, 'Treino do Theo', 'Agachamento livre');
    await expect(bruno.getByRole('link', { name: /^Treino do Theo/ }).first()).toBeVisible(SETTLED);
    await whoseWorkouts(bruno).getByRole('link', { name: 'Você' }).click();
    await expect(workouts(bruno).filter({ hasText: 'Treino do Bruno' })).toBeVisible(SETTLED);
    await expect(workouts(bruno).filter({ hasText: 'Treino do Theo' })).toHaveCount(0);
    await nav(own).getByRole('link', { name: 'Saúde', exact: true }).click();
    await sections(own).getByRole('link', { name: 'Treinos' }).click();
    // Theo saw his workouts moments ago, and a page keeps what it read for 30 s; he opens it again, until the workout
    // that Bruno made reaches the read side.
    await expect(async () => {
      await own.reload();
      await expect(main(own).getByRole('link', { name: /^Treino do Theo/ }).first()).toBeVisible({ timeout: 8_000 });
    }).toPass({ timeout: 40_000 });
  });

  await test.step('Ana vê os treinos e os objetivos do Bruno (TREINO-001 C03, OBJETIVO-001 C03)', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await whoseWorkouts(page).getByRole('link', { name: 'Bruno' }).click();
    await expect(workouts(page).filter({ hasText: 'Treino do Bruno' })).toBeVisible(SETTLED);
    await sections(page).getByRole('link', { name: 'Objetivos' }).click();
    await expect(title(page, 'Objetivos')).toBeVisible();
    await whoseData(page).getByRole('link', { name: 'Bruno' }).click();
    await expect(main(page).getByRole('link', { name: /^Chegar a 85 kg/ })).toBeVisible(SETTLED);
  });

  await test.step('Bruno muda os padrões de treino: o próximo exercício entra com eles, e o que já estava não muda (TREINO-019 C01)', async () => {
    await nav(bruno).getByRole('link', { name: 'Família', exact: true }).click();
    await members(bruno).filter({ hasText: '(você)' }).click();
    await bruno.getByRole('link', { name: /^Preferências/ }).click();
    const row = main(bruno).getByRole('button', { name: /^Padrões de treino/ });
    await expect(row).toContainText('3 × 12 · 3 × 60 s por tempo · descanso 1:30');
    await row.click();
    const sheet = bruno.getByRole('dialog', { name: 'Padrões de treino' });
    await sheet.getByRole('textbox', { name: 'Séries', exact: true }).fill('4');
    await sheet.getByRole('textbox', { name: 'Repetições' }).fill('10');
    await sheet.getByRole('textbox', { name: 'Descanso entre séries' }).fill('2:00');
    await sheet.getByRole('button', { name: 'Salvar' }).click();
    await expect(sheet).toHaveCount(0);
    await expect(row).toContainText('4 × 10 · 4 × 60 s por tempo · descanso 2:00');
    await nav(bruno).getByRole('link', { name: 'Saúde', exact: true }).click();
    await sections(bruno).getByRole('link', { name: 'Treinos' }).click();
    await addToWorkout(bruno, 'Remada curvada com barra');
    await expect(dayExercise(bruno, 'Remada curvada com barra')).toContainText('4 × 10', SETTLED);
    await expect(dayExercise(bruno, 'Supino reto com barra')).toContainText('3 × 12');
    await bruno.getByRole('button', { name: 'Ações de Remada curvada com barra' }).click();
    await dialog(bruno).getByRole('button', { name: /Editar séries e descanso/ }).click();
    await expect(dialog(bruno).getByRole('textbox', { name: 'Descanso entre séries' })).toHaveValue('2:00');
    await dialog(bruno).getByRole('button', { name: 'Fechar' }).click();
  });

  await test.step('Ana, que nunca mudou os dela, adiciona um exercício ao treino do Bruno: valem os padrões do Bruno (TREINO-019 C04)', async () => {
    await sections(page).getByRole('link', { name: 'Treinos' }).click();
    await whoseWorkouts(page).getByRole('link', { name: 'Bruno' }).click();
    await addToWorkout(page, 'Agachamento livre');
    await expect(dayExercise(page, 'Agachamento livre')).toContainText('4 × 10', SETTLED);
    await expect(dayExercise(page, 'Supino reto com barra')).toContainText('3 × 12');
  });

  await test.step('Theo registra como feito o treino que montou (TREINO-007 C03)', async () => {
    await workouts(own).filter({ hasText: 'Treino que o Theo montou' }).click();
    await own.getByRole('button', { name: 'Ações do treino' }).click();
    await dialog(own).getByRole('button', { name: /^Registrar como feito/ }).click();
    const sheet = own.getByRole('dialog', { name: 'Registrar treino feito' });
    await expect(sheet.getByText('Treino que o Theo montou · sem as séries.')).toBeVisible();
    await sheet.getByRole('button', { name: 'Registrar' }).click();
    await expect(own.getByText(/^Treino que o Theo montou registrado /)).toBeVisible();
    await expect(workouts(own).filter({ hasText: 'Treino que o Theo montou' })).toContainText('hoje', SETTLED);
  });

  await test.step('Bruno guarda o plano dele; Ana usa uma cópia, e o plano do Bruno continua guardado (TREINO-018 C04)', async () => {
    await bruno.getByRole('button', { name: 'Criar plano de treino' }).click();
    await dialog(bruno).getByRole('textbox', { name: 'Nome' }).fill('Plano do Bruno');
    await dialog(bruno).getByRole('button', { name: 'Salvar' }).click();
    await expect(activePlan(bruno)).toContainText('Plano do Bruno', SETTLED);
    await bruno.getByRole('button', { name: 'Ações do plano de treino' }).click();
    await dialog(bruno).getByRole('button', { name: /^Arquivar plano de treino/ }).click();
    await bruno.getByRole('dialog', { name: 'Arquivar “Plano do Bruno”?' }).getByRole('button', { name: 'Arquivar' }).click();
    await expect(bruno.getByText('Plano do Bruno foi guardado. Os treinos dele estão em Treinos livres.')).toBeVisible();

    // With no workout of hers yet, Treinos offers only to make or copy one; the saved plans come with the first.
    await whoseWorkouts(page).getByRole('link', { name: 'Você' }).click();
    await buildWorkout(page, 'Treino da Ana', 'Flexão de braços');
    await main(page).getByRole('link', { name: 'Escolher plano de treino' }).click();
    await expect(title(page, 'Planos de treino')).toBeVisible();
    await expect(savedPlans(page).filter({ hasText: 'Plano do Bruno' })).toContainText('Bruno · ', SETTLED);
    await savedPlans(page).filter({ hasText: 'Plano do Bruno' }).click();
    await expect(dialog(page).getByText(/^Você recebe uma cópia independente, sem o histórico de Bruno\./)).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Usar uma cópia' }).click();
    await expect(activePlan(page)).toContainText('Plano do Bruno', SETTLED);
    await expect(main(page).getByRole('link', { name: /Treino do Bruno/ }).first()).toBeVisible(SETTLED);
    // Bruno still follows no plan, and his own is still among the saved ones: a plan taken from him would leave the list.
    await whoseWorkouts(page).getByRole('link', { name: 'Bruno' }).click();
    await main(page).getByRole('link', { name: 'Escolher plano de treino' }).click();
    await expect(title(page, 'Planos de treino')).toBeVisible();
    await page.reload();
    await expect(savedPlans(page).filter({ hasText: 'Plano do Bruno' })).toContainText('Bruno · ', SETTLED);
  });

  await brunoContext.close();
  await theoContext.close();
});
