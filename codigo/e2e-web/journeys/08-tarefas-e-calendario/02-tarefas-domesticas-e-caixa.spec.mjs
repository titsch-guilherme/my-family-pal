// Journey 02 — Chores and the task box: with a date, an hour, without a date, every week, pending, after they are
// done, open to anyone, one each and by turns; then a template kept, used, changed and deleted. Black box against the
// real dev environment (ADR-0066): only the screens, with empty test accounts; nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-TAR-CHORE-001 · C01 Com data; C02 Com hora; C03 Sem data; C04 Toda semana; C05 Campos obrigatórios
//   RF-TAR-CHORE-002 · C01 Passou do dia; C02 Fazer depois
//   RF-TAR-CHORE-003 · C01 Começou um novo ciclo
//   RF-TAR-CHORE-004 · C01 Um tempo depois
//   RF-TAR-CHORE-005 · C01 Aparece em "Livres"; C02 Quem fez; C03 Pegar para mim
//   RF-TAR-CHORE-006 · C01 Uma para cada
//   RF-TAR-CHORE-007 · C01 Uma vez de cada
//   RF-TAR-MODELO-001 · C01 Guardar ao criar
//   RF-TAR-MODELO-002 · C01 Usar um modelo; C02 Caixa vazia
//   RF-TAR-MODELO-003 · C01 Mudar um modelo; C02 Excluir um modelo
import { expect, test } from '../../support/journey.mjs';
import { main, notice } from '../../support/nutrition.mjs';
import { addDependent, backToToday, choose, circle, fillTask, goTo, group, mark, newChore, openNew, openOnes, openTasks, options, plus, plusMonths, question, row, save, sheet, shortDate, startFamily, todayOf, weekday } from '../../support/tasks.mjs';

