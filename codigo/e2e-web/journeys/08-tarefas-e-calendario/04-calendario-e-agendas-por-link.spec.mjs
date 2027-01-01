// Journey 04 — The family calendar and the calendars by link: events with an hour, of a whole day and that repeat,
// the three views, changing and deleting one that repeats, the filter, the layers, the search, and a public calendar
// that comes in and goes out. Black box against the real dev environment (ADR-0066): only the screens, with empty
// test accounts; nothing is mocked or intercepted.
//
// Covers (requirement · case), as the coverage matrix of the module records:
//   RF-TAR-AGENDA-002 · C01 Link válido; C02 Link que não é de agenda; C04 Ajuda para achar o link
//   RF-TAR-AGENDA-006 · C03 Tirar um link
//   RF-TAR-CALENDARIO-001 · C01 Mês; C02 Semana; C03 Agenda
//   RF-TAR-CALENDARIO-002 · C01 Evento com hora; C02 Dia inteiro; C03 Repetição; C04 Fim antes do início
//   RF-TAR-CALENDARIO-003 · C01 Mudar só uma vez; C02 Excluir os próximos
//   RF-TAR-CALENDARIO-004 · C01 Por membro
//   RF-TAR-CALENDARIO-005 · C01 Achar; C02 Nada encontrado
//   RF-TAR-CALENDARIO-006 · C01 Camadas desligadas no começo; C02 Ligar tarefas domésticas
import { expect, test, tick } from '../../support/journey.mjs';
import { main, nav, notice } from '../../support/nutrition.mjs';
import { addDependent, dayNumber, daysInMonth, longDay, monthOf, newChore, openTasks, plus, press, question, save, setDate, sheet, startFamily, todayOf, weekday } from '../../support/tasks.mjs';

/** A public calendar any family can add: the holidays of Brazil, as Google publishes them. */
const HOLIDAYS = 'https://calendar.google.com/calendar/ical/pt-br.brazilian%23holiday%40group.v.calendar.google.com/public/basic.ics';
const view = (page, name) => main(page).getByRole('group', { name: 'Modo' }).getByRole('button', { name, exact: true });
const cell = (page, iso) => main(page).getByRole('gridcell', { name: new RegExp(`^${longDay(iso)}, `) });

