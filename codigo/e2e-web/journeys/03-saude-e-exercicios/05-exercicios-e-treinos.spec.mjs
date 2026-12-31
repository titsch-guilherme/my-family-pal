// Journey 05 of module 03 — Exercises and workouts. Black box against the real dev environment (ADR-0066): one empty
// test account creates its family with a dependent, walks the exercise library, creates an exercise of the family,
// builds a workout, puts it in a plan, copies it to the dependent and deletes it. Nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-SAU-EXERCICIO-001 · C01 Buscar por nome; C02 Filtrar por grupo muscular e equipamento; C03 Busca no idioma do
//                          app; C04 Nada encontrado; C05 Escolher vários para o treino; C07 Filtros recolhidos
//   RF-SAU-EXERCICIO-002 · C01 Detalhe de um exercício base
//   RF-SAU-EXERCICIO-003 · C01 Criar; C02 Campos mínimos; C03 Sem grupo muscular; C04 Atalho na busca
//   RF-SAU-EXERCICIO-004 · C02 Excluir em uso; C03 Exercício base não é editável
//   RF-SAU-EXERCICIO-007 · C01 Adicionar o vídeo; C05 Trocar ou tirar o vídeo
//   RF-SAU-TREINO-001 · C01 Lista; C02 Sem treinos
//   RF-SAU-TREINO-002 · C01 Detalhe
//   RF-SAU-TREINO-003 · C01 Treino válido; C02 Exercício por duração; C03 Treino sem exercícios; C05 Nome antes
//                          dos exercícios
//   RF-SAU-TREINO-004 · C01 Atualizar carga
//   RF-SAU-TREINO-005 · C01 Exclusão
//   RF-SAU-TREINO-008 · C01 Responsável
//   RF-SAU-TREINO-011 · C01 Séries diferentes; C02 Séries iguais; C03 Ajuste em lote
//   RF-SAU-TREINO-012 · C01 Arrastar; C02 Reordenar sem arrastar; C03 Superset se move junto
//   RF-SAU-TREINO-013 · C01 Criar superset; C02 Desfazer superset
//   RF-SAU-TREINO-014 · C01 Sugestões de troca; C02 Troca mantém as séries
//   RF-SAU-TREINO-015 · C01 Descanso padrão; C02 Duração estimada
//   RF-SAU-TREINO-010 · C09 Criar plano de treino
//   RF-SAU-TREINO-016 · C02 Copiar para um dependente; C03 Cópia independente
// The journey also builds a plan by structure with the workout and a rest day; the other cases of the plan
// (RF-SAU-TREINO-006 and -010) are not claimed here: journeys 10 and 11 cover them.
import { expect, openSignIn, signInWithPassword, skipModuleTour, test, tick } from '../../support/journey.mjs';
import { typeSecret } from '../../support/secret.mjs';

const nav = (page) => page.getByRole('navigation', { name: 'Navegação principal' });
const whose = (page) => page.getByRole('group', { name: /^De quem são/ });
const dialog = (page) => page.locator('[role="dialog"], [role="alertdialog"]');
const results = (page) => page.getByRole('list', { name: 'Exercícios', exact: true });
const search = (page) => page.getByRole('searchbox', { name: 'Buscar exercício' });
const dayExercises = (page) => page.getByRole('list', { name: 'Exercícios do dia' }).getByRole('listitem');
const workouts = (page) => page.getByRole('list', { name: 'Treinos' }).getByRole('link');
/** The exercises of the day from top to bottom, by the name each "Ações de …" button carries (the ones of a superset too). */
const dayOrder = (page) =>
  page
    .getByRole('list', { name: 'Exercícios do dia' })
    .getByRole('button', { name: /^Ações de / })
    .evaluateAll((buttons) => buttons.map((b) => b.getAttribute('aria-label').replace('Ações de ', '')));
const OWN = 'Subida no caixote';