test('[RF-TAR-CHORE-001][RF-TAR-CHORE-002][RF-TAR-CHORE-003][RF-TAR-CHORE-004][RF-TAR-CHORE-005][RF-TAR-CHORE-006][RF-TAR-CHORE-007][RF-TAR-MODELO-001][RF-TAR-MODELO-002][RF-TAR-MODELO-003] 02 tarefas domésticas e a caixa de tarefas', async ({ page, env, accounts }) => {
  test.setTimeout(600_000);
  let today;
  const bruno = () => group(page, 'Bruno Teste');
  const maya = () => group(page, 'Maya');
  const theo = () => group(page, 'Theo');
  const openBox = async () => {
    await page.getByRole('button', { name: 'Mais opções' }).click();
    await sheet(page, 'Mais opções').getByRole('link', { name: /^Caixa de tarefas/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Caixa de tarefas' })).toBeVisible();
  };
  const backToBoard = async () => {
    await page.getByRole('link', { name: 'Voltar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Tarefas', exact: true })).toBeVisible();
  };

  await test.step('pré-voo: conta de teste vazia, família e dois dependentes sem conta', async () => {
    await startFamily(page, env, await accounts.create('Bruno Teste'));
    await addDependent(page, 'Maya');
    await addDependent(page, 'Theo');
    today = await todayOf(page);
    await openTasks(page);
  });

  await test.step('a caixa vazia explica como guardar o primeiro modelo (MODELO-002 C02)', async () => {
    await openBox();
    await expect(main(page).getByRole('heading', { name: 'Guarde o que se repete de vez em quando' })).toBeVisible();
    await expect(main(page)).toContainText('Ao criar uma tarefa, ligue “Guardar na caixa de tarefas”.');
    await backToBoard();
  });

  await test.step('sem título a tarefa não é criada e o campo fica indicado (CHORE-001 C05)', async () => {
    await openNew(page, 'Tarefa doméstica');
    await save(page);
    await expect(main(page)).toContainText('Escreva um título.');
    await expect(page.getByRole('heading', { level: 1, name: 'Nova tarefa doméstica' })).toBeVisible();
  });

  await test.step('com hora: hoje às 18h30 (CHORE-001 C02)', async () => {
    await fillTask(page, { title: 'Levar o lixo', members: ['Você'], date: today, time: '18:30' });
    await save(page);
    await expect(row(bruno(), 'Levar o lixo')).toContainText('18h30');
  });

  await test.step('com data: só aparece no dia dela (CHORE-001 C01)', async () => {
    await newChore(page, { title: 'Comprar o presente', members: ['Você'], date: plus(today, 3) });
    await backToToday(page);
    await expect(main(page)).not.toContainText('Comprar o presente');
    await goTo(page, today, plus(today, 3));
    await expect(row(bruno(), 'Comprar o presente')).toBeVisible();
    await backToToday(page);
  });

  await test.step('sem data: em "Sem data" no quadro de hoje, sem virar atrasada, até ser feita (CHORE-001 C03)', async () => {
    await newChore(page, { title: 'Consertar a porta', members: ['Você'], date: null });
    await expect(bruno()).toContainText(/Sem data.*Consertar a porta/);
    await expect(bruno()).not.toContainText(/Pendentes|Desde/);
    // A day to come shows only what is planned for it (RN-TAR-QUADRO-005).
    await goTo(page, today, plus(today, 1));
    await expect(main(page)).not.toContainText('Consertar a porta');
    await backToToday(page);
    await expect(bruno()).toContainText(/Sem data.*Consertar a porta/);
    await mark(bruno(), 'Consertar a porta');
  });

  await test.step('toda semana até uma data, começada na semana passada: o ciclo novo tem uma só, por fazer (CHORE-001 C04, CHORE-003 C01)', async () => {
    await newChore(page, { title: 'Lavar o banheiro', members: ['Você'], date: plus(today, -7), repeat: true, unit: 'semanas', weekdays: [weekday(today)], until: plus(today, 7) });
    await expect(row(bruno(), 'Lavar o banheiro')).toHaveCount(1);
    await expect(row(bruno(), 'Lavar o banheiro')).not.toContainText('Desde');
    await expect(circle(bruno(), 'Lavar o banheiro')).not.toBeChecked();
    await goTo(page, today, plus(today, 7));
    await expect(row(bruno(), 'Lavar o banheiro')).toBeVisible();
    await goTo(page, plus(today, 7), plus(today, 14));
    await expect(main(page)).not.toContainText('Lavar o banheiro');
    await backToToday(page);
  });

  await test.step('passou do dia: no topo, em "Pendentes", com a data; feita hoje, sai das pendências (CHORE-002 C01, C02)', async () => {
    await newChore(page, { title: 'Revisar o carro', members: ['Você'], date: plus(today, -2) });
    await expect(bruno().getByRole('heading', { level: 3 }).first()).toHaveText('Pendentes');
    await expect(row(bruno(), 'Revisar o carro')).toContainText(`Desde ${shortDate(plus(today, -2))}`);
    await mark(bruno(), 'Revisar o carro');
    const opened = await options(page, bruno(), 'Revisar o carro');
    await expect(opened).toContainText(/Marcada por Bruno Teste, hoje às/);
    await opened.getByRole('button', { name: 'Fechar' }).click();
    await page.reload();
    await expect(bruno()).toBeVisible();
    await expect(bruno().getByRole('heading', { level: 3, name: 'Pendentes' })).toHaveCount(0);
  });

  await test.step('repetir três meses depois de feita (CHORE-004 C01)', async () => {
    await newChore(page, { title: 'Trocar o filtro', members: ['Você'], date: today, repeat: true, afterDone: true, unit: 'meses', every: 3 });
    await mark(bruno(), 'Trocar o filtro');
    await page.getByRole('link', { name: 'Buscar tarefa' }).click();
    await page.getByRole('searchbox').fill('filtro');
    await expect(main(page).getByRole('list', { name: 'Buscar tarefa' })).toContainText(`próxima: ${shortDate(plusMonths(today, 3))}`);
    await backToBoard();
  });

  await test.step('livre: uma vez só, em "Livres"; quem marca é quem fez, e dá para trocar (CHORE-005 C01, C02)', async () => {
    await newChore(page, { title: 'Regar as plantas', open: true, date: today, repeat: true, unit: 'dias' });
    await expect(row(openOnes(page), 'Regar as plantas')).toHaveCount(1);
    await expect(row(main(page), 'Regar as plantas')).toHaveCount(1);
    await mark(openOnes(page), 'Regar as plantas');
    await expect(row(openOnes(page), 'Regar as plantas')).toContainText('Feita por Bruno Teste');
    await choose(page, openOnes(page), 'Regar as plantas', /^Quem fez/);
    await sheet(page, 'Quem fez “Regar as plantas”?').getByRole('button', { name: /Maya/ }).click();
    await expect(row(openOnes(page), 'Regar as plantas')).toContainText('Feita por Maya');
    await openOnes(page).getByRole('checkbox', { name: 'Desmarcar Regar as plantas' }).click();
    await expect(circle(openOnes(page), 'Regar as plantas')).not.toBeChecked();
  });

  await test.step('"Pegar para mim" vale só desta vez (CHORE-005 C03)', async () => {
    await choose(page, openOnes(page), 'Regar as plantas', /^Pegar para mim/);
    await expect(row(bruno(), 'Regar as plantas')).toBeVisible();
    await expect(openOnes(page)).toHaveCount(0);
    await goTo(page, today, plus(today, 1));
    await expect(row(openOnes(page), 'Regar as plantas')).toBeVisible();
    await expect(row(bruno(), 'Regar as plantas')).toHaveCount(0);
    await backToToday(page);
  });

  await test.step('uma para cada: marcar a da Maya não marca a do Theo (CHORE-006 C01)', async () => {
    await newChore(page, { title: 'Arrumar o quarto', members: ['Maya', 'Theo'], date: today });
    await mark(maya(), 'Arrumar o quarto');
    await expect(circle(theo(), 'Arrumar o quarto')).not.toBeChecked();
  });

  await test.step('revezamento: hoje um, amanhã o outro (CHORE-007 C01)', async () => {
    await newChore(page, { title: 'Lavar a louça', members: ['Você', 'Maya'], date: today, repeat: true, unit: 'dias', rotate: true });
    await expect(row(bruno(), 'Lavar a louça')).toBeVisible();
    await expect(row(maya(), 'Lavar a louça')).toHaveCount(0);
    await goTo(page, today, plus(today, 1));
    await expect(row(maya(), 'Lavar a louça')).toBeVisible();
    await expect(row(bruno(), 'Lavar a louça')).toHaveCount(0);
    await backToToday(page);
  });

  await test.step('guardar na caixa ao criar (MODELO-001 C01)', async () => {
    await newChore(page, { title: 'Preparar a mala', members: ['Maya'], date: today, repeat: true, unit: 'semanas', weekdays: [weekday(today)], keep: true });
    await expect(row(maya(), 'Preparar a mala')).toBeVisible();
    await openBox();
    await expect(main(page).getByRole('list', { name: 'Caixa de tarefas' }).getByRole('listitem')).toHaveText([/Preparar a mala.*Tarefa doméstica · /]);
  });

  await test.step('usar o modelo: o formulário vem preenchido, com hoje e sem membro; nada é criado antes de salvar (MODELO-002 C01)', async () => {
    await main(page).getByRole('link', { name: /^Preparar a mala/ }).click();
    await expect(page.getByLabel('Título', { exact: true })).toHaveValue('Preparar a mala');
    await expect(main(page)).toContainText('Preenchido com um modelo da caixa. Nada é criado até você salvar.');
    await expect(main(page).getByRole('checkbox', { name: 'Repetir' })).toBeChecked();
    for (const member of ['Você', 'Maya', 'Theo']) await expect(main(page).getByRole('group', { name: 'Membros' }).getByRole('button', { name: member })).toHaveAttribute('aria-pressed', 'false');
    await fillTask(page, { members: ['Theo'] });
    await save(page);
    await expect(row(theo(), 'Preparar a mala')).toBeVisible();
  });

  await test.step('mudar o ícone e o título do modelo vale para as próximas, e as que já existem não mudam (MODELO-003 C01)', async () => {
    await openBox();
    await page.getByRole('button', { name: 'Opções de Preparar a mala' }).click();
    await sheet(page, 'Preparar a mala').getByRole('button', { name: 'Mudar modelo' }).click();
    await page.getByRole('button', { name: 'Escolher o ícone' }).click();
    await sheet(page, 'Escolher o ícone').getByRole('button', { name: 'Livro' }).click();
    await page.getByLabel('Título', { exact: true }).fill('Arrumar a mochila');
    await save(page);
    await main(page).getByRole('link', { name: /^Arrumar a mochila/ }).click();
    await page.getByRole('button', { name: 'Escolher o ícone' }).click();
    await expect(sheet(page, 'Escolher o ícone').getByRole('button', { name: 'Livro' })).toHaveAttribute('aria-pressed', 'true');
    await sheet(page, 'Escolher o ícone').getByRole('button', { name: 'Fechar' }).click();
    await page.getByRole('button', { name: 'Voltar' }).click();
  });

  await test.step('excluir o modelo não mexe nas tarefas criadas com ele (MODELO-003 C02)', async () => {
    await page.getByRole('button', { name: 'Opções de Arrumar a mochila' }).click();
    await sheet(page, 'Arrumar a mochila').getByRole('button', { name: 'Excluir modelo' }).click();
    await question(page, 'Excluir o modelo “Arrumar a mochila”?').getByRole('button', { name: 'Excluir modelo' }).click();
    await expect(notice(page, 'Modelo excluído. As tarefas criadas com ele continuam no quadro.')).toBeVisible();
    await expect(main(page).getByRole('heading', { name: 'Guarde o que se repete de vez em quando' })).toBeVisible();
    await backToBoard();
    await expect(row(maya(), 'Preparar a mala')).toBeVisible();
    await expect(row(theo(), 'Preparar a mala')).toBeVisible();
  });
});