test('[RF-TAR-AGENDA-002][RF-TAR-AGENDA-006][RF-TAR-CALENDARIO-001][RF-TAR-CALENDARIO-002][RF-TAR-CALENDARIO-003][RF-TAR-CALENDARIO-004][RF-TAR-CALENDARIO-005][RF-TAR-CALENDARIO-006] 04 o calendário da família e as agendas por link', async ({ page, env, accounts }) => {
  test.setTimeout(600_000);
  let today;
  let day;
  /** In the month, goes to the day and leaves its events listed under the grid. */
  const pick = async (iso) => {
    await view(page, 'Mês').click();
    await main(page).getByRole('button', { name: 'Hoje', exact: true }).click();
    if (monthOf(iso) !== monthOf(today)) await main(page).getByRole('button', { name: 'Próximo', exact: true }).click();
    await cell(page, iso).click();
    const list = main(page).getByRole('region', { name: `${weekday(iso)}, ${longDay(iso)}` });
    await expect(list).toBeVisible();
    return list;
  };
  const openNew = async () => {
    await page.getByRole('link', { name: 'Novo evento' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Novo evento' })).toBeVisible();
  };
  const fill = async ({ title, date, allDay, start, end, people = [], weekly, until }) => {
    const form = main(page);
    await form.getByLabel('Título', { exact: true }).fill(title);
    if (allDay) await tick(form.getByRole('checkbox', { name: 'Dia inteiro' }));
    await setDate(page, form, 'Início', date);
    if (start) await form.getByLabel('Hora de início').fill(start);
    if (end) await form.getByLabel('Hora de fim').fill(end);
    if (weekly) {
      await tick(form.getByRole('checkbox', { name: 'Repetir' }));
      await form.getByRole('button', { name: 'semanas', exact: true }).click();
      await press(form.getByRole('group', { name: 'Dias da semana' }).getByRole('button'), [weekday(date)]);
      await setDate(page, form, 'Termina em', until);
    }
    await press(form.getByRole('group', { name: 'Participantes' }).getByRole('button'), people);
  };
  const newEvent = async (event) => {
    await openNew();
    await fill(event);
    await save(page);
    await expect(page.getByRole('heading', { level: 1, name: 'Calendário' })).toBeVisible();
  };

  await test.step('pré-voo: conta de teste vazia, família, a Maya sem conta e uma tarefa doméstica com data', async () => {
    await startFamily(page, env, await accounts.create('Ana Teste'));
    await addDependent(page, 'Maya');
    today = await todayOf(page);
    day = plus(today, 1);
    await openTasks(page);
    await newChore(page, { title: 'Levar o lixo', members: ['Você'], date: day });
    await nav(page).getByRole('link', { name: 'Calendário', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Calendário' })).toBeVisible();
  });

  await test.step('fim antes do início: não salva e diz o que corrigir (CALENDARIO-002 C04)', async () => {
    await openNew();
    await fill({ title: 'Consulta da Maya', date: day, start: '10:00', end: '09:00', people: ['Você', 'Maya'] });
    await save(page);
    await expect(main(page)).toContainText('O fim precisa ser depois do início.');
    await expect(page.getByRole('heading', { level: 1, name: 'Novo evento' })).toBeVisible();
  });

  await test.step('com hora, no dia dele e com quem participa (CALENDARIO-002 C01)', async () => {
    await main(page).getByLabel('Hora de fim').fill('11:00');
    await save(page);
    await expect(page.getByRole('heading', { level: 1, name: 'Calendário' })).toBeVisible();
    const list = await pick(day);
    await list.getByRole('link', { name: /Consulta da Maya/ }).click();
    const opened = sheet(page, 'Consulta da Maya');
    await expect(opened).toContainText('10h às 11h');
    await expect(opened).toContainText(/(Ana Teste e Maya|Maya e Ana Teste)/);
    await opened.getByRole('button', { name: 'Fechar' }).click();
  });

  await test.step('o dia inteiro vem no topo, sem hora (CALENDARIO-002 C02)', async () => {
    await newEvent({ title: 'Aniversário da vovó', date: day, allDay: true });
    const list = await pick(day);
    await expect(list.getByRole('link')).toHaveText([/Aniversário da vovó.*Dia inteiro/, /Consulta da Maya/]);
    await expect(list.getByRole('link').first()).not.toContainText(/\d+h/);
  });

  await test.step('toda semana, até uma data (CALENDARIO-002 C03)', async () => {
    await newEvent({ title: 'Natação', date: day, start: '18:00', end: '19:00', people: ['Você'], weekly: true, until: plus(day, 21) });
    for (const weeks of [0, 1, 2, 3]) await expect((await pick(plus(day, 7 * weeks))).getByRole('link', { name: /Natação/ })).toContainText('18h');
  });

  await test.step('o mês inteiro, com hoje em destaque e quantos eventos não couberam (CALENDARIO-001 C01)', async () => {
    for (const title of ['Cinema', 'Jantar']) await newEvent({ title, date: day, start: '20:00', end: '21:00' });
    await pick(day);
    await expect(cell(page, day)).toHaveAccessibleName(`${longDay(day)}, 5 eventos`);
    await expect(cell(page, day)).toContainText('+3');
    await main(page).getByRole('button', { name: 'Hoje', exact: true }).click();
    await expect(main(page).getByRole('gridcell', { name: /, / })).toHaveCount(daysInMonth(today));
    await expect(main(page).getByRole('grid').locator('[aria-current="date"]')).toContainText(dayNumber(today));
  });

  await test.step('a semana: sete dias, com o começo, o fim e quem participa; o vazio diz "Sem eventos" (CALENDARIO-001 C02)', async () => {
    await pick(plus(day, 7));
    await view(page, 'Semana').click();
    const days = main(page).getByRole('region', { name: /^(Domingo|Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado), / });
    await expect(days).toHaveCount(7);
    const busy = main(page).getByRole('region', { name: `${weekday(day)}, ${longDay(plus(day, 7))}` });
    await expect(busy.getByRole('link', { name: /Natação/ })).toContainText(/18h.*19h/);
    await expect(busy.getByRole('link', { name: /Natação/ })).toHaveAccessibleName(/Ana Teste/);
    await expect(days.filter({ hasText: 'Sem eventos' })).toHaveCount(6);
  });

  await test.step('a agenda lista os próximos, por dia (CALENDARIO-001 C03)', async () => {
    await view(page, 'Agenda').click();
    await expect(main(page)).toContainText('A partir de hoje');
    await expect(main(page).getByRole('region', { name: `${weekday(day)}, ${longDay(day)}` }).getByRole('link')).toHaveCount(5);
    await expect(main(page).getByRole('region', { name: `${weekday(day)}, ${longDay(plus(day, 7))}` }).getByRole('link', { name: /Natação/ })).toBeVisible();
    await expect(main(page)).not.toContainText('Sem eventos');
  });

  await test.step('mudar a hora de só um não muda os outros (CALENDARIO-003 C01)', async () => {
    await (await pick(plus(day, 7))).getByRole('link', { name: /Natação/ }).click();
    await sheet(page, 'Natação').getByRole('button', { name: 'Editar' }).click();
    await main(page).getByLabel('Hora de início').fill('16:00');
    await main(page).getByLabel('Hora de fim').fill('17:00');
    await save(page);
    await question(page, 'Mudar quais eventos?').getByRole('button', { name: /^Só este, de / }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Calendário' })).toBeVisible();
    await expect((await pick(plus(day, 7))).getByRole('link', { name: /Natação/ })).toContainText('16h');
    for (const weeks of [0, 2]) await expect((await pick(plus(day, 7 * weeks))).getByRole('link', { name: /Natação/ })).toContainText('18h');
  });

  await test.step('excluir de um em diante mantém os anteriores (CALENDARIO-003 C02)', async () => {
    await (await pick(plus(day, 14))).getByRole('link', { name: /Natação/ }).click();
    await sheet(page, 'Natação').getByRole('button', { name: 'Excluir' }).click();
    await question(page, 'Excluir “Natação”?').getByRole('button', { name: 'Este e os próximos' }).click();
    await expect(notice(page, '“Natação” foi excluído.')).toBeVisible();
    for (const weeks of [2, 3]) await expect((await pick(plus(day, 7 * weeks))).getByRole('link', { name: /Natação/ })).toHaveCount(0);
    for (const weeks of [0, 1]) await expect((await pick(plus(day, 7 * weeks))).getByRole('link', { name: /Natação/ })).toBeVisible();
  });

  await test.step('só a Maya ligada: os dela e os da família toda (CALENDARIO-004 C01)', async () => {
    await pick(day);
    await page.getByRole('button', { name: 'Filtrar' }).click();
    const filter = sheet(page, 'O que mostrar');
    await filter.getByRole('checkbox', { name: 'Ana Teste' }).locator('xpath=ancestor::label').click();
    await filter.getByRole('button', { name: 'Mostrar calendário' }).click();
    await expect(main(page).getByRole('button', { name: 'Filtro: só Maya' })).toBeVisible();
    const list = await pick(day);
    await expect(list.getByRole('link', { name: /Consulta da Maya/ })).toBeVisible();
    await expect(list.getByRole('link', { name: /Aniversário da vovó/ })).toBeVisible();
    await expect(list.getByRole('link', { name: /Natação/ })).toHaveCount(0);
    await main(page).getByRole('button', { name: 'Limpar filtros' }).click();
    await expect(list.getByRole('link', { name: /Natação/ })).toBeVisible();
  });

  await test.step('as camadas começam desligadas; ligar as tarefas domésticas mostra as que têm data, e tocar abre a tarefa (CALENDARIO-006 C01, C02)', async () => {
    await expect(main(page)).not.toContainText('Levar o lixo');
    await page.getByRole('button', { name: 'Filtrar' }).click();
    const filter = sheet(page, 'O que mostrar');
    for (const name of [/^Tarefas domésticas/, /^Refeições/, /^Treinos/]) await expect(filter.getByRole('checkbox', { name })).not.toBeChecked();
    await tick(filter.getByRole('checkbox', { name: /^Tarefas domésticas/ }));
    await filter.getByRole('button', { name: 'Mostrar calendário' }).click();
    const chore = (await pick(day)).getByRole('link', { name: /Levar o lixo/ });
    await expect(chore).toContainText('Tarefa doméstica');
    await chore.click();
    await expect(page.getByRole('heading', { level: 1, name: 'Tarefas', exact: true })).toBeVisible();
    await expect(sheet(page, 'Levar o lixo')).toBeVisible();
    await sheet(page, 'Levar o lixo').getByRole('button', { name: 'Fechar' }).click();
    await nav(page).getByRole('link', { name: 'Calendário', exact: true }).click();
  });

  await test.step('a busca acha pelo texto e diz quando não há nada (CALENDARIO-005 C01, C02)', async () => {
    await page.getByRole('link', { name: 'Buscar', exact: true }).click();
    await page.getByRole('searchbox').fill('consulta');
    await expect(main(page).getByRole('region', { name: 'Próximos' }).getByRole('link')).toHaveText([/Consulta da Maya/]);
    await page.getByRole('searchbox').fill('mergulho');
    await expect(page.getByRole('heading', { name: 'Nenhum evento com esse texto' })).toBeVisible();
    await page.getByRole('button', { name: 'Voltar' }).click();
  });

  const openAgendas = async () => {
    await page.getByRole('button', { name: 'Mais opções' }).click();
    await sheet(page, 'Mais opções').getByRole('link', { name: /^Agendas conectadas/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Agendas conectadas' })).toBeVisible();
  };
  const connect = async (source) => {
    await page.getByRole('button', { name: 'Conectar agenda' }).click();
    await sheet(page, 'De onde vem a agenda?').getByRole('link', { name: new RegExp(`^${source}`) }).click();
  };

  await test.step('iCloud e Outlook ensinam a publicar a agenda e copiar o link (AGENDA-002 C04)', async () => {
    await openAgendas();
    for (const [source, title, step] of [['iCloud', 'Agenda do iCloud', 'Ligue “Calendário Público” e toque em “Compartilhar Link”.'], ['Outlook', 'Agenda do Outlook', 'Copie o link ICS e cole aqui.']]) {
      await connect(source);
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await expect(main(page).getByRole('region', { name: 'Como conseguir o link' }).getByRole('listitem').filter({ hasText: step })).toBeVisible();
      await page.getByRole('button', { name: 'Voltar' }).click();
    }
  });

  await test.step('o endereço de uma página qualquer não é salvo (AGENDA-002 C02)', async () => {
    await connect('Outro link');
    await page.getByLabel('Link da agenda').fill(env.appUrl);
    await page.getByLabel('Nome', { exact: true }).fill('Feriados');
    await page.getByRole('button', { name: 'Salvar agenda' }).click();
    await expect(main(page)).toContainText('Este endereço não é de uma agenda.', { timeout: 40_000 });
    await expect(page.getByRole('heading', { level: 1, name: 'Agenda por link' })).toBeVisible();
  });

  await test.step('com o link certo, os eventos dela entram no calendário (AGENDA-002 C01)', async () => {
    await page.getByLabel('Link da agenda').fill(HOLIDAYS);
    await page.getByRole('button', { name: 'Salvar agenda' }).click();
    await expect(main(page).getByRole('region', { name: 'Links' }).getByRole('link', { name: /^Feriados/ })).toContainText('Ligada', { timeout: 60_000 });
    await page.getByRole('button', { name: 'Voltar' }).click();
    await sheet(page, 'Mais opções').getByRole('button', { name: 'Fechar' }).click();
    await page.getByRole('link', { name: 'Buscar', exact: true }).click();
    await page.getByRole('searchbox').fill('Natal');
    await main(page).getByRole('link', { name: /^Natal/ }).first().click();
    const opened = page.getByRole('dialog', { name: /^Natal/ });
    await expect(opened).toContainText('Vem da agenda “Feriados”');
    await opened.getByRole('button', { name: 'Fechar' }).click();
  });

  await test.step('tirar a agenda tira os eventos dela (AGENDA-006 C03)', async () => {
    await openAgendas();
    await main(page).getByRole('link', { name: /^Feriados/ }).click();
    await page.getByRole('button', { name: 'Tirar agenda' }).click();
    await question(page, 'Tirar “Feriados”?').getByRole('button', { name: 'Tirar agenda' }).click();
    await expect(notice(page, 'Agenda retirada. Os eventos dela saíram do calendário.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Tragam as agendas que vocês já usam' })).toBeVisible();
    await page.getByRole('button', { name: 'Voltar' }).click();
    await sheet(page, 'Mais opções').getByRole('button', { name: 'Fechar' }).click();
    await page.getByRole('link', { name: 'Buscar', exact: true }).click();
    await page.getByRole('searchbox').fill('Natal');
    await expect(page.getByRole('heading', { name: 'Nenhum evento com esse texto' })).toBeVisible();
  });
});