test('[RF-SAU-EXERCICIO-001][RF-SAU-EXERCICIO-002][RF-SAU-EXERCICIO-003][RF-SAU-EXERCICIO-004][RF-SAU-EXERCICIO-007][RF-SAU-TREINO-001][RF-SAU-TREINO-002][RF-SAU-TREINO-003][RF-SAU-TREINO-004][RF-SAU-TREINO-005][RF-SAU-TREINO-008][RF-SAU-TREINO-010][RF-SAU-TREINO-011][RF-SAU-TREINO-012][RF-SAU-TREINO-013][RF-SAU-TREINO-014][RF-SAU-TREINO-015][RF-SAU-TREINO-016] 05 exercícios e treinos', async ({ page, browser, accounts, env }) => {
  test.setTimeout(420_000);
  page.setDefaultTimeout(30_000);
  const admin = await accounts.create('Ana Teste');

  await test.step('conta vazia: família com um dependente', async () => {
    await openSignIn(page, env);
    await signInWithPassword(page, admin);
    await page.getByRole('button', { name: 'Aceitar e criar conta' }).click();
    await page.getByRole('button', { name: 'Criar família' }).click();
    // Início greets the person by name since module 07; the address says it is the home screen.
    await expect(page).toHaveURL(/\/home$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // The banner would cover the sheet of the filters.
    await page.getByRole('region', { name: 'Consentimento de cookies' }).getByRole('button', { name: 'Recusar' }).click();
    await nav(page).getByRole('link', { name: 'Família', exact: true }).click();
    await page.getByRole('link', { name: 'Adicionar membro' }).click();
    await page.getByLabel('Nome', { exact: true }).fill('Leo');
    await tick(page.getByRole('checkbox', { name: /É dependente/ }));
    await page.getByRole('button', { name: 'Adicionar à família' }).click();
    await expect(page).toHaveURL(/\/family\/members\//);
  });

  await test.step('Treinos sem nenhum treino', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Nenhum treino ainda' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Novo treino' })).toBeVisible();
  });

  await test.step('biblioteca: buscar por nome, filtrar por grupo e equipamento', async () => {
    await page.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
    await search(page).fill('remada');
    await expect(results(page).getByText('Remada curvada com barra', { exact: true })).toBeVisible();
    await expect(results(page).getByText('Remada unilateral com halter', { exact: true })).toBeVisible();
    await expect(results(page).getByText('Agachamento livre')).toHaveCount(0);
    // By relevance (RN-SAU-EXERCICIO-004): no name that starts with the word comes after one that only has it further on.
    const names = await results(page).getByRole('listitem').getByRole('link').allTextContents();
    const starts = names.map((name) => /^remada/i.test(name));
    expect(starts).toEqual([...starts].sort((a, b) => Number(b) - Number(a)));
    await search(page).fill('');
    // The filters are folded behind "Filtros"; closed, only the chosen ones show, each one a chip that takes it away.
    await expect(page.getByRole('group', { name: 'Filtrar por grupo muscular' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Filtros', exact: true }).click();
    const groups = page.getByRole('group', { name: 'Filtrar por grupo muscular' });
    const equipment = page.getByRole('group', { name: 'Filtrar por equipamento' });
    await groups.getByRole('button', { name: 'Costas' }).click();
    await expect(groups.getByRole('button', { name: 'Costas' })).toHaveAttribute('aria-pressed', 'true');
    await equipment.getByRole('button', { name: 'Halteres' }).click();
    await expect(equipment.getByRole('button', { name: 'Halteres' })).toHaveAttribute('aria-pressed', 'true');
    await expect(groups.getByRole('button', { name: 'Costas' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: /^Ver \d+ exercícios?$/ }).click();
    await expect(page.getByRole('button', { name: 'Filtros, 2 ativos' })).toBeVisible();
    await expect(results(page).getByText('Pullover com halter', { exact: true })).toBeVisible();
    await expect(results(page).getByText('Remada curvada com barra', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Tirar o filtro Halteres' }).click();
    await expect(page.getByRole('button', { name: 'Filtros, 1 ativo' })).toBeVisible();
    await page.getByRole('button', { name: 'Tirar o filtro Costas' }).click();
    await expect(page.getByRole('button', { name: 'Filtros', exact: true })).toBeVisible();
  });

  await test.step('o atalho ao lado de "Filtros" abre a criação com o texto da busca como nome', async () => {
    await search(page).fill('agachamento');
    await expect(page.getByText('Não achou? Crie um exercício da família.')).toBeVisible();
    await page.getByRole('link', { name: 'Criar exercício da família' }).click();
    await expect(page.getByRole('textbox', { name: 'Nome' })).toHaveValue('agachamento');
    await page.goBack();
  });

  await test.step('detalhe de um exercício base: origem, músculos, como fazer e o aviso; não tem como editar', async () => {
    await search(page).fill('supino reto');
    await results(page).getByRole('link').filter({ has: page.getByText('Supino reto com barra', { exact: true }) }).click();
    await expect(page.getByRole('heading', { name: 'Supino reto com barra', level: 1 })).toBeVisible();
    await expect(page.getByText('Biblioteca do My Family Pal')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Músculos' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Como fazer' })).toBeVisible();
    await expect(page.getByText('Este app não substitui orientação de um profissional de educação física.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Duplicar como exercício da família' })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Editar/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Excluir/ })).toHaveCount(0);
    await page.goBack();
  });

  await test.step('o vídeo da família no exercício: adicionar, trocar e tirar, e cada mudança fica depois de recarregar', async () => {
    const video = page.getByRole('region', { name: 'Vídeo da família' });
    const save = async (link) => {
      await dialog(page).getByRole('textbox', { name: 'Link do YouTube' }).fill(link);
      await dialog(page).getByRole('button', { name: 'Salvar' }).click();
      await expect(dialog(page)).toHaveCount(0);
    };
    // The read model follows the command shortly after, and the page reads the exercise once.
    const staysAfterReload = (check) =>
      expect(async () => {
        await page.reload();
        await check({ timeout: 5_000 });
      }).toPass({ timeout: 40_000 });
    await search(page).fill('supino reto');
    await results(page).getByRole('link').filter({ has: page.getByText('Supino reto com barra', { exact: true }) }).click();
    await video.getByRole('button', { name: 'Adicionar vídeo' }).click();
    await save('https://www.youtube.com/watch?v=abc123XYZ_0&si=origem');
    await expect(video.getByText(/^youtu\.be\/abc123XYZ_0 · adicionado por Ana Teste em /)).toBeVisible();
    await staysAfterReload((within) => expect(video.getByRole('link', { name: 'Ver vídeo' })).toHaveAttribute('href', 'https://youtu.be/abc123XYZ_0', within));
    await video.getByRole('button', { name: 'Trocar vídeo' }).click();
    await save('https://m.youtube.com/shorts/outro_VID-1');
    await expect(video.getByText(/^youtu\.be\/outro_VID-1 · adicionado por Ana Teste em /)).toBeVisible();
    await staysAfterReload((within) => expect(video.getByRole('link', { name: 'Ver vídeo' })).toHaveAttribute('href', 'https://youtu.be/outro_VID-1', within));
    await video.getByRole('button', { name: 'Tirar vídeo' }).click();
    await expect(video.getByRole('button', { name: 'Adicionar vídeo' })).toBeVisible();
    await staysAfterReload((within) => expect(video.getByRole('button', { name: 'Adicionar vídeo' })).toBeVisible(within));
    await page.goBack();
  });

  await test.step('nada encontrado leva a criar o exercício da família: campos mínimos, sem grupo muscular', async () => {
    await search(page).fill(OWN);
    await expect(page.getByRole('heading', { name: 'Nenhum exercício com esse nome' })).toBeVisible();
    await page.getByRole('link', { name: 'Criar exercício da família' }).click();
    const name = page.getByRole('textbox', { name: 'Nome' });
    await expect(name).toHaveValue(OWN);
    await name.fill('');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByText('Digite um nome de 1 a 80 caracteres.')).toBeVisible();
    await expect(page.getByText('Escolha como registrar.')).toBeVisible();
    await name.fill(OWN);
    await page.getByRole('combobox', { name: 'Como registrar' }).selectOption({ label: 'Só repetições' });
    await page.getByRole('button', { name: 'Salvar' }).click();
    // The exercise just created opens, even while the read model catches up.
    await expect(page.getByRole('heading', { name: OWN, level: 1 })).toBeVisible();
    await expect(page.getByText('Não foi possível carregar')).toHaveCount(0);
  });

  await test.step('com o navegador em en-US, a busca acha os mesmos exercícios pelo nome em inglês', async () => {
    const context = await browser.newContext({ locale: 'en-US' });
    const english = await context.newPage();
    await skipModuleTour(english);
    await english.goto(env.appUrl);
    await english.getByLabel('E-mail', { exact: true }).fill(admin.email);
    await typeSecret(english.getByLabel('Password', { exact: true }), admin.password);
    await english.getByRole('button', { name: 'Sign in with e-mail' }).click();
    await english.getByRole('navigation').getByRole('link', { name: 'Health' }).click();
    await english.getByRole('link', { name: 'Exercise library' }).click();
    await english.getByRole('searchbox', { name: 'Search exercises' }).fill('row');
    const found = english.getByRole('list', { name: 'Exercises', exact: true });
    await expect(found.getByText('Barbell bent-over row', { exact: true })).toBeVisible();
    await expect(found.getByText('One-arm dumbbell row', { exact: true })).toBeVisible();
    await expect(found.getByText(/Remada/)).toHaveCount(0);
    await context.close();
  });

  await test.step('treino sem exercícios não salva, mesmo com nome', async () => {
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await page.getByRole('button', { name: 'Novo treino' }).click();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await search(page).fill('supino reto');
    await tick(page.getByRole('checkbox', { name: 'Escolher Supino reto com barra', exact: true }));
    await page.getByRole('button', { name: /^Adicionar 1/ }).click();
    await page.getByRole('button', { name: 'Ações de Supino reto com barra' }).click();
    await dialog(page).getByRole('button', { name: 'Remover do dia' }).click();
    await expect(dayExercises(page)).toHaveCount(0);
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill('Treino vazio');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Escolha ao menos um exercício.' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Nenhum treino ainda' })).toBeVisible();
  });

  await test.step('novo treino: o nome antes dos exercícios, com "Treino A" pronto, e livre sem plano de treino (TREINO-003 C05); escolher vários na biblioteca, com a busca mudando no meio', async () => {
    await page.getByRole('button', { name: 'Novo treino' }).click();
    await expect(dialog(page).getByRole('textbox', { name: 'Nome do treino' })).toHaveValue('Treino A');
    await expect(dialog(page).getByText('Você ainda não tem um plano de treino. Ele fica em Treinos livres.')).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Escolher exercícios' }).click();
    await expect(page.getByText('Treino A', { exact: true }).first()).toBeVisible();
    await search(page).fill('supino reto');
    await tick(page.getByRole('checkbox', { name: 'Escolher Supino reto com barra', exact: true }));
    await search(page).fill('prancha');
    await tick(page.getByRole('checkbox', { name: 'Escolher Prancha', exact: true }));
    await search(page).fill(OWN);
    await expect(results(page).getByText('Da família')).toBeVisible();
    await tick(page.getByRole('checkbox', { name: `Escolher ${OWN}` }));
    await page.getByRole('button', { name: /^Adicionar 3/ }).click();
    await expect(dayExercises(page)).toHaveCount(3);
    // Every set comes with a target: repetitions, or seconds in an exercise by duration.
    await expect(dayExercises(page).nth(0)).toContainText('3 × 12');
    await expect(dayExercises(page).nth(1)).toContainText('3 × 60 s');
    await expect(page.getByText(/^Duração estimada do dia: cerca de \d+ min$/)).toBeVisible();
  });

  await test.step('séries com alvos diferentes; a ordem muda sem arrastar; mais um exercício não desfaz o que foi ajustado', async () => {
    await page.getByRole('button', { name: 'Ações de Supino reto com barra' }).click();
    await dialog(page).getByRole('button', { name: /Editar séries e descanso/ }).click();
    await expect(dialog(page).getByRole('textbox', { name: 'Descanso entre séries' })).toHaveValue('1:30');
    await dialog(page).getByRole('textbox', { name: 'Repetições da série 3' }).fill('8');
    await dialog(page).getByRole('textbox', { name: 'Carga da série 1' }).fill('60');
    await dialog(page).getByRole('button', { name: 'Pronto' }).click();
    await expect(dayExercises(page).nth(0)).toContainText('3 × 12, 12, 8');
    await page.getByRole('button', { name: 'Ações de Prancha' }).click();
    await dialog(page).getByRole('button', { name: 'Mover para cima' }).click();
    await expect(dayExercises(page).nth(0)).toContainText('Prancha');
    await expect(dayExercises(page).nth(1)).toContainText('Supino reto com barra');
    await page.getByRole('link', { name: 'Adicionar exercício' }).click();
    await search(page).fill('remada curvada');
    await tick(page.getByRole('checkbox', { name: 'Escolher Remada curvada com barra', exact: true }));
    await page.getByRole('button', { name: /^Adicionar 1/ }).click();
    await expect(dayExercises(page)).toHaveCount(4);
    await expect(dayExercises(page).nth(0)).toContainText('Prancha');
    await expect(dayExercises(page).nth(1)).toContainText('3 × 12, 12, 8');
  });

  await test.step('treino sem nome não salva; com nome, aparece na lista com o detalhe', async () => {
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill('');
    await page.getByRole('button', { name: 'Salvar' }).click();
    await expect(page.getByText('Digite um nome de 1 a 60 caracteres.')).toBeVisible();
    await page.getByRole('textbox', { name: 'Nome do treino' }).fill('Treino A');
    await page.getByRole('button', { name: 'Salvar' }).click();
    // The list has the workout right after saving, without reloading.
    await expect(workouts(page).filter({ hasText: 'Treino A' })).toContainText('4 exercícios');
    const detail = page.getByRole('region', { name: 'Detalhe do dia' });
    await expect(detail.getByRole('heading', { name: 'Treino A' })).toBeVisible();
    await expect(detail.getByText(/^Cerca de \d+ min · 4 exercícios · descanso padrão 1:30$/)).toBeVisible();
    await expect(dayExercises(page).nth(0)).toContainText('3 × 60 s');
    await expect(dayExercises(page).nth(1)).toContainText('3 × 12, 12, 8');
    await expect(page.getByRole('button', { name: 'Iniciar este treino' })).toBeVisible();
    await page.reload();
    await expect(workouts(page).filter({ hasText: 'Treino A' })).toBeVisible();
  });

  await test.step('no treino salvo: arrastar muda a ordem, não a duração, e a ordem fica', async () => {
    const PRESS = 'Supino reto com barra';
    const ROW = 'Remada curvada com barra';
    const minutes = page.getByRole('region', { name: 'Detalhe do dia' }).getByText(/^Cerca de \d+ min/);
    const before = await minutes.textContent();
    await expect.poll(() => dayOrder(page)).toEqual(['Prancha', PRESS, OWN, ROW]);
    // The new order shows before the service has it: reloading right away could cancel the command on its way.
    const saved = page.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/commands/UpdateWorkout'));
    await dayExercises(page).filter({ hasText: ROW }).dragTo(dayExercises(page).filter({ hasText: 'Prancha' }));
    await expect.poll(() => dayOrder(page)).toEqual([ROW, 'Prancha', PRESS, OWN]);
    await expect(minutes).toHaveText(before);
    expect((await saved).ok()).toBe(true);
    // The read model follows the command shortly after, and the page reads the workout once.
    await expect(async () => {
      await page.reload();
      await workouts(page).filter({ hasText: 'Treino A' }).click();
      await expect.poll(() => dayOrder(page), { timeout: 5_000 }).toEqual([ROW, 'Prancha', PRESS, OWN]);
    }).toPass({ timeout: 40_000 });
  });

  await test.step('no treino salvo: carga em todas as séries, superset feito e desfeito, troca que mantém as séries', async () => {
    await page.getByRole('button', { name: 'Ações de Remada curvada com barra' }).click();
    await dialog(page).getByRole('button', { name: /Editar séries e descanso/ }).click();
    await dialog(page).getByRole('textbox', { name: 'Carga da série 1' }).fill('40');
    await tick(dialog(page).getByRole('checkbox', { name: /Aplicar às séries seguintes/ }));
    await dialog(page).getByRole('button', { name: 'Pronto' }).click();
    await expect(dayExercises(page).filter({ hasText: 'Remada curvada com barra' })).toContainText('3 × 12 · 40 kg');
    await page.getByRole('button', { name: 'Ações de Supino reto com barra' }).click();
    await dialog(page).getByRole('button', { name: /Fazer superset com/ }).click();
    await dialog(page).getByRole('button', { name: new RegExp(`^${OWN}`) }).click();
    await expect(page.getByRole('list', { name: 'Superset' })).toBeVisible();
    // Moving one exercise of the superset moves both, still together.
    await page.getByRole('button', { name: 'Ações de Supino reto com barra' }).click();
    await dialog(page).getByRole('button', { name: 'Mover para cima' }).click();
    await expect.poll(() => dayOrder(page)).toEqual(['Remada curvada com barra', 'Supino reto com barra', OWN, 'Prancha']);
    await expect(page.getByRole('list', { name: 'Superset' }).getByRole('listitem')).toHaveCount(2);
    await page.getByRole('button', { name: 'Desfazer superset' }).click();
    await expect(page.getByRole('list', { name: 'Superset' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Ações de Supino reto com barra' }).click();
    await dialog(page).getByRole('button', { name: /Trocar por outro/ }).click();
    await expect(dialog(page)).toContainText('Mesmos músculos · peito');
    // The three suggestions RN-SAU-TREINO-014 gives as its example for this exercise, in its order.
    const suggestions = dialog(page).getByRole('listitem');
    await expect(suggestions.nth(0)).toContainText('Flexão de braços');
    await expect(suggestions.nth(1)).toContainText('Supino inclinado com halteres');
    await expect(suggestions.nth(2)).toContainText('Crucifixo com halteres');
    await expect(dialog(page).getByRole('link', { name: 'Buscar outro exercício' })).toBeVisible();
    await dialog(page).getByRole('button', { name: /^Crucifixo com halteres/ }).click();
    await expect(dayExercises(page).filter({ hasText: 'Supino reto com barra' })).toHaveCount(0);
    await expect(dayExercises(page).filter({ hasText: 'Crucifixo com halteres' })).toBeVisible();
    await expect(dayExercises(page).filter({ hasText: 'Crucifixo com halteres' })).toContainText('3 × 12, 12, 8');
    // The equipment changed, so the load of the first set (60 kg) does not come along.
    await page.getByRole('button', { name: 'Ações de Crucifixo com halteres' }).click();
    await dialog(page).getByRole('button', { name: /Editar séries e descanso/ }).click();
    await expect(dialog(page).getByRole('textbox', { name: 'Repetições da série 3' })).toHaveValue('8');
    await expect(dialog(page).getByRole('textbox', { name: 'Carga da série 1' })).toHaveValue('');
    await dialog(page).getByRole('button', { name: 'Fechar' }).click();
  });

  await test.step('exercício da família em uso: excluir avisa de quantos treinos ele sai, e ele sai', async () => {
    await page.getByRole('link', { name: 'Biblioteca de exercícios' }).click();
    await search(page).fill(OWN);
    await results(page).getByRole('link', { name: new RegExp(`^${OWN}`) }).click();
    await page.getByRole('link', { name: 'Editar exercício' }).click();
    await page.getByRole('button', { name: 'Excluir' }).click();
    await expect(page.getByRole('alertdialog')).toContainText('Ele sai de 1 treino. As sessões já registradas ficam.');
    await page.getByRole('alertdialog').getByRole('button', { name: 'Excluir' }).click();
    await search(page).fill(OWN);
    await expect(page.getByRole('heading', { name: 'Nenhum exercício com esse nome' })).toBeVisible();
    await nav(page).getByRole('link', { name: 'Saúde', exact: true }).click();
    await workouts(page).filter({ hasText: 'Treino A' }).click();
    await expect(dayExercises(page)).toHaveCount(3);
    await expect(dayExercises(page).filter({ hasText: OWN })).toHaveCount(0);
    // What was changed before is all there: nothing was undone by a read that was behind.
    await expect(dayExercises(page).filter({ hasText: 'Remada curvada com barra' })).toContainText('3 × 12 · 40 kg');
    await expect(dayExercises(page).filter({ hasText: 'Crucifixo com halteres' })).toBeVisible();
  });

  await test.step('plano por estrutura com o treino e uma folga: o treino é o próximo', async () => {
    await page.getByRole('button', { name: 'Criar plano de treino' }).click();
    // Each model has a line that explains it, and the line follows the choice (TREINO-010 C09).
    await expect(dialog(page).getByRole('radio', { name: /Por estrutura/ })).toBeChecked();
    await expect(dialog(page).getByText('Treinos e folgas numa sequência que você segue no seu ritmo, sem dia fixo.')).toBeVisible();
    await dialog(page).getByText('Por dia da semana', { exact: true }).click();
    await expect(dialog(page).getByText('Cada treino num dia fixo da semana, com horário se quiser.')).toBeVisible();
    await dialog(page).getByText('Por estrutura', { exact: true }).click();
    await dialog(page).getByRole('textbox', { name: 'Nome' }).fill('Plano de teste');
    await dialog(page).getByRole('button', { name: 'Salvar' }).click();
    const plan = page.getByRole('region', { name: 'Plano de treino ativo' });
    await expect(plan.getByText('Plano de teste')).toBeVisible();
    await expect(plan.getByText(/Por estrutura · .* · próximo: Dia 1, Treino A/)).toBeVisible();
    await expect(page.getByRole('list', { name: 'Dias do plano de treino' }).getByRole('link', { name: /Treino A/ })).toContainText('Próximo');
    await page.getByRole('button', { name: 'Adicionar folga' }).click();
    await expect(plan.getByText(/1 treino, 1 folga/)).toBeVisible();
    await expect(page.getByRole('list', { name: 'Dias do plano de treino' }).getByRole('listitem')).toHaveCount(2);
  });

  await test.step('o responsável vê os treinos do dependente, vazios, e copia o treino para ele', async () => {
    await whose(page).getByRole('link', { name: 'Leo' }).click();
    await expect(page.getByText(/^Treinos do Leo\. Você é responsável por ele/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nenhum treino ainda' })).toBeVisible();
    await whose(page).getByRole('link', { name: 'Você' }).click();
    await page.getByRole('list', { name: 'Dias do plano de treino' }).getByRole('link', { name: /Treino A/ }).click();
    await page.getByRole('button', { name: 'Ações do treino' }).click();
    await dialog(page).getByRole('button', { name: 'Copiar para…' }).click();
    await tick(dialog(page).getByRole('radio', { name: /Leo/ }));
    await dialog(page).getByRole('button', { name: /^Copiar/ }).click();
    await whose(page).getByRole('link', { name: 'Leo' }).click();
    await expect(workouts(page).filter({ hasText: 'Treino A' })).toBeVisible();
  });

  await test.step('excluir o treino: ele sai da lista e do plano', async () => {
    await whose(page).getByRole('link', { name: 'Você' }).click();
    await page.getByRole('list', { name: 'Dias do plano de treino' }).getByRole('link', { name: /Treino A/ }).click();
    await page.getByRole('button', { name: 'Ações do treino' }).click();
    await dialog(page).getByRole('button', { name: 'Excluir treino' }).click();
    await expect(page.getByRole('alertdialog', { name: 'Excluir “Treino A”?' })).toContainText('Ele sai do plano. As sessões já registradas ficam.');
    await page.getByRole('alertdialog').getByRole('button', { name: 'Excluir' }).click();
    await expect(page.getByText('Treino A')).toHaveCount(0);
    // The copy of the dependent is his own: it stays.
    await whose(page).getByRole('link', { name: 'Leo' }).click();
    await expect(workouts(page).filter({ hasText: 'Treino A' })).toBeVisible();
  });
});
